import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileImage,
  FileSpreadsheet,
  Link2,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { SiteConfig, UnitCode } from '../../types/tpq';
import { DEFAULT_SITE_CONFIG } from '../../data/defaultSiteConfig';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatWhatsAppUrl } from '../../lib/validation';
import {
  appendRoleColumnHeader,
  extractSpreadsheetId,
  fetchFormLinkedSheetId,
  fetchSheetSantriRows,
  fetchSpreadsheetMetadata,
  isSheetsAuthError,
  SANTRI_ROLE_OPTIONS,
  updateSheetRoleCells,
  type SheetSantriRow,
  type SpreadsheetTabInfo,
  type UnitSheetLinkConfig,
  type UnitSheetsMap,
} from '../../lib/googleSheets';

interface SantriSheetTabProps {
  config: SiteConfig;
  accessToken: string | null;
  connectingWorkspace?: boolean;
  onConnectWorkspace: () => Promise<string | null>;
  onClearWorkspaceToken: () => void;
  onGoToFormsSetup: () => void;
  adminUser: { uid: string; email: string; name: string };
}

const ROLE_BADGE_STYLES: Record<string, string> = {
  'Daftar Santri Baru': 'bg-[#F7F1E3] text-[#9A7428] border-[#C59B43]/30',
  'Pendataan Santri Lama': 'bg-sky-50 text-sky-800 border-sky-200',
  'Santri Aktif': 'bg-[#EFF4F0] text-[#14532D] border-[#14532D]/20',
  'Alumni / Lulus': 'bg-stone-100 text-stone-700 border-stone-300',
  'Tidak Aktif': 'bg-red-50 text-red-700 border-red-200',
};

