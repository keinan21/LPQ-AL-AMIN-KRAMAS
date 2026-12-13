import { useEffect, useState, type FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  FileImage,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  AdminRole,
  AdminUser,
  AuditLog,
  BoardMember,
  LpqUnit,
  ProgramItem,
  ScheduleItem,
  SiteConfig,
  UnitCode,
} from '../../types/tpq';
import { DEFAULT_SITE_CONFIG } from '../../data/defaultSiteConfig';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../../lib/firebase';
import {
  createUnitRegistrationForm,
  DEFAULT_UNIT_META,
  extractGoogleFormId,
  isFormsAuthError,
  SPREADSHEET_ROLE_APPS_SCRIPT,
  validateGoogleFormPublicUrl,
} from '../../lib/googleForms';
import { AuditLogsTab } from './AuditLogsTab';

export type WebsiteSection = 'kontak' | 'jadwal' | 'profil' | 'pengurus';

interface SiteContentTabProps {
  config: SiteConfig;
  admins: AdminUser[];
  logs: AuditLog[];
  logsLoading: boolean;
  initialSection?: WebsiteSection;
  accessToken: string | null;
  connectingWorkspace?: boolean;
  onConnectWorkspace: () => Promise<string | null>;
  onClearWorkspaceToken: () => void;
  adminUser: { uid: string; email: string; name: string };
}

function normalizeUnits(sourceUnits?: LpqUnit[]): LpqUnit[] {
  const order: UnitCode[] = ['TKQ', 'TPQ', 'TQA'];
  return order.map((code) => {
    const existing = sourceUnits?.find((u) => u.id === code);
    const fallback =
      DEFAULT_SITE_CONFIG.units?.find((u) => u.id === code) || {
        ...DEFAULT_UNIT_META[code],
        gform_url: '',
        gform_id: '',
        gform_edit_url: '',
      };
    return {
      ...fallback,
      ...(existing || {}),
      id: code,
      gform_url: existing?.gform_url || '',
      gform_id: existing?.gform_id || '',
      gform_edit_url: existing?.gform_edit_url || '',
    };
  });
}

function cloneSiteConfig(source: SiteConfig): SiteConfig {
  return {
    ...DEFAULT_SITE_CONFIG,
    ...source,
    no_whatsapp_kedua:
      source.no_whatsapp_kedua ?? DEFAULT_SITE_CONFIG.no_whatsapp_kedua ?? '',
    nama_kontak_utama:
      source.nama_kontak_utama ?? DEFAULT_SITE_CONFIG.nama_kontak_utama ?? '',
    nama_kontak_kedua:
      source.nama_kontak_kedua ?? DEFAULT_SITE_CONFIG.nama_kontak_kedua ?? '',
    akte_notaris:
      source.akte_notaris ?? DEFAULT_SITE_CONFIG.akte_notaris ?? '',
    sk_kemenkumham:
      source.sk_kemenkumham ?? DEFAULT_SITE_CONFIG.sk_kemenkumham ?? '',
    misi: [...(source.misi || DEFAULT_SITE_CONFIG.misi)],
    nilai_lembaga: [
      ...(source.nilai_lembaga || DEFAULT_SITE_CONFIG.nilai_lembaga),
    ],
    units: normalizeUnits(source.units),
    keunggulan: [
      ...(source.keunggulan || DEFAULT_SITE_CONFIG.keunggulan || []),
    ],
    fasilitas: [...(source.fasilitas || DEFAULT_SITE_CONFIG.fasilitas || [])],
    kegiatan_harian: [
      ...(source.kegiatan_harian || DEFAULT_SITE_CONFIG.kegiatan_harian || []),
    ],
    kegiatan_mingguan_bulanan: [
      ...(source.kegiatan_mingguan_bulanan ||
        DEFAULT_SITE_CONFIG.kegiatan_mingguan_bulanan ||
        []),
    ],
    kegiatan_tahunan: [
      ...(source.kegiatan_tahunan || DEFAULT_SITE_CONFIG.kegiatan_tahunan || []),
    ],
    dewan_pengurus: (
      source.dewan_pengurus ||
      DEFAULT_SITE_CONFIG.dewan_pengurus ||
      []
    ).map((m) => ({ ...m })),
    paguyuban_wali: (
      source.paguyuban_wali ||
      DEFAULT_SITE_CONFIG.paguyuban_wali ||
      []
    ).map((m) => ({ ...m })),
    programs: (source.programs || []).map((p) => ({ ...p })),
    schedules: (source.schedules || []).map((s) => ({ ...s })),
  };
}

export function SiteContentTab({
  config,
  admins,
  logs,
  logsLoading,
  initialSection = 'kontak',
  accessToken,
  connectingWorkspace = false,
  onConnectWorkspace,
  onClearWorkspaceToken,
  adminUser,
}: SiteContentTabProps) {
  const [section, setSection] = useState<WebsiteSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const [draft, setDraft] = useState<SiteConfig>(() => cloneSiteConfig(config));
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [confirmFormTarget, setConfirmFormTarget] = useState<
    UnitCode | 'ALL' | null
  >(null);
  const [creatingForm, setCreatingForm] = useState(false);
  const [creatingStatusText, setCreatingStatusText] = useState('');
  const [pendingFormToken, setPendingFormToken] = useState<string | null>(null);
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  // Admin invite state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] =
    useState<AdminRole>('Admin Administrasi');
  const [adminSaving, setAdminSaving] = useState(false);
  const [adminMessage, setAdminMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isDirty) {
      setDraft(cloneSiteConfig(config));
    }
  }, [config, isDirty]);

  const updateDraft = (next: SiteConfig) => {
    setIsDirty(true);
    setDraft(next);
  };

  const sanitizeUnitsForFirestore = (unitsInput: LpqUnit[]): LpqUnit[] => {
    return normalizeUnits(unitsInput).map((u) => {
      const cleanUrl = (u.gform_url || '').trim().slice(0, 350);
      const prevUnit = config.units?.find((cu) => cu.id === u.id);
      const derivedId =
        (u.gform_id || '').trim() ||
        (cleanUrl
          ? extractGoogleFormId(cleanUrl) ||
            (cleanUrl === (prevUnit?.gform_url || '').trim()
              ? prevUnit?.gform_id || ''
              : '')
          : '');
      const derivedEdit =
        (u.gform_edit_url || '').trim() ||
        (cleanUrl
          ? derivedId
            ? `https://docs.google.com/forms/d/${encodeURIComponent(derivedId)}/edit`
            : cleanUrl === (prevUnit?.gform_url || '').trim()
              ? prevUnit?.gform_edit_url || ''
              : ''
          : '');

      return {
        id: u.id,
        nama: u.nama.trim().slice(0, 80),
        kepanjangan: u.kepanjangan.trim().slice(0, 120),
        nspq: u.nspq.trim().slice(0, 40),
        rentang_usia: u.rentang_usia.trim().slice(0, 60),
        deskripsi: u.deskripsi.trim().slice(0, 400),
        gform_url: cleanUrl,
        gform_id: derivedId.slice(0, 128),
        gform_edit_url: derivedEdit.slice(0, 350),
      };
    });
  };

  const buildSiteConfigPayload = (
    source: SiteConfig,
    unitOverrides?: Partial<Record<UnitCode, Partial<LpqUnit>>>
  ) => {
    const mergedUnits = normalizeUnits(source.units).map((u) =>
      unitOverrides?.[u.id] ? { ...u, ...unitOverrides[u.id] } : u
    );
    const cleanUnits = sanitizeUnitsForFirestore(mergedUnits);
    const primaryUnit =
      cleanUnits.find((u) => u.id === 'TPQ' && u.gform_url) ||
      cleanUnits.find((u) => u.gform_url) ||
      cleanUnits[1];

    const fallbackRawUrl = (
      primaryUnit?.gform_url ||
      source.gform_url ||
      ''
    ).trim();
    const fallbackId = (
      primaryUnit?.gform_id ||
      source.gform_id ||
      ''
    ).trim();
    const fallbackEdit = (
      primaryUnit?.gform_edit_url ||
      source.gform_edit_url ||
      ''
    ).trim();

    const cleanStringList = (items: string[] | undefined, maxItems: number, maxLen: number) =>
      (items || [])
        .map((item) => item.trim().slice(0, maxLen))
        .filter((item) => item.length > 0)
        .slice(0, maxItems);

    const cleanBoardList = (items: BoardMember[] | undefined) =>
      (items || [])
        .map((m) => ({
          jabatan: (m.jabatan || '').trim().slice(0, 80),
          nama: (m.nama || '').trim().slice(0, 160),
        }))
        .filter((m) => m.jabatan.length > 0 || m.nama.length > 0)
        .slice(0, 20);

    return {
      nama_tpq: (source.nama_tpq.trim() || 'LPQ Al Amin Kramas').slice(0, 100),
      nama_yayasan: (
        source.nama_yayasan.trim() || 'Yayasan Bustanul Ulum Al Mubarak Kramas'
      ).slice(0, 160),
      alamat: (
        source.alamat.trim() ||
        'Jl. Mulawarman Utara II RT 001 RW 003, Kel. Kramas, Kec. Tembalang, Kota Semarang 50278'
      ).slice(0, 300),
      kelurahan_kecamatan: source.kelurahan_kecamatan.trim().slice(0, 160),
      penanggung_jawab: source.penanggung_jawab.trim().slice(0, 120),
      tahun_berdiri: source.tahun_berdiri.trim().slice(0, 60),
      sejarah_singkat: source.sejarah_singkat.trim().slice(0, 4000),
      visi: source.visi.trim().slice(0, 1200),
      misi: cleanStringList(source.misi, 12, 300),
      nilai_lembaga: cleanStringList(source.nilai_lembaga, 12, 160),
      sambutan_judul: source.sambutan_judul.trim().slice(0, 160),
      sambutan_subjudul: source.sambutan_subjudul.trim().slice(0, 320),
      sambutan_deskripsi: source.sambutan_deskripsi.trim().slice(0, 1500),
      tujuan_lembaga: source.tujuan_lembaga.trim().slice(0, 800),
      no_whatsapp: source.no_whatsapp.trim().slice(0, 25),
      no_whatsapp_kedua: (source.no_whatsapp_kedua || '').trim().slice(0, 25),
      nama_kontak_utama: (source.nama_kontak_utama || '').trim().slice(0, 120),
      nama_kontak_kedua: (source.nama_kontak_kedua || '').trim().slice(0, 120),
      akte_notaris: (source.akte_notaris || '').trim().slice(0, 160),
      sk_kemenkumham: (source.sk_kemenkumham || '').trim().slice(0, 160),
      jam_pelayanan: source.jam_pelayanan.trim().slice(0, 160),
      periode_pendaftaran: source.periode_pendaftaran.trim().slice(0, 160),
      ketentuan_pendaftaran: source.ketentuan_pendaftaran.trim().slice(0, 1500),
      pendaftaran_dibuka: Boolean(source.pendaftaran_dibuka),
      gform_url: fallbackRawUrl.slice(0, 350),
      gform_id: fallbackId.slice(0, 128),
      gform_edit_url: fallbackEdit.slice(0, 350),
      units: cleanUnits,
      keunggulan: cleanStringList(source.keunggulan, 12, 160),
      fasilitas: cleanStringList(source.fasilitas, 12, 160),
      kegiatan_harian: cleanStringList(source.kegiatan_harian, 15, 200),
      kegiatan_mingguan_bulanan: cleanStringList(
        source.kegiatan_mingguan_bulanan,
        15,
        200
      ),
      kegiatan_tahunan: cleanStringList(source.kegiatan_tahunan, 15, 200),
      dewan_pengurus: cleanBoardList(source.dewan_pengurus),
      paguyuban_wali: cleanBoardList(source.paguyuban_wali),
      maps_query: source.maps_query.trim().slice(0, 250),
      programs: source.programs
        .map((p) => ({
          id: p.id,
          nama: p.nama.trim().slice(0, 80),
          deskripsi: p.deskripsi.trim().slice(0, 300),
          catatan: (p.catatan || '').trim().slice(0, 200),
          aktif: Boolean(p.aktif),
        }))
        .filter((p) => p.nama.length > 0)
        .slice(0, 15),
      schedules: source.schedules
        .map((s) => ({
          id: s.id,
          hari: s.hari.trim().slice(0, 60),
          waktu: s.waktu.trim().slice(0, 60),
          kelas: s.kelas.trim().slice(0, 100),
          pengajar: s.pengajar.trim().slice(0, 100),
        }))
        .filter((s) => s.kelas.length > 0 || s.hari.length > 0)
        .slice(0, 30),
      updated_at: serverTimestamp(),
      updated_by: adminUser.email || adminUser.uid,
    };
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);

    const units = normalizeUnits(draft.units);
    const normalizedUnits: LpqUnit[] = [];
    for (const unit of units) {
      const check = validateGoogleFormPublicUrl(unit.gform_url || '');
      if (!check.valid) {
        setSaveMessage({
          type: 'error',
          text: `Link Google Form unit ${unit.nama} tidak valid: ${check.error}`,
        });
        return;
      }
      normalizedUnits.push({
        ...unit,
        gform_url: check.normalized,
      });
    }

    setSaving(true);

    try {
      const batch = writeBatch(db);
      const configRef = doc(db, 'site_config', 'public');
      batch.set(
        configRef,
        buildSiteConfigPayload({ ...draft, units: normalizedUnits })
      );

      const logRef = doc(collection(db, 'audit_logs'));
      batch.set(logRef, {
        tanggal: serverTimestamp(),
        target_id: 'site_config/public',
        jenis_perubahan: 'Pembaruan Konten Website LPQ',
        ringkasan:
          'Memperbarui profil LPQ Al Amin Kramas, link 3 Google Form, jadwal, program, atau kontak pengurus',
        nama_petugas: adminUser.name,
        uid_petugas: adminUser.uid,
      });

      await batch.commit();
      setIsDirty(false);
      setSaveMessage({
        type: 'success',
        text: 'Perubahan website LPQ Al Amin Kramas sudah langsung tayang ke publik!',
      });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text: 'Gagal menyimpan perubahan ke website.',
      });
      handleFirestoreError(err, OperationType.WRITE, 'site_config/public');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestCreateForm = async (target: UnitCode | 'ALL') => {
    setSaveMessage(null);
    let token = accessToken;
    if (!token) {
      token = await onConnectWorkspace();
      if (!token) {
        setSaveMessage({
          type: 'error',
          text: 'Hubungkan akun Google terlebih dahulu dan centang izin Google Forms agar formulir bisa dibuat otomatis.',
        });
        return;
      }
    }
    setPendingFormToken(token);
    setConfirmFormTarget(target);
  };

  const handleConfirmCreateForm = async () => {
    const token = pendingFormToken || accessToken;
    if (!token || !confirmFormTarget) {
      setConfirmFormTarget(null);
      return;
    }

    const targets: UnitCode[] =
      confirmFormTarget === 'ALL'
        ? (['TKQ', 'TPQ', 'TQA'] as UnitCode[])
        : [confirmFormTarget];

    setCreatingForm(true);
    setSaveMessage(null);

    try {
      const unitOverrides: Partial<Record<UnitCode, Partial<LpqUnit>>> = {};
      const createdTitles: string[] = [];

      for (const unitCode of targets) {
        setCreatingStatusText(`Membuat Google Form unit ${unitCode}...`);
        const created = await createUnitRegistrationForm(token, draft, unitCode);
        unitOverrides[unitCode] = {
          gform_url: created.responderUri,
          gform_id: created.formId,
          gform_edit_url: created.editUri,
        };
        createdTitles.push(`${unitCode}: ${created.title}`);
      }

      setCreatingStatusText('Menyimpan tautan formulir ke website...');
      const payload = buildSiteConfigPayload(draft, unitOverrides);

      const batch = writeBatch(db);
      batch.set(doc(db, 'site_config', 'public'), payload);
      batch.set(doc(collection(db, 'audit_logs')), {
        tanggal: serverTimestamp(),
        target_id: targets.join(','),
        jenis_perubahan: 'Pembuatan Google Form LPQ',
        ringkasan: `Membuat ${targets.length} Google Form (${createdTitles.join(' | ').slice(0, 380)})`,
        nama_petugas: adminUser.name,
        uid_petugas: adminUser.uid,
      });
      await batch.commit();

      setDraft((prev) => ({
        ...prev,
        units: payload.units,
        gform_url: payload.gform_url,
        gform_id: payload.gform_id,
        gform_edit_url: payload.gform_edit_url,
      }));
      setIsDirty(false);
      setConfirmFormTarget(null);
      setPendingFormToken(null);
      setSaveMessage({
        type: 'success',
        text:
          targets.length === 3
            ? 'Semua 3 Google Form (TKQ, TPQ, dan TQA) berhasil dibuat beserta pilihan Daftar Baru/Pendataan Santri Lama & 3 input gambar, lalu langsung tayang di halaman Pendaftaran!'
            : `Google Form unit ${targets[0]} berhasil dibuat dan langsung terpasang di halaman Pendaftaran!`,
      });
    } catch (err) {
      if (isFormsAuthError(err)) {
        onClearWorkspaceToken();
      }
      setConfirmFormTarget(null);
      setSaveMessage({
        type: 'error',
        text:
          err instanceof Error
            ? `Gagal membuat Google Form: ${err.message}`
            : 'Gagal membuat Google Form. Coba hubungkan ulang akun Google Anda.',
      });
    } finally {
      setCreatingForm(false);
      setCreatingStatusText('');
    }
  };

  const handleCopyUnitUrl = async (unitId: string, urlToCopy: string) => {
    if (!urlToCopy) return;
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedUnitId(unitId);
      setTimeout(() => setCopiedUnitId(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyRoleScript = async () => {
    try {
      await navigator.clipboard.writeText(SPREADSHEET_ROLE_APPS_SCRIPT);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2400);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleLoadOfficialCalendarPreset = () => {
    const existingUnits = normalizeUnits(draft.units);
    const mergedPresetUnits = (DEFAULT_SITE_CONFIG.units || []).map((u) => {
      const cur = existingUnits.find((eu) => eu.id === u.id);
      return {
        ...u,
        gform_url: cur?.gform_url || '',
        gform_id: cur?.gform_id || '',
        gform_edit_url: cur?.gform_edit_url || '',
      };
    });
    updateDraft({
      ...cloneSiteConfig(DEFAULT_SITE_CONFIG),
      pendaftaran_dibuka: draft.pendaftaran_dibuka,
      gform_url: draft.gform_url || '',
      gform_id: draft.gform_id || '',
      gform_edit_url: draft.gform_edit_url || '',
      units: mergedUnitsHelper(mergedPresetUnits),
    });
    setSaveMessage({
      type: 'success',
      text: 'Data resmi kalender/brosur LPQ Al Amin Kramas dimuat ke form editor (tautan Google Form Anda tetap aman). Klik "Simpan & Tayangkan ke Website" untuk mempublikasikan.',
    });
  };

  const mergedUnitsHelper = (unitsList: LpqUnit[]): LpqUnit[] =>
    unitsList.map((u) => ({ ...u }));

  const updateUnitField = (
    unitCode: UnitCode,
    patch: Partial<LpqUnit>
  ) => {
    const updated = normalizeUnits(draft.units).map((u) =>
      u.id === unitCode ? { ...u, ...patch } : u
    );
    updateDraft({ ...draft, units: updated });
  };

  const addProgram = () => {
    const newItem: ProgramItem = {
      id: `prog-${Date.now()}`,
      nama: 'Program Baru',
      deskripsi: 'Deskripsi singkat program pembelajaran.',
      catatan: '',
      aktif: true,
    };
    updateDraft({ ...draft, programs: [...draft.programs, newItem] });
  };

  const updateProgram = (index: number, patch: Partial<ProgramItem>) => {
    const updated = draft.programs.map((p, i) =>
      i === index ? { ...p, ...patch } : p
    );
    updateDraft({ ...draft, programs: updated });
  };

  const removeProgram = (index: number) => {
    updateDraft({
      ...draft,
      programs: draft.programs.filter((_, i) => i !== index),
    });
  };

  const addSchedule = () => {
    const newRow: ScheduleItem = {
      id: `sched-${Date.now()}`,
      hari: 'Senin – Jumat',
      waktu: '16.00 – 17.30 WIB',
      kelas: 'Kelas Mengaji Yanbu’a',
      pengajar: 'Dewan Asatidz LPQ Al Amin',
    };
    updateDraft({ ...draft, schedules: [...draft.schedules, newRow] });
  };

  const updateSchedule = (index: number, patch: Partial<ScheduleItem>) => {
    const updated = draft.schedules.map((s, i) =>
      i === index ? { ...s, ...patch } : s
    );
    updateDraft({ ...draft, schedules: updated });
  };

  const removeSchedule = (index: number) => {
    updateDraft({
      ...draft,
      schedules: draft.schedules.filter((_, i) => i !== index),
    });
  };

  const updateBoardList = (
    field: 'dewan_pengurus' | 'paguyuban_wali',
    index: number,
    patch: Partial<BoardMember>
  ) => {
    const list = [...(draft[field] || [])];
    list[index] = { ...list[index], ...patch };
    updateDraft({ ...draft, [field]: list });
  };

  const addBoardMember = (field: 'dewan_pengurus' | 'paguyuban_wali') => {
    const list = [...(draft[field] || []), { jabatan: 'Bidang', nama: '' }];
    updateDraft({ ...draft, [field]: list });
  };

  const removeBoardMember = (
    field: 'dewan_pengurus' | 'paguyuban_wali',
    index: number
  ) => {
    const list = (draft[field] || []).filter((_, i) => i !== index);
    updateDraft({ ...draft, [field]: list });
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAdminMessage(null);
    const email = newAdminEmail.trim().toLowerCase();
    const nama = newAdminName.trim();
    if (!email.includes('@') || nama.length < 2) {
      setAdminMessage({
        type: 'error',
        text: 'Masukkan alamat email Google dan nama pengurus yang valid (minimal 2 huruf).',
      });
      return;
    }

    setAdminSaving(true);
    try {
      await setDoc(doc(db, 'admins', email), {
        email,
        nama: nama.slice(0, 120),
        peran: newAdminRole,
        created_at: serverTimestamp(),
      });
      setNewAdminEmail('');
      setNewAdminName('');
      setAdminMessage({
        type: 'success',
        text: `Akses pengurus untuk ${email} berhasil ditambahkan.`,
      });
    } catch (err) {
      setAdminMessage({
        type: 'error',
        text: 'Gagal menambahkan akses pengurus. Periksa izin akun Anda.',
      });
      handleFirestoreError(err, OperationType.WRITE, `admins/${email}`);
    } finally {
      setAdminSaving(false);
    }
  };

  const handleRemoveAdmin = async (adminId: string) => {
    if (adminId === BOOTSTRAPPED_ADMIN_EMAIL || adminId === adminUser.uid) {
      return;
    }
    setAdminMessage(null);
    try {
      await deleteDoc(doc(db, 'admins', adminId));
      setAdminMessage({
        type: 'success',
        text: `Akses pengurus (${adminId}) berhasil dihapus.`,
      });
    } catch (err) {
      setAdminMessage({
        type: 'error',
        text: 'Gagal menghapus akses pengurus.',
      });
      handleFirestoreError(err, OperationType.DELETE, `admins/${adminId}`);
    }
  };

  const subTabs: {
    id: WebsiteSection;
    label: string;
    icon: typeof MessageCircle;
  }[] = [
    { id: 'kontak', label: '3 Form & Kontak WA', icon: MessageCircle },
    { id: 'jadwal', label: 'Jadwal & Kegiatan', icon: CalendarClock },
    { id: 'profil', label: 'Profil LPQ & Unit', icon: BookOpen },
    { id: 'pengurus', label: 'Tambah Admin & Riwayat', icon: ShieldCheck },
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E2DFD7]/80 rounded-2xl focus:outline-none focus:border-[#14532D]';

  const unitsList = normalizeUnits(draft.units);

  return (
    <div className="space-y-6">
      {/* Sub-Menu Switcher */}
      <div className="card-soft rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">
            Atur Website, 3 Form &amp; Admin LPQ
          </h2>
          <p className="text-xs text-[#5A665E] mt-0.5">
            Pilih bagian yang ingin diperbarui, lalu klik Simpan agar langsung
            tayang ke website publik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EFF4F0] rounded-2xl">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#14532D] text-white shadow-xs'
                    : 'text-[#5A665E] hover:text-[#1F2924]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {saveMessage && (
        <div
          className={`p-4 rounded-2xl border text-sm ${
            saveMessage.type === 'success'
              ? 'bg-[#EFF4F0] border-[#14532D]/20 text-[#14532D]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {saveMessage.text}
        </div>
      )}

      {section !== 'pengurus' && (
        <form onSubmit={handleSaveConfig} className="space-y-6">
          {/* TAB 1: 3 Form (TKQ, TPQ, TQA) & Kontak WA */}
          {section === 'kontak' && (
            <div className="space-y-6">
              {/* 3-Unit Google Form Generator */}
              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-6 border border-[#C59B43]/30">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD7]/70">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A7428]">
                      <ClipboardList className="w-4 h-4" />
                      <span>3 Google Form Resmi · TKQ · TPQ · TQA</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0F3D2E]">
                      Formulir Pendaftaran &amp; Pendataan Santri per Unit
                    </h3>
                    <p className="text-xs text-[#5A665E] leading-relaxed max-w-2xl">
                      Setiap formulir sudah memuat pilihan{' '}
                      <strong className="text-[#14532D]">
                        Daftar Santri Baru
                      </strong>{' '}
                      / <strong className="text-[#14532D]">Pendataan Santri Lama</strong>{' '}
                      (kolom Role otomatis), biodata santri/orang tua/wali, serta
                      3 pertanyaan input gambar (Pas Foto 3×4, Akta, KK).
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={creatingForm || connectingWorkspace}
                    onClick={() => handleRequestCreateForm('ALL')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-4 h-4 text-[#E3C178]" />
                    {connectingWorkspace
                      ? 'Menghubungkan Google...'
                      : creatingForm
                        ? creatingStatusText || 'Membuat Form...'
                        : 'Buatkan Semua 3 Form Sekaligus'}
                  </button>
                </div>

                {/* 3 Unit Cards */}
                <div className="space-y-4">
                  {unitsList.map((unit) => {
                    const hasUrl = Boolean(unit.gform_url.trim());
                    const copied = copiedUnitId === unit.id;

                    return (
                      <div
                        key={unit.id}
                        className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E2DFD7]/80 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-lg font-semibold text-[#0F3D2E]">
                                {unit.nama}
                              </span>
                              <span className="text-xs font-semibold text-[#9A7428]">
                                ({unit.rentang_usia})
                              </span>
                              <span className="text-xs font-mono text-[#5A665E]">
                                NSPQ {unit.nspq}
                              </span>
                            </div>
                            <p className="text-xs text-[#5A665E]">
                              {hasUrl ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-[#14532D]">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Terpasang di halaman Pendaftaran
                                </span>
                              ) : (
                                'Belum ada link Google Form — klik Buat Form Otomatis atau tempel tautan manual.'
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={creatingForm || connectingWorkspace}
                              onClick={() => handleRequestCreateForm(unit.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#E3C178]" />
                              {hasUrl
                                ? `Buat Form ${unit.id} Baru`
                                : `Buat Form ${unit.id} (1 Klik)`}
                            </button>

                            {hasUrl && (
                              <>
                                <a
                                  href={unit.gform_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#14532D]/20 text-[#14532D] text-xs font-semibold rounded-full hover:bg-[#EFF4F0]"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  Buka Form
                                </a>
                                {unit.gform_edit_url && (
                                  <a
                                    href={unit.gform_edit_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EFF4F0] border border-[#14532D]/20 text-[#14532D] text-xs font-semibold rounded-full hover:bg-[#14532D] hover:text-white transition-colors"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Editor &amp; Spreadsheet
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyUnitUrl(unit.id, unit.gform_url)
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2DFD7] text-[#1F2924] text-xs font-semibold rounded-full hover:bg-[#FAF7F2] cursor-pointer"
                                >
                                  {copied ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#14532D]" />
                                      Tersalin
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      Salin
                                    </>
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[#5A665E] mb-1">
                            Tautan Publik Google Form {unit.nama}
                          </label>
                          <input
                            type="url"
                            value={unit.gform_url}
                            onChange={(e) =>
                              updateUnitField(unit.id, {
                                gform_url: e.target.value,
                              })
                            }
                            placeholder={`https://docs.google.com/forms/d/... (untuk unit ${unit.id})`}
                            className="w-full px-3.5 py-2 bg-white border border-[#E2DFD7] rounded-xl font-mono text-xs focus:outline-none focus:border-[#14532D]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Guides: Upload File Image Guide + Google Sheets Role Dropdown Script */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                  {/* Panduan Aktifkan Upload File di Editor Google Form */}
                  <div className="rounded-2xl bg-[#F7F1E3]/70 border border-[#C59B43]/30 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A7428]">
                      <FileImage className="w-4 h-4" />
                      <span>Panduan Aktifkan Upload Gambar</span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-[#0F3D2E]">
                      Mengubah 3 Kolom Foto Menjadi Tombol Upload File
                    </h4>
                    <p className="text-xs text-[#5A665E] leading-relaxed">
                      Google Forms API tidak mengizinkan sistem membuat tombol{' '}
                      <em>Upload file</em> secara langsung dari luar editor.
                      Karena itu setiap form sudah dibuatkan 3 kolom input
                      gambar siap pakai:
                    </p>
                    <ol className="space-y-1.5 text-xs text-[#1F2924] list-decimal pl-4 leading-relaxed">
                      <li>
                        Klik <strong>Editor &amp; Spreadsheet</strong> pada unit
                        yang sudah dibuat.
                      </li>
                      <li>
                        Gulir ke bagian{' '}
                        <strong>C. Lampiran Foto &amp; Berkas</strong> (Pas Foto
                        3×4, Akta Kelahiran, Kartu Keluarga).
                      </li>
                      <li>
                        Klik tipe jawaban <em>Jawaban singkat</em> lalu ubah ke{' '}
                        <strong>Upload file</strong> agar wali santri dapat
                        langsung unggah foto dari galeri HP.
                      </li>
                    </ol>
                  </div>

                  {/* Panduan & Skrip Dropdown Role di Google Sheets */}
                  <div className="rounded-2xl bg-[#EFF4F0]/80 border border-[#14532D]/15 p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Dropdown Role di Google Sheets</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyRoleScript}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-full hover:bg-[#0F3D2E] cursor-pointer"
                      >
                        {copiedScript ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#E3C178]" />
                            Skrip Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Salin Skrip Sheets
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-[#5A665E] leading-relaxed">
                      Kolom <strong>Role / Jenis Pengisian</strong> otomatis
                      terisi dari Form. Agar admin mudah mengganti status (
                      <em>
                        Daftar Santri Baru, Pendataan Santri Lama, Santri Aktif,
                        Alumni / Lulus, Tidak Aktif
                      </em>
                      ) langsung pakai dropdown di Spreadsheet:
                    </p>
                    <ol className="space-y-1 text-xs text-[#1F2924] list-decimal pl-4">
                      <li>
                        Di Editor Form → tab <strong>Jawaban</strong> → klik{' '}
                        <strong>Link ke Spreadsheet</strong>.
                      </li>
                      <li>
                        Di Spreadsheet, klik menu{' '}
                        <strong>Ekstensi → Apps Script</strong>.
                      </li>
                      <li>
                        Hapus isi lama, tempel skrip di bawah, klik{' '}
                        <strong>Simpan</strong>, lalu klik{' '}
                        <strong>Jalankan</strong>.
                      </li>
                    </ol>
                    <pre className="p-3 rounded-xl bg-white border border-[#E2DFD7] text-[10px] font-mono text-[#1F2924] overflow-x-auto max-h-28">
                      {SPREADSHEET_ROLE_APPS_SCRIPT}
                    </pre>
                  </div>
                </div>
              </section>

              {/* Status PPDB & Dual WA Contacts */}
              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD7]/70">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                      Status Pendaftaran &amp; Kontak WhatsApp Resmi
                    </h3>
                    <p className="text-xs text-[#5A665E] mt-0.5">
                      Sesuai brosur kalender LPQ Al Amin Kramas, tampilkan dua
                      nomor kontak WhatsApp pengurus.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-3 px-4 py-2.5 bg-[#FAF7F2] rounded-2xl border border-[#E2DFD7]/80 text-xs font-semibold text-[#14532D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.pendaftaran_dibuka}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          pendaftaran_dibuka: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#14532D]"
                    />
                    {draft.pendaftaran_dibuka
                      ? 'Formulir Pendaftaran & Pendataan Dibuka'
                      : 'Formulir Ditutup Sementara'}
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Nama Kontak Info 1
                    </label>
                    <input
                      type="text"
                      value={draft.nama_kontak_utama || ''}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          nama_kontak_utama: e.target.value,
                        })
                      }
                      placeholder="Bpk Misbachul Munir"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Nomor WhatsApp 1
                    </label>
                    <input
                      type="text"
                      value={draft.no_whatsapp}
                      onChange={(e) =>
                        updateDraft({ ...draft, no_whatsapp: e.target.value })
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Nama Kontak Info 2
                    </label>
                    <input
                      type="text"
                      value={draft.nama_kontak_kedua || ''}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          nama_kontak_kedua: e.target.value,
                        })
                      }
                      placeholder="Bpk Aunur Rofiq"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Nomor WhatsApp 2
                    </label>
                    <input
                      type="text"
                      value={draft.no_whatsapp_kedua || ''}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          no_whatsapp_kedua: e.target.value,
                        })
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Jam Mengaji / Pelayanan
                    </label>
                    <input
                      type="text"
                      value={draft.jam_pelayanan}
                      onChange={(e) =>
                        updateDraft({ ...draft, jam_pelayanan: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Keterangan Gelombang / Pendataan
                    </label>
                    <input
                      type="text"
                      value={draft.periode_pendaftaran}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          periode_pendaftaran: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Alamat Lengkap Lembaga
                    </label>
                    <input
                      type="text"
                      value={draft.alamat}
                      onChange={(e) =>
                        updateDraft({ ...draft, alamat: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Titik Peta Google Maps
                    </label>
                    <input
                      type="text"
                      value={draft.maps_query}
                      onChange={(e) =>
                        updateDraft({ ...draft, maps_query: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Ringkasan Ketentuan Pendaftaran &amp; Pendataan
                    </label>
                    <textarea
                      rows={2}
                      value={draft.ketentuan_pendaftaran}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          ketentuan_pendaftaran: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-4">
                <div className="pb-3 border-b border-[#E2DFD7]/70">
                  <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                    Kalimat Sambutan Halaman Depan
                  </h3>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                    Judul Besar Beranda
                  </label>
                  <input
                    type="text"
                    value={draft.sambutan_judul}
                    onChange={(e) =>
                      updateDraft({ ...draft, sambutan_judul: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                    Kalimat Pengantar
                  </label>
                  <textarea
                    rows={2}
                    value={draft.sambutan_subjudul}
                    onChange={(e) =>
                      updateDraft({ ...draft, sambutan_subjudul: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Jadwal Mengaji & Kegiatan */}
          {section === 'jadwal' && (
            <div className="space-y-6">
              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD7]/70">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                      Jadwal Mengaji &amp; Ekstrakurikuler LPQ
                    </h3>
                    <p className="text-xs text-[#5A665E] mt-0.5">
                      Ubah hari, waktu, nama kelas/unit, atau pembimbing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSchedule}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#EFF4F0] text-[#14532D] rounded-full hover:bg-[#E1ECE4] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Jadwal Baru
                  </button>
                </div>

                <div className="space-y-3.5">
                  {draft.schedules.map((row, idx) => (
                    <div
                      key={row.id}
                      className="p-4 sm:p-5 bg-[#FAF7F2] rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                    >
                      <div className="sm:col-span-3">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Hari
                        </label>
                        <input
                          type="text"
                          value={row.hari}
                          onChange={(e) =>
                            updateSchedule(idx, { hari: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Jam Mengaji
                        </label>
                        <input
                          type="text"
                          value={row.waktu}
                          onChange={(e) =>
                            updateSchedule(idx, { waktu: e.target.value })
                          }
                          className="w-full px-3 py-2 font-mono text-xs bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Unit / Kelas
                        </label>
                        <input
                          type="text"
                          value={row.kelas}
                          onChange={(e) =>
                            updateSchedule(idx, { kelas: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Pembimbing
                        </label>
                        <input
                          type="text"
                          value={row.pengajar}
                          onChange={(e) =>
                            updateSchedule(idx, { pengajar: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          aria-label="Hapus jadwal"
                          onClick={() => removeSchedule(idx)}
                          className="p-2.5 text-red-700 hover:bg-red-50 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Agenda Harian, Mingguan/Bulanan & Tahunan */}
              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="pb-3 border-b border-[#E2DFD7]/70">
                  <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                    Agenda Kegiatan Santri (1 poin per baris)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Kegiatan Harian
                    </label>
                    <textarea
                      rows={5}
                      value={(draft.kegiatan_harian || []).join('\n')}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          kegiatan_harian: e.target.value.split('\n'),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Kegiatan Mingguan &amp; Bulanan
                    </label>
                    <textarea
                      rows={5}
                      value={(draft.kegiatan_mingguan_bulanan || []).join('\n')}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          kegiatan_mingguan_bulanan: e.target.value.split('\n'),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Kegiatan Tahunan
                    </label>
                    <textarea
                      rows={5}
                      value={(draft.kegiatan_tahunan || []).join('\n')}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          kegiatan_tahunan: e.target.value.split('\n'),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 3: Profil LPQ, Program & Kepengurusan */}
          {section === 'profil' && (
            <div className="space-y-6">
              {/* Helper Banner to Refresh Official Brochure Text */}
              <div className="card-soft rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C59B43]/30">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[#0F3D2E]">
                    Data Resmi Kalender &amp; Brosur LPQ Al Amin Kramas
                  </p>
                  <p className="text-xs text-[#5A665E]">
                    Muat ulang teks sejarah, legalitas, visi misi, pengurus, dan
                    6 program sesuai gambar kalender resmi (link Google Form
                    Anda tetap aman).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadOfficialCalendarPreset}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F7F1E3] border border-[#C59B43]/40 text-[#9A7428] text-xs font-semibold rounded-full hover:bg-[#efe4cc] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Muat Profil Kalender LPQ
                </button>
              </div>

              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E2DFD7]/70">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                      Program Unggulan LPQ
                    </h3>
                    <p className="text-xs text-[#5A665E] mt-0.5">
                      Program yang ditandai Tampil akan muncul di website publik
                      dan opsi pilihan Google Form.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addProgram}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#EFF4F0] text-[#14532D] rounded-full hover:bg-[#E1ECE4] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Program
                  </button>
                </div>

                <div className="space-y-3.5">
                  {draft.programs.map((prog, idx) => (
                    <div
                      key={prog.id}
                      className="p-4 sm:p-5 bg-[#FAF7F2] rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-start text-sm"
                    >
                      <div className="sm:col-span-4">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Nama Program
                        </label>
                        <input
                          type="text"
                          value={prog.nama}
                          onChange={(e) =>
                            updateProgram(idx, { nama: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-xs text-[#5A665E] mb-1">
                          Keterangan Singkat
                        </label>
                        <input
                          type="text"
                          value={prog.deskripsi}
                          onChange={(e) =>
                            updateProgram(idx, { deskripsi: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-[#E2DFD7] rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-1 flex items-center gap-2 pt-7">
                        <input
                          type="checkbox"
                          checked={prog.aktif}
                          onChange={(e) =>
                            updateProgram(idx, { aktif: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#14532D]"
                        />
                        <span className="text-xs text-[#1F2924]">Tampil</span>
                      </div>
                      <div className="sm:col-span-2 flex justify-end pt-6">
                        <button
                          type="button"
                          onClick={() => removeProgram(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-4">
                <div className="pb-3 border-b border-[#E2DFD7]/70">
                  <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                    Identitas Lembaga, Legalitas, Visi &amp; Sejarah
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Nama Lembaga
                    </label>
                    <input
                      type="text"
                      value={draft.nama_tpq}
                      onChange={(e) =>
                        updateDraft({ ...draft, nama_tpq: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Naungan Yayasan
                    </label>
                    <input
                      type="text"
                      value={draft.nama_yayasan}
                      onChange={(e) =>
                        updateDraft({ ...draft, nama_yayasan: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Akta Notaris
                    </label>
                    <input
                      type="text"
                      value={draft.akte_notaris || ''}
                      onChange={(e) =>
                        updateDraft({ ...draft, akte_notaris: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      SK Menkumham RI
                    </label>
                    <input
                      type="text"
                      value={draft.sk_kemenkumham || ''}
                      onChange={(e) =>
                        updateDraft({ ...draft, sk_kemenkumham: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Pimpinan / Penanggung Jawab
                    </label>
                    <input
                      type="text"
                      value={draft.penanggung_jawab}
                      onChange={(e) =>
                        updateDraft({ ...draft, penanggung_jawab: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Tanggal Berdiri
                    </label>
                    <input
                      type="text"
                      value={draft.tahun_berdiri}
                      onChange={(e) =>
                        updateDraft({ ...draft, tahun_berdiri: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Visi Lembaga
                    </label>
                    <textarea
                      rows={3}
                      value={draft.visi}
                      onChange={(e) =>
                        updateDraft({ ...draft, visi: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Misi Lembaga (1 poin per baris)
                    </label>
                    <textarea
                      rows={4}
                      value={draft.misi.join('\n')}
                      onChange={(e) =>
                        updateDraft({
                          ...draft,
                          misi: e.target.value.split('\n'),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                        Keunggulan Lembaga (1 poin per baris)
                      </label>
                      <textarea
                        rows={3}
                        value={(draft.keunggulan || []).join('\n')}
                        onChange={(e) =>
                          updateDraft({
                            ...draft,
                            keunggulan: e.target.value.split('\n'),
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                        Fasilitas (1 poin per baris)
                      </label>
                      <textarea
                        rows={2}
                        value={(draft.fasilitas || []).join('\n')}
                        onChange={(e) =>
                          updateDraft({
                            ...draft,
                            fasilitas: e.target.value.split('\n'),
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                      Sejarah Berdirinya LPQ Al Amin Kramas
                    </label>
                    <textarea
                      rows={5}
                      value={draft.sejarah_singkat}
                      onChange={(e) =>
                        updateDraft({ ...draft, sejarah_singkat: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Dewan Pengurus & Paguyuban Wali Santri */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="card-soft rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2DFD7]/70">
                    <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                      Dewan Pengurus LPQ
                    </h3>
                    <button
                      type="button"
                      onClick={() => addBoardMember('dewan_pengurus')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#EFF4F0] text-[#14532D] rounded-full cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {(draft.dewan_pengurus || []).map((m, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={m.jabatan}
                          onChange={(e) =>
                            updateBoardList('dewan_pengurus', idx, {
                              jabatan: e.target.value,
                            })
                          }
                          placeholder="Jabatan"
                          className="col-span-4 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E2DFD7] rounded-xl"
                        />
                        <input
                          type="text"
                          value={m.nama}
                          onChange={(e) =>
                            updateBoardList('dewan_pengurus', idx, {
                              nama: e.target.value,
                            })
                          }
                          placeholder="Nama"
                          className="col-span-7 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E2DFD7] rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => removeBoardMember('dewan_pengurus', idx)}
                          className="col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="card-soft rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2DFD7]/70">
                    <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                      Paguyuban Wali Santri
                    </h3>
                    <button
                      type="button"
                      onClick={() => addBoardMember('paguyuban_wali')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#F7F1E3] text-[#9A7428] rounded-full cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {(draft.paguyuban_wali || []).map((m, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={m.jabatan}
                          onChange={(e) =>
                            updateBoardList('paguyuban_wali', idx, {
                              jabatan: e.target.value,
                            })
                          }
                          placeholder="Jabatan"
                          className="col-span-4 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E2DFD7] rounded-xl"
                        />
                        <input
                          type="text"
                          value={m.nama}
                          onChange={(e) =>
                            updateBoardList('paguyuban_wali', idx, {
                              nama: e.target.value,
                            })
                          }
                          placeholder="Nama"
                          className="col-span-7 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#E2DFD7] rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => removeBoardMember('paguyuban_wali', idx)}
                          className="col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#14532D] text-white text-sm font-semibold rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan & Tayangkan ke Website'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Tambah Admin & Riwayat Aktivitas */}
      {section === 'pengurus' && (
        <div className="space-y-8">
          <section className="card-soft rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="pb-3 border-b border-[#E2DFD7]/70 flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#14532D]" />
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0F3D2E]">
                  Daftar Akun Google Pengurus (Tambah Admin)
                </h3>
                <p className="text-xs text-[#5A665E]">
                  Tambahkan alamat email Google pengurus lain agar bisa ikut masuk
                  ke Portal Pengurus LPQ Al Amin Kramas.
                </p>
              </div>
            </div>

            {adminMessage && (
              <div
                className={`p-3.5 rounded-2xl border text-xs ${
                  adminMessage.type === 'success'
                    ? 'bg-[#EFF4F0] border-[#14532D]/20 text-[#14532D]'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {adminMessage.text}
              </div>
            )}

            <form
              onSubmit={handleAddAdmin}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-sm bg-[#FAF7F2] rounded-2xl p-4"
            >
              <div className="sm:col-span-4">
                <label className="block text-xs text-[#5A665E] mb-1">
                  Email Google Pengurus
                </label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="ustadz@gmail.com"
                  className="w-full px-3 py-2 bg-white border border-[#E2DFD7] rounded-xl"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-[#5A665E] mb-1">
                  Nama Pengurus
                </label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full px-3 py-2 bg-white border border-[#E2DFD7] rounded-xl"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-[#5A665E] mb-1">
                  Tugas
                </label>
                <select
                  value={newAdminRole}
                  onChange={(e) =>
                    setNewAdminRole(e.target.value as AdminRole)
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E2DFD7] rounded-xl"
                >
                  <option value="Admin Administrasi">Admin Administrasi</option>
                  <option value="Pengelola Website">Pengelola Website</option>
                  <option value="Penanggung Jawab">Penanggung Jawab</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={adminSaving}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-xl hover:bg-[#0F3D2E] cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>
            </form>

            <div className="divide-y divide-[#E2DFD7]/70 border border-[#E2DFD7]/70 rounded-2xl overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between gap-4 bg-[#FAF7F2]">
                <div>
                  <p className="text-sm font-semibold text-[#1F2924]">
                    {BOOTSTRAPPED_ADMIN_EMAIL}
                  </p>
                  <p className="text-xs text-[#5A665E]">
                    Akun Utama Pengelola · Penanggung Jawab
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#14532D]">
                  Utama
                </span>
              </div>
              {admins.map((a) => (
                <div
                  key={a.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-4 bg-white"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1F2924]">
                      {a.nama}
                    </p>
                    <p className="text-xs text-[#5A665E]">
                      {a.email} · {a.peran}
                    </p>
                  </div>
                  {a.id !== BOOTSTRAPPED_ADMIN_EMAIL &&
                    a.id !== adminUser.uid && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(a.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Hapus Akses
                      </button>
                    )}
                </div>
              ))}
            </div>
          </section>

          <AuditLogsTab logs={logs} loading={logsLoading} />
        </div>
      )}

      {/* Mandatory Confirmation Dialog Before Creating Google Form(s) in Admin's Google Account */}
      {confirmFormTarget && (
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
              <div className="space-y-2">
                <h4 className="font-display text-lg font-semibold text-[#0F3D2E]">
                  {confirmFormTarget === 'ALL'
                    ? 'Buat 3 Google Form (TKQ, TPQ, TQA) Baru?'
                    : `Buat Google Form Unit ${confirmFormTarget} Baru?`}
                </h4>
                <p className="text-sm text-[#5A665E] leading-relaxed">
                  {confirmFormTarget === 'ALL' ? (
                    <>
                      Aplikasi akan membuat <strong>3 Google Form baru</strong>{' '}
                      di akun Google Anda:
                    </>
                  ) : (
                    <>
                      Aplikasi akan membuat 1 Google Form baru berjudul:
                    </>
                  )}
                </p>
                <ul className="text-xs text-[#1F2924] space-y-1 bg-[#FAF7F2] rounded-2xl p-3 border border-[#E2DFD7]/80">
                  {(confirmFormTarget === 'ALL'
                    ? (['TKQ', 'TPQ', 'TQA'] as UnitCode[])
                    : [confirmFormTarget]
                  ).map((code) => {
                    const meta =
                      unitsList.find((u) => u.id === code) ||
                      DEFAULT_UNIT_META[code];
                    return (
                      <li key={code} className="font-medium">
                        • Formulir Pendaftaran &amp; Pendataan Santri —{' '}
                        {meta.nama} ({meta.rentang_usia})
                      </li>
                    );
                  })}
                </ul>
                <p className="text-xs text-[#5A665E] leading-relaxed">
                  Masing-masing berisi pertanyaan Role otomatis (
                  <strong>Daftar Santri Baru</strong> /{' '}
                  <strong>Pendataan Santri Lama</strong>), data santri, ayah,
                  ibu, wali, 3 kolom input gambar (Pas Foto 3×4, Akta, KK), dan
                  langsung ditayangkan di halaman Pendaftaran website.
                </p>
                {creatingForm && creatingStatusText && (
                  <p className="text-xs font-semibold text-[#14532D]">
                    {creatingStatusText}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E2DFD7]/70">
              <button
                type="button"
                disabled={creatingForm}
                onClick={() => {
                  setConfirmFormTarget(null);
                  setPendingFormToken(null);
                }}
                className="px-5 py-2.5 text-xs font-medium bg-white border border-[#E2DFD7] rounded-full cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={creatingForm}
                onClick={handleConfirmCreateForm}
                className="px-5 py-2.5 text-xs font-semibold bg-[#14532D] text-white rounded-full hover:bg-[#0F3D2E] disabled:opacity-60 cursor-pointer"
              >
                {creatingForm ? 'Sedang Membuat...' : 'Ya, Buatkan Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