export function SantriSheetTab({
  config,
  accessToken,
  connectingWorkspace = false,
  onConnectWorkspace,
  onClearWorkspaceToken,
  onGoToFormsSetup,
  adminUser,
}: SantriSheetTabProps) {
  const units = useMemo(
    () =>
      config.units && config.units.length > 0
        ? config.units
        : DEFAULT_SITE_CONFIG.units || [],
    [config.units]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<UnitCode>('TPQ');
  const [unitSheets, setUnitSheets] = useState<UnitSheetsMap>({});
  const [loadingSettings, setLoadingSettings] = useState(true);

  const [manualSheetInput, setManualSheetInput] = useState('');
  const [availableTabs, setAvailableTabs] = useState<SpreadsheetTabInfo[]>([]);

  const [headers, setHeaders] = useState<string[]>([]);
  const [roleColumnIndex, setRoleColumnIndex] = useState<number>(-1);
  const [rows, setRows] = useState<SheetSantriRow[]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [detectingSheet, setDetectingSheet] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('Semua');

  const [pendingRoles, setPendingRoles] = useState<Record<number, string>>({});
  const [showConfirmSaveRoles, setShowConfirmSaveRoles] = useState(false);
  const [showConfirmAddRoleCol, setShowConfirmAddRoleCol] = useState(false);
  const [savingRoles, setSavingRoles] = useState(false);

  const [detailRow, setDetailRow] = useState<SheetSantriRow | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const activeUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || units[0],
    [units, selectedUnitId]
  );
  const activeSheetLink = unitSheets[selectedUnitId];

  // Load saved spreadsheet connections from admin_settings/sheets
  useEffect(() => {
    let mounted = true;
    const loadSettings = async () => {
      try {
        const snap = await getDoc(doc(db, 'admin_settings', 'sheets'));
        if (!mounted) return;
        if (snap.exists()) {
          const data = snap.data() as {
            sync_hashes_json?: string;
            spreadsheet_id?: string;
            spreadsheet_title?: string;
            spreadsheet_url?: string;
            registrations_sheet?: string;
            last_synced_at?: string;
          };
          let parsed: UnitSheetsMap = {};
          if (data.sync_hashes_json) {
            try {
              const raw = JSON.parse(data.sync_hashes_json) as Record<
                string,
                unknown
              >;
              for (const code of ['TKQ', 'TPQ', 'TQA'] as UnitCode[]) {
                const entry = raw[code] as Partial<UnitSheetLinkConfig> | undefined;
                if (entry?.spreadsheetId) {
                  parsed[code] = {
                    spreadsheetId: entry.spreadsheetId,
                    spreadsheetTitle:
                      entry.spreadsheetTitle || `Spreadsheet ${code}`,
                    spreadsheetUrl:
                      entry.spreadsheetUrl ||
                      `https://docs.google.com/spreadsheets/d/${entry.spreadsheetId}/edit`,
                    sheetTitle: entry.sheetTitle || 'Form Responses 1',
                    lastSyncedAt: entry.lastSyncedAt || '',
                  };
                }
              }
            } catch {
              // Ignore malformed JSON
            }
          }
          setUnitSheets(parsed);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'admin_settings/sheets');
      } finally {
        if (mounted) setLoadingSettings(false);
      }
    };
    loadSettings();
    return () => {
      mounted = false;
    };
  }, []);

  const persistUnitSheetsMap = useCallback(
    async (nextMap: UnitSheetsMap, activeCode: UnitCode) => {
      const activeEntry =
        nextMap[activeCode] ||
        nextMap.TPQ ||
        nextMap.TKQ ||
        nextMap.TQA;
      const nowIso = new Date().toISOString().slice(0, 30);

      await setDoc(doc(db, 'admin_settings', 'sheets'), {
        spreadsheet_id: (activeEntry?.spreadsheetId || '').slice(0, 128),
        spreadsheet_title: (
          activeEntry?.spreadsheetTitle || 'Spreadsheet LPQ Al Amin'
        ).slice(0, 160),
        spreadsheet_url: (activeEntry?.spreadsheetUrl || '').slice(0, 300),
        registrations_sheet: (
          activeEntry?.sheetTitle || 'Form Responses 1'
        ).slice(0, 80),
        students_sheet: (activeEntry?.sheetTitle || 'Form Responses 1').slice(
          0,
          80
        ),
        last_synced_at: nowIso,
        sync_hashes_json: JSON.stringify(nextMap).slice(0, 99000),
        updated_at: serverTimestamp(),
        updated_by: (adminUser.email || adminUser.uid).slice(0, 128),
      });
    },
    [adminUser.email, adminUser.uid]
  );

  const loadSheetData = useCallback(
    async (
      token: string,
      link: UnitSheetLinkConfig,
      unitCode: UnitCode,
      persistTimestamp = false
    ) => {
      setLoadingSheet(true);
      setFeedback(null);
      try {
        const meta = await fetchSpreadsheetMetadata(token, link.spreadsheetId);
        setAvailableTabs(meta.sheets);

        const targetTab =
          meta.sheets.find((s) => s.title === link.sheetTitle)?.title ||
          meta.sheets[0]?.title ||
          link.sheetTitle;

        const parsed = await fetchSheetSantriRows(
          token,
          meta.spreadsheetId,
          targetTab
        );

        setHeaders(parsed.headers);
        setRoleColumnIndex(parsed.roleColumnIndex);
        setRows(parsed.rows);
        setPendingRoles({});

        const updatedEntry: UnitSheetLinkConfig = {
          spreadsheetId: meta.spreadsheetId,
          spreadsheetTitle: meta.title,
          spreadsheetUrl: meta.spreadsheetUrl,
          sheetTitle: targetTab,
          lastSyncedAt: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };

        setUnitSheets((prev) => {
          const next = { ...prev, [unitCode]: updatedEntry };
          if (
            persistTimestamp ||
            prev[unitCode]?.sheetTitle !== targetTab ||
            prev[unitCode]?.spreadsheetTitle !== meta.title
          ) {
            persistUnitSheetsMap(next, unitCode).catch((err) =>
              console.warn('Could not persist updated tab metadata:', err)
            );
          }
          return next;
        });
      } catch (err) {
        if (isSheetsAuthError(err)) {
          onClearWorkspaceToken();
          setFeedback({
            type: 'error',
            text: 'Sesi izin Google Sheets berakhir atau belum diberi izin membaca Spreadsheet. Klik tombol Hubungkan Google Sheets di atas.',
          });
        } else {
          setFeedback({
            type: 'error',
            text:
              err instanceof Error
                ? `Gagal membaca Spreadsheet: ${err.message}`
                : 'Gagal membaca data dari Google Spreadsheet.',
          });
        }
      } finally {
        setLoadingSheet(false);
      }
    },
    [onClearWorkspaceToken, persistUnitSheetsMap]
  );

  // When switching unit or connecting Workspace token, auto-load if linked
  useEffect(() => {
    setRows([]);
    setHeaders([]);
    setAvailableTabs([]);
    setPendingRoles({});
    setSearchTerm('');
    setRoleFilter('Semua');
    setManualSheetInput(activeSheetLink?.spreadsheetUrl || '');

    if (!loadingSettings && accessToken && activeSheetLink?.spreadsheetId) {
      loadSheetData(accessToken, activeSheetLink, selectedUnitId, false);
    }
  }, [
    selectedUnitId,
    loadingSettings,
    accessToken,
    activeSheetLink?.spreadsheetId,
  ]);

  const ensureWorkspaceToken = async (): Promise<string | null> => {
    if (accessToken) return accessToken;
    const token = await onConnectWorkspace();
    if (!token) {
      setFeedback({
        type: 'error',
        text: 'Hubungkan akun Google dan centang izin Google Forms serta Google Sheets agar data santri dapat dibaca.',
      });
    }
    return token;
  };

  const handleAutoDetectFromForm = async () => {
    setFeedback(null);
    if (!activeUnit?.gform_id) {
      setFeedback({
        type: 'info',
        text: `Unit ${selectedUnitId} belum memiliki ID Google Form API. Anda bisa langsung menempelkan link Google Spreadsheet di kolom di bawah.`,
      });
      return;
    }

    const token = await ensureWorkspaceToken();
    if (!token) return;

    setDetectingSheet(true);
    try {
      const linkedId = await fetchFormLinkedSheetId(token, activeUnit.gform_id);
      if (!linkedId) {
        setFeedback({
          type: 'info',
          text: `Google Form ${activeUnit.nama} belum ditautkan ke Spreadsheet. Buka Editor Form → tab Jawaban → klik "Link ke Spreadsheet", lalu klik Deteksi Ulang di sini.`,
        });
        return;
      }

      const meta = await fetchSpreadsheetMetadata(token, linkedId);
      const firstTab = meta.sheets[0]?.title || 'Form Responses 1';
      const entry: UnitSheetLinkConfig = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetTitle: firstTab,
        lastSyncedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const nextMap = { ...unitSheets, [selectedUnitId]: entry };
      setUnitSheets(nextMap);
      setManualSheetInput(meta.spreadsheetUrl);
      await persistUnitSheetsMap(nextMap, selectedUnitId);
      await loadSheetData(token, entry, selectedUnitId, false);

      setFeedback({
        type: 'success',
        text: `Spreadsheet "${meta.title}" berhasil terhubung otomatis dari Google Form ${activeUnit.nama}!`,
      });
    } catch (err) {
      if (isSheetsAuthError(err)) {
        onClearWorkspaceToken();
      }
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `Gagal mendeteksi Spreadsheet dari Form: ${err.message}`
            : 'Gagal mendeteksi Spreadsheet dari Google Form.',
      });
    } finally {
      setDetectingSheet(false);
    }
  };

  const handleConnectManualSheet = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const extractedId = extractSpreadsheetId(manualSheetInput);
    if (!extractedId) {
      setFeedback({
        type: 'error',
        text: 'Masukkan link Google Spreadsheet yang valid (contoh: https://docs.google.com/spreadsheets/d/...).',
      });
      return;
    }

    const token = await ensureWorkspaceToken();
    if (!token) return;

    setDetectingSheet(true);
    try {
      const meta = await fetchSpreadsheetMetadata(token, extractedId);
      const firstTab = meta.sheets[0]?.title || 'Form Responses 1';
      const entry: UnitSheetLinkConfig = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetTitle: firstTab,
        lastSyncedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const nextMap = { ...unitSheets, [selectedUnitId]: entry };
      setUnitSheets(nextMap);
      setManualSheetInput(meta.spreadsheetUrl);
      await persistUnitSheetsMap(nextMap, selectedUnitId);
      await loadSheetData(token, entry, selectedUnitId, false);

      setFeedback({
        type: 'success',
        text: `Spreadsheet "${meta.title}" terhubung untuk unit ${activeUnit.nama}.`,
      });
    } catch (err) {
      if (isSheetsAuthError(err)) {
        onClearWorkspaceToken();
      }
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `Gagal membuka Spreadsheet: ${err.message}`
            : 'Gagal membuka Spreadsheet tersebut. Pastikan akun Google Anda memiliki akses edit.',
      });
    } finally {
      setDetectingSheet(false);
    }
  };

  const handleSwitchSheetTab = async (newTabTitle: string) => {
    if (!activeSheetLink || !accessToken) return;
    const updatedEntry: UnitSheetLinkConfig = {
      ...activeSheetLink,
      sheetTitle: newTabTitle,
    };
    const nextMap = { ...unitSheets, [selectedUnitId]: updatedEntry };
    setUnitSheets(nextMap);
    await persistUnitSheetsMap(nextMap, selectedUnitId);
    await loadSheetData(accessToken, updatedEntry, selectedUnitId, false);
  };

  const handleStageRoleChange = (
    rowNumber: number,
    originalRole: string,
    nextRole: string
  ) => {
    setPendingRoles((prev) => {
      const copy = { ...prev };
      if (nextRole === originalRole) {
        delete copy[rowNumber];
      } else {
        copy[rowNumber] = nextRole;
      }
      return copy;
    });
  };

  const pendingUpdatesList = useMemo(() => {
    return Object.entries(pendingRoles)
      .map(([rowStr, newRole]) => {
        const rowNumber = Number(rowStr);
        const row = rows.find((r) => r.rowNumber === rowNumber);
        if (!row) return null;
        return {
          rowNumber,
          namaSantri: row.namaSantri,
          oldRole: row.role,
          newRole,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [pendingRoles, rows]);

  const handleConfirmSaveRoles = async () => {
    if (!activeSheetLink || roleColumnIndex < 0 || pendingUpdatesList.length === 0) {
      setShowConfirmSaveRoles(false);
      return;
    }

    const token = await ensureWorkspaceToken();
    if (!token) {
      setShowConfirmSaveRoles(false);
      return;
    }

    setSavingRoles(true);
    setFeedback(null);

    try {
      await updateSheetRoleCells(
        token,
        activeSheetLink.spreadsheetId,
        activeSheetLink.sheetTitle,
        pendingUpdatesList.map((u) => ({
          rowNumber: u.rowNumber,
          colIndex: roleColumnIndex,
          newRole: u.newRole,
        }))
      );

      // Log update to Firestore audit_logs
      const batch = writeBatch(db);
      batch.set(doc(collection(db, 'audit_logs')), {
        tanggal: serverTimestamp(),
        target_id: activeSheetLink.spreadsheetId.slice(0, 128),
        jenis_perubahan: `Ubah Role Santri (${selectedUnitId})`,
        ringkasan: `Memperbarui ${pendingUpdatesList.length} role santri di Spreadsheet ${activeSheetLink.spreadsheetTitle}: ${pendingUpdatesList
          .slice(0, 3)
          .map((u) => `${u.namaSantri} -> ${u.newRole}`)
          .join(', ')}`.slice(0, 480),
        nama_petugas: adminUser.name,
        uid_petugas: adminUser.uid,
      });
      await batch.commit();

      setShowConfirmSaveRoles(false);
      await loadSheetData(token, activeSheetLink, selectedUnitId, true);
      setFeedback({
        type: 'success',
        text: `${pendingUpdatesList.length} perubahan Role santri berhasil disimpan langsung ke Google Spreadsheet!`,
      });
    } catch (err) {
      if (isSheetsAuthError(err)) {
        onClearWorkspaceToken();
      }
      setShowConfirmSaveRoles(false);
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `Gagal memperbarui Google Spreadsheet: ${err.message}`
            : 'Gagal menyimpan perubahan Role ke Google Spreadsheet.',
      });
    } finally {
      setSavingRoles(false);
    }
  };

  const handleConfirmAddRoleColumn = async () => {
    if (!activeSheetLink) {
      setShowConfirmAddRoleCol(false);
      return;
    }
    const token = await ensureWorkspaceToken();
    if (!token) {
      setShowConfirmAddRoleCol(false);
      return;
    }

    setSavingRoles(true);
    try {
      const nextIndex = headers.length;
      await appendRoleColumnHeader(
        token,
        activeSheetLink.spreadsheetId,
        activeSheetLink.sheetTitle,
        nextIndex
      );
      setShowConfirmAddRoleCol(false);
      await loadSheetData(token, activeSheetLink, selectedUnitId, true);
      setFeedback({
        type: 'success',
        text: 'Kolom "Role / Jenis Pengisian" berhasil ditambahkan ke Google Spreadsheet!',
      });
    } catch (err) {
      if (isSheetsAuthError(err)) {
        onClearWorkspaceToken();
      }
      setShowConfirmAddRoleCol(false);
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `Gagal menambahkan kolom Role: ${err.message}`
            : 'Gagal menambahkan kolom Role ke Spreadsheet.',
      });
    } finally {
      setSavingRoles(false);
    }
  };

  const roleCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Semua: rows.length,
      'Daftar Santri Baru': 0,
      'Pendataan Santri Lama': 0,
      'Santri Aktif': 0,
      'Alumni / Lulus': 0,
      'Tidak Aktif': 0,
    };
    for (const r of rows) {
      const effectiveRole = pendingRoles[r.rowNumber] ?? r.role;
      counts[effectiveRole] = (counts[effectiveRole] || 0) + 1;
    }
    return counts;
  }, [rows, pendingRoles]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rows.filter((r) => {
      const effectiveRole = pendingRoles[r.rowNumber] ?? r.role;
      if (roleFilter !== 'Semua' && effectiveRole !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.namaSantri.toLowerCase().includes(q) ||
        r.namaOrangTua.toLowerCase().includes(q) ||
        r.noWa.toLowerCase().includes(q) ||
        r.alamat.toLowerCase().includes(q) ||
        effectiveRole.toLowerCase().includes(q)
      );
    });
  }, [rows, searchTerm, roleFilter, pendingRoles]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="card-soft rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A7428]">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Sinkron Dua Arah Google Form &amp; Spreadsheet</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E]">
            Daftar Santri &amp; Pengaturan Role (Google Sheets)
          </h2>
          <p className="text-xs sm:text-sm text-[#5A665E] leading-relaxed">
            Pilih unit TKQ, TPQ, atau TQA untuk melihat data langsung dari
            Spreadsheet hasil Google Form. Pengurus dapat mengubah Role santri (
            <em>
              Daftar Santri Baru, Pendataan Santri Lama, Santri Aktif, Alumni,
              Tidak Aktif
            </em>
            ) dari tabel ini dan langsung tersimpan ke Google Sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!accessToken ? (
            <button
              type="button"
              disabled={connectingWorkspace}
              onClick={ensureWorkspaceToken}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer shadow-xs"
            >
              <Link2 className="w-4 h-4 text-[#E3C178]" />
              {connectingWorkspace
                ? 'Menghubungkan Google...'
                : 'Hubungkan Google Sheets'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EFF4F0] text-[#14532D] text-xs font-semibold rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Google Sheets Terhubung
            </span>
          )}
          {activeSheetLink?.spreadsheetUrl && (
            <a
              href={activeSheetLink.spreadsheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#E2DFD7] text-[#0F3D2E] text-xs font-semibold rounded-full hover:bg-[#FAF7F2]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Buka Google Sheet
            </a>
          )}
        </div>
      </section>

      {/* Unit Switcher (TKQ / TPQ / TQA) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {units.map((u) => {
          const isSelected = u.id === selectedUnitId;
          const sheetCfg = unitSheets[u.id];
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelectedUnitId(u.id)}
              className={`rounded-3xl p-5 text-left transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-md'
                  : 'bg-white text-[#1F2924] border-[#E2DFD7]/80 hover:border-[#14532D]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isSelected ? 'text-[#E3C178]' : 'text-[#9A7428]'
                  }`}
                >
                  {u.id} · {u.rentang_usia}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    sheetCfg?.spreadsheetId
                      ? isSelected
                        ? 'bg-white/15 text-[#E3C178]'
                        : 'bg-[#EFF4F0] text-[#14532D]'
                      : isSelected
                        ? 'bg-white/10 text-white/80'
                        : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {sheetCfg?.spreadsheetId ? 'Sheet Terhubung' : 'Belum Terhubung'}
                </span>
              </div>
              <p className="font-display text-xl font-semibold mt-1.5">
                {u.nama}
              </p>
              <p
                className={`text-xs mt-1 truncate ${
                  isSelected ? 'text-white/80' : 'text-[#5A665E]'
                }`}
              >
                {sheetCfg?.spreadsheetTitle
                  ? `${sheetCfg.spreadsheetTitle} (${sheetCfg.sheetTitle})`
                  : u.gform_url
                    ? 'Google Form siap — hubungkan Spreadsheet-nya'
                    : 'Belum ada form / spreadsheet'}
              </p>
            </button>
          );
        })}
      </section>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm ${
            feedback.type === 'success'
              ? 'bg-[#EFF4F0] border-[#14532D]/20 text-[#14532D]'
              : feedback.type === 'info'
                ? 'bg-[#F7F1E3] border-[#C59B43]/30 text-[#7B5B1A]'
                : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Spreadsheet Connection Controls for Active Unit */}
      <section className="card-soft rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
              Sambungan Spreadsheet · {activeUnit?.nama}
            </h3>
            <p className="text-xs text-[#5A665E]">
              Klik <strong>Deteksi dari Google Form</strong> bila Form sudah
              ditautkan ke Sheets di tab Jawaban, atau tempel langsung URL
              Google Spreadsheet hasil Google Form.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeUnit?.gform_id && (
              <button
                type="button"
                disabled={detectingSheet || loadingSheet}
                onClick={handleAutoDetectFromForm}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E3C178]" />
                {detectingSheet
                  ? 'Mendeteksi...'
                  : 'Deteksi Otomatis dari Form'}
              </button>
            )}
            {activeUnit?.gform_edit_url && (
              <a
                href={activeUnit.gform_edit_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FAF7F2] border border-[#E2DFD7] text-[#14532D] text-xs font-semibold rounded-full hover:bg-[#EFF4F0]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Editor Form {activeUnit.id}
              </a>
            )}
            {!activeUnit?.gform_url && (
              <button
                type="button"
                onClick={onGoToFormsSetup}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F7F1E3] text-[#9A7428] text-xs font-semibold rounded-full hover:bg-[#efe4cc] cursor-pointer"
              >
                Buat Form {activeUnit?.id} Dulu
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={handleConnectManualSheet}
          className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
        >
          <input
            type="text"
            value={manualSheetInput}
            onChange={(e) => setManualSheetInput(e.target.value)}
            placeholder="Tempel link Google Spreadsheet hasil Google Form (https://docs.google.com/spreadsheets/d/...)"
            className="flex-1 px-4 py-2.5 text-xs font-mono bg-[#FAF7F2] border border-[#E2DFD7] rounded-2xl focus:outline-none focus:border-[#14532D]"
          />
          <button
            type="submit"
            disabled={detectingSheet || loadingSheet}
            className="px-5 py-2.5 bg-[#0F3D2E] text-white text-xs font-semibold rounded-2xl hover:bg-[#14532D] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            Hubungkan Spreadsheet
          </button>
          {activeSheetLink?.spreadsheetId && accessToken && (
            <button
              type="button"
              disabled={loadingSheet}
              onClick={() =>
                loadSheetData(accessToken, activeSheetLink, selectedUnitId, true)
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#EFF4F0] text-[#14532D] text-xs font-semibold rounded-2xl hover:bg-[#e1ece4] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingSheet ? 'animate-spin' : ''}`}
              />
              Muat Ulang
            </button>
          )}
        </form>

        {activeSheetLink?.spreadsheetId && availableTabs.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DFD7]/70 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#5A665E]">Tab Sheet Aktif:</span>
              <select
                value={activeSheetLink.sheetTitle}
                onChange={(e) => handleSwitchSheetTab(e.target.value)}
                className="px-3 py-1.5 bg-[#FAF7F2] border border-[#E2DFD7] rounded-xl font-medium text-[#1F2924]"
              >
                {availableTabs.map((tab) => (
                  <option key={tab.sheetId} value={tab.title}>
                    {tab.title}
                  </option>
                ))}
              </select>
            </div>
            {activeSheetLink.lastSyncedAt && (
              <span className="text-[#5A665E]">
                Sinkron terakhir pukul {activeSheetLink.lastSyncedAt}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Main Santri List & Role Manager */}
      {!accessToken ? (
        <div className="card-soft rounded-3xl p-10 text-center space-y-4">
          <FileSpreadsheet className="w-10 h-10 text-[#14532D] mx-auto" />
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-display text-xl font-semibold text-[#0F3D2E]">
              Hubungkan Google Sheets untuk Melihat Daftar Santri
            </h3>
            <p className="text-xs sm:text-sm text-[#5A665E] leading-relaxed">
              Karena data santri tersimpan langsung di Google Spreadsheet akun
              Anda, silakan klik tombol di bawah untuk memberi izin akses
              Google Sheets pada sesi ini.
            </p>
          </div>
          <button
            type="button"
            disabled={connectingWorkspace}
            onClick={ensureWorkspaceToken}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#14532D] text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-[#0F3D2E] cursor-pointer"
          >
            <Link2 className="w-4 h-4 text-[#E3C178]" />
            {connectingWorkspace
              ? 'Menghubungkan Google...'
              : 'Hubungkan Google Sheets Sekarang'}
          </button>
        </div>
      ) : !activeSheetLink?.spreadsheetId ? (
        <div className="card-soft rounded-3xl p-10 text-center space-y-3">
          <Users className="w-9 h-9 text-[#C59B43] mx-auto" />
          <p className="font-display text-lg font-semibold text-[#0F3D2E]">
            Spreadsheet Unit {activeUnit?.nama} Belum Dihubungkan
          </p>
          <p className="text-xs sm:text-sm text-[#5A665E] max-w-lg mx-auto leading-relaxed">
            Pastikan Anda sudah mengklik{' '}
            <strong>Jawaban → Link ke Spreadsheet</strong> di Editor Google Form{' '}
            {activeUnit?.id}, lalu klik{' '}
            <strong>Deteksi Otomatis dari Form</strong> atau tempelkan link
            Google Spreadsheet di kotak di atas.
          </p>
        </div>
      ) : loadingSheet ? (
        <div className="card-soft rounded-3xl p-12 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#14532D] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#5A665E]">
            Mengambil daftar santri dari Google Spreadsheet...
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Missing Role Column Helper */}
          {headers.length > 0 && roleColumnIndex === -1 && (
            <div className="p-4 sm:p-5 rounded-3xl bg-[#F7F1E3] border border-[#C59B43]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0F3D2E]">
                  Kolom Role belum ditemukan di Spreadsheet ini
                </p>
                <p className="text-xs text-[#5A665E]">
                  Klik tombol di samping untuk menambahkan kolom{' '}
                  <strong>Role / Jenis Pengisian</strong> otomatis di baris
                  pertama Google Spreadsheet agar Role santri bisa diubah dari
                  tabel ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmAddRoleCol(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambahkan Kolom Role
              </button>
            </div>
          )}

          {/* Pending Role Changes Action Bar */}
          {pendingUpdatesList.length > 0 && (
            <div className="sticky top-4 z-20 p-4 rounded-2xl bg-[#0F3D2E] text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm">
                <strong className="text-[#E3C178]">
                  {pendingUpdatesList.length} perubahan Role
                </strong>{' '}
                siap disimpan kembali ke Google Spreadsheet (
                {activeSheetLink.spreadsheetTitle}).
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPendingRoles({})}
                  className="px-4 py-2 text-xs font-semibold bg-white/10 text-white rounded-full hover:bg-white/20 cursor-pointer"
                >
                  Batalkan
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmSaveRoles(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#C59B43] text-[#0F3D2E] rounded-full hover:bg-[#d6ae58] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Role ke Spreadsheet
                </button>
              </div>
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="card-soft rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#5A665E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama santri, orang tua/wali, WA, atau alamat..."
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#FAF7F2] border border-[#E2DFD7] rounded-2xl focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <p className="text-xs text-[#5A665E] tabular-nums">
                Menampilkan <strong>{filteredRows.length}</strong> dari{' '}
                <strong>{rows.length}</strong> baris data santri
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                'Semua',
                ...SANTRI_ROLE_OPTIONS,
              ].map((roleOpt) => {
                const count = roleCounts[roleOpt] || 0;
                const active = roleFilter === roleOpt;
                return (
                  <button
                    key={roleOpt}
                    type="button"
                    onClick={() => setRoleFilter(roleOpt)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-all cursor-pointer ${
                      active
                        ? 'bg-[#14532D] text-white font-semibold'
                        : 'bg-[#FAF7F2] text-[#5A665E] hover:bg-[#EFF4F0] hover:text-[#1F2924]'
                    }`}
                  >
                    {roleOpt} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Santri Table List */}
          {filteredRows.length === 0 ? (
            <div className="card-soft rounded-3xl p-10 text-center space-y-2">
              <Users className="w-8 h-8 text-[#14532D] mx-auto" />
              <p className="text-sm font-semibold text-[#1F2924]">
                {rows.length === 0
                  ? 'Belum ada data pengisi Google Form di tab sheet ini'
                  : 'Tidak ada data santri yang cocok dengan pencarian/filter'}
              </p>
              <p className="text-xs text-[#5A665E]">
                {rows.length === 0
                  ? 'Data otomatis muncul di sini begitu ada wali santri yang mengisi Google Form.'
                  : 'Coba ubah filter Role atau kata kunci pencarian.'}
              </p>
            </div>
          ) : (
            <div className="card-soft rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF7F2] border-b border-[#E2DFD7]/80 text-[11px] font-semibold uppercase tracking-wider text-[#5A665E]">
                      <th className="py-3.5 px-4">Baris</th>
                      <th className="py-3.5 px-4">Santri / Wati</th>
                      <th className="py-3.5 px-4">Orang Tua / Wali &amp; WA</th>
                      <th className="py-3.5 px-4">Program / Bacaan</th>
                      <th className="py-3.5 px-4">Berkas Foto</th>
                      <th className="py-3.5 px-4">Role Santri (Spreadsheet)</th>
                      <th className="py-3.5 px-4 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DFD7]/60 text-xs sm:text-sm">
                    {filteredRows.map((row) => {
                      const stagedRole = pendingRoles[row.rowNumber];
                      const effectiveRole = stagedRole ?? row.role;
                      const isEdited = stagedRole !== undefined;
                      const badgeStyle =
                        ROLE_BADGE_STYLES[effectiveRole] ||
                        'bg-stone-100 text-stone-700 border-stone-200';
                      const selectOptions = SANTRI_ROLE_OPTIONS.includes(
                        effectiveRole as (typeof SANTRI_ROLE_OPTIONS)[number]
                      )
                        ? [...SANTRI_ROLE_OPTIONS]
                        : [effectiveRole, ...SANTRI_ROLE_OPTIONS];

                      return (
                        <tr
                          key={row.rowNumber}
                          className={
                            isEdited
                              ? 'bg-[#F7F1E3]/65'
                              : 'hover:bg-[#FAF7F2]/70 transition-colors'
                          }
                        >
                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <p className="font-mono text-xs font-semibold text-[#0F3D2E]">
                              #{row.rowNumber}
                            </p>
                            {row.timestamp && (
                              <p className="text-[11px] text-[#5A665E] mt-0.5">
                                {row.timestamp.split(' ')[0]}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top max-w-[220px]">
                            <p className="font-semibold text-[#1F2924]">
                              {row.namaSantri}
                            </p>
                            <p className="text-xs text-[#5A665E] mt-0.5">
                              {[row.jenisKelamin, row.ttl]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </p>
                            {row.alamat && (
                              <p className="text-[11px] text-[#5A665E] line-clamp-1 mt-0.5">
                                {row.alamat}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top max-w-[210px]">
                            <p className="text-xs font-medium text-[#1F2924] line-clamp-2">
                              {row.namaOrangTua}
                            </p>
                            {row.noWa && (
                              <a
                                href={formatWhatsAppUrl(
                                  row.noWa,
                                  `Assalamu'alaikum wali santri ${row.namaSantri}, kami dari pengurus ${config.nama_tpq}.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-mono text-[#14532D] hover:underline mt-1"
                              >
                                <MessageCircle className="w-3 h-3" />
                                {row.noWa}
                              </a>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top max-w-[190px]">
                            <p className="text-xs font-medium text-[#1F2924]">
                              {row.program || '—'}
                            </p>
                            {row.kemampuan && (
                              <p className="text-[11px] text-[#5A665E] mt-0.5">
                                {row.kemampuan}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            {row.fotoUrls.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => setDetailRow(row)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF4F0] text-[#14532D] text-xs font-semibold hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
                              >
                                <FileImage className="w-3.5 h-3.5" />
                                {row.fotoUrls.length} Berkas
                              </button>
                            ) : (
                              <span className="text-xs text-[#5A665E]">—</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top">
                            {roleColumnIndex >= 0 ? (
                              <div className="space-y-1">
                                <select
                                  value={effectiveRole}
                                  onChange={(e) =>
                                    handleStageRoleChange(
                                      row.rowNumber,
                                      row.role,
                                      e.target.value
                                    )
                                  }
                                  aria-label={`Ubah Role untuk ${row.namaSantri}`}
                                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#14532D]/30 cursor-pointer ${badgeStyle}`}
                                >
                                  {selectOptions.map((opt) => (
                                    <option
                                      key={opt}
                                      value={opt}
                                      className="bg-white text-[#1F2924]"
                                    >
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                {isEdited && (
                                  <p className="text-[10px] font-semibold text-[#9A7428]">
                                    Belum disimpan ke Sheets
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-[#5A665E]">
                                Kolom Role belum ada
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setDetailRow(row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FAF7F2] border border-[#E2DFD7] text-[#0F3D2E] text-xs font-semibold rounded-full hover:bg-[#EFF4F0] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Detail
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student Detail Modal (All Columns + Photo/Document Links) */}
      {detailRow && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailRow(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2DFD7]/70">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7428]">
                  Data Spreadsheet Baris #{detailRow.rowNumber} ·{' '}
                  {activeUnit?.nama}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0F3D2E]">
                  {detailRow.namaSantri}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setDetailRow(null)}
                className="p-2 rounded-2xl bg-[#FAF7F2] text-[#5A665E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailRow.fotoUrls.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#EFF4F0]/80 border border-[#14532D]/15 space-y-2.5">
                <p className="text-xs font-semibold text-[#14532D] flex items-center gap-1.5">
                  <FileImage className="w-4 h-4" />
                  Lampiran Foto &amp; Berkas
                </p>
                <div className="flex flex-wrap gap-2">
                  {detailRow.fotoUrls.map((f, idx) => {
                    const isUrl = /^https?:\/\//i.test(f.value);
                    return isUrl ? (
                      <a
                        key={idx}
                        href={f.value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#14532D]/20 text-[#14532D] text-xs font-semibold rounded-full hover:bg-[#14532D] hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {f.label}
                      </a>
                    ) : (
                      <span
                        key={idx}
                        className="px-3 py-1.5 bg-white border border-[#E2DFD7] text-xs text-[#1F2924] rounded-xl"
                      >
                        <strong>{f.label}:</strong> {f.value}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {detailRow.rawCells.map((cell, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E2DFD7]/70 space-y-0.5"
                >
                  <dt className="text-[11px] font-medium text-[#5A665E]">
                    {cell.header}
                  </dt>
                  <dd className="text-xs sm:text-sm font-semibold text-[#1F2924] break-words">
                    {cell.value || '—'}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {/* Mandatory Confirmation Modal Before Updating Role Cells in Google Sheets */}
      {showConfirmSaveRoles && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#EFF4F0] text-[#14532D] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#9A7428]" />
              </div>
              <div className="space-y-2 flex-1">
                <h4 className="font-display text-lg font-semibold text-[#0F3D2E]">
                  Simpan Perubahan Role ke Google Spreadsheet?
                </h4>
                <p className="text-xs sm:text-sm text-[#5A665E] leading-relaxed">
                  Aplikasi akan memperbarui{' '}
                  <strong>{pendingUpdatesList.length} baris</strong> pada
                  Spreadsheet{' '}
                  <strong className="text-[#1F2924]">
                    {activeSheetLink?.spreadsheetTitle}
                  </strong>{' '}
                  (tab <strong>{activeSheetLink?.sheetTitle}</strong>):
                </p>

                <ul className="max-h-44 overflow-y-auto space-y-1.5 bg-[#FAF7F2] rounded-2xl p-3 border border-[#E2DFD7] text-xs">
                  {pendingUpdatesList.map((u) => (
                    <li key={u.rowNumber} className="text-[#1F2924]">
                      • Baris #{u.rowNumber} <strong>{u.namaSantri}</strong>:{' '}
                      <span className="text-[#5A665E]">{u.oldRole}</span> →{' '}
                      <strong className="text-[#14532D]">{u.newRole}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E2DFD7]/70">
              <button
                type="button"
                disabled={savingRoles}
                onClick={() => setShowConfirmSaveRoles(false)}
                className="px-5 py-2.5 text-xs font-medium bg-white border border-[#E2DFD7] rounded-full cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingRoles}
                onClick={handleConfirmSaveRoles}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#14532D] text-white rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {savingRoles ? 'Menyimpan...' : 'Ya, Simpan ke Spreadsheet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Confirmation Modal Before Appending Role Column Header */}
      {showConfirmAddRoleCol && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F7F1E3] text-[#9A7428] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-display text-lg font-semibold text-[#0F3D2E]">
                  Tambahkan Kolom Role ke Spreadsheet?
                </h4>
                <p className="text-xs sm:text-sm text-[#5A665E] leading-relaxed">
                  Aplikasi akan menambahkan header{' '}
                  <strong>&ldquo;Role / Jenis Pengisian&rdquo;</strong> pada
                  baris pertama di tab{' '}
                  <strong>{activeSheetLink?.sheetTitle}</strong> pada Google
                  Spreadsheet Anda.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E2DFD7]/70">
              <button
                type="button"
                disabled={savingRoles}
                onClick={() => setShowConfirmAddRoleCol(false)}
                className="px-5 py-2.5 text-xs font-medium bg-white border border-[#E2DFD7] rounded-full cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingRoles}
                onClick={handleConfirmAddRoleColumn}
                className="px-5 py-2.5 text-xs font-semibold bg-[#14532D] text-white rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer"
              >
                {savingRoles ? 'Menambahkan...' : 'Ya, Tambahkan Kolom'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
