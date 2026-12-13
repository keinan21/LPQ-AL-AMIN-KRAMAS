import type { UnitCode } from '../types/tpq';

const FORMS_API_BASE = 'https://forms.googleapis.com/v1/forms';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export const SANTRI_ROLE_OPTIONS = [
  'Daftar Santri Baru',
  'Pendataan Santri Lama',
  'Santri Aktif',
  'Alumni / Lulus',
  'Tidak Aktif',
] as const;

export type SantriRoleOption = (typeof SANTRI_ROLE_OPTIONS)[number] | string;

export interface UnitSheetLinkConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTitle: string;
  lastSyncedAt: string;
}

export type UnitSheetsMap = Partial<Record<UnitCode, UnitSheetLinkConfig>>;

export interface SpreadsheetTabInfo {
  sheetId: number;
  title: string;
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: SpreadsheetTabInfo[];
}

export interface SheetSantriRow {
  rowNumber: number; // 1-indexed sheet row (>= 2)
  timestamp: string;
  role: string;
  namaSantri: string;
  jenisKelamin: string;
  ttl: string;
  alamat: string;
  namaOrangTua: string;
  noWa: string;
  kemampuan: string;
  program: string;
  fotoUrls: { label: string; value: string }[];
  rawCells: { header: string; value: string }[];
}

export interface ParsedSheetData {
  headers: string[];
  roleColumnIndex: number; // -1 if not found
  rows: SheetSantriRow[];
}

export class SheetsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
  }
}

export function isSheetsAuthError(err: unknown): boolean {
  if (err instanceof SheetsApiError && (err.status === 401 || err.status === 403)) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('invalid authentication') ||
    msg.includes('unauthenticated') ||
    msg.includes('insufficient') ||
    msg.includes('permission') ||
    msg.includes('expired')
  );
}

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,})/);
  if (match?.[1]) return match[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;
  return '';
}

export function columnIndexToA1(indexZeroBased: number): string {
  let num = indexZeroBased;
  let col = '';
  while (num >= 0) {
    col = String.fromCharCode((num % 26) + 65) + col;
    num = Math.floor(num / 26) - 1;
  }
  return col;
}

function escapeSheetTitleForA1(sheetTitle: string): string {
  return `'${sheetTitle.replace(/'/g, "''")}'`;
}

async function googleApiFetch<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Permintaan Google API gagal (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new SheetsApiError(message, res.status);
  }

  return (await res.json()) as T;
}

export async function fetchFormLinkedSheetId(
  accessToken: string,
  formId: string
): Promise<string | null> {
  const cleanId = formId.trim();
  if (!cleanId) return null;
  const safeId = encodeURIComponent(cleanId);
  const data = await googleApiFetch<{ linkedSheetId?: string }>(
    `${FORMS_API_BASE}/${safeId}?fields=linkedSheetId`,
    accessToken
  );
  return data.linkedSheetId ? data.linkedSheetId.trim() : null;
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMeta> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const data = await googleApiFetch<{
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(
    `${SHEETS_API_BASE}/${safeId}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)`,
    accessToken
  );

  const sheets: SpreadsheetTabInfo[] = (data.sheets || [])
    .map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title || 'Sheet1',
    }))
    .filter((s) => s.title.length > 0);

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId.trim(),
    title: data.properties?.title || 'Spreadsheet Pendaftaran LPQ',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${safeId}/edit`,
    sheets,
  };
}

function findHeaderIndex(headers: string[], matchers: string[]): number {
  const normalized = headers.map((h) => h.toLowerCase().trim());
  for (const matcher of matchers) {
    const idx = normalized.findIndex((h) => h.includes(matcher));
    if (idx !== -1) return idx;
  }
  return -1;
}

export async function fetchSheetSantriRows(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<ParsedSheetData> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const range = encodeURIComponent(`${escapeSheetTitleForA1(sheetTitle)}!A1:ZZ2000`);

  const data = await googleApiFetch<{ values?: string[][] }>(
    `${SHEETS_API_BASE}/${safeId}/values/${range}`,
    accessToken
  );

  const values = data.values || [];
  if (values.length === 0) {
    return { headers: [], roleColumnIndex: -1, rows: [] };
  }

  const headers = values[0].map((h) => String(h ?? '').trim());
  const roleCol = findHeaderIndex(headers, [
    'role / jenis pengisian',
    'role',
    'jenis pengisian',
    'status santri',
  ]);
  const timestampCol = findHeaderIndex(headers, ['timestamp', 'cap waktu', 'waktu']);
  const nameCol = findHeaderIndex(headers, [
    'nama lengkap santri',
    'nama santri',
    'nama lengkap',
    'nama',
  ]);
  const genderCol = findHeaderIndex(headers, ['jenis kelamin', 'kelamin']);
  const ttlCol = findHeaderIndex(headers, [
    'tempat, tanggal lahir santri',
    'tanggal lahir santri',
    'tempat, tanggal lahir',
  ]);
  const addressCol = findHeaderIndex(headers, [
    'alamat santri',
    'alamat lengkap',
    'alamat',
  ]);
  const ayahCol = findHeaderIndex(headers, ['nama ayah']);
  const ibuCol = findHeaderIndex(headers, ['nama ibu']);
  const waliCol = findHeaderIndex(headers, ['nama wali']);
  const waCol = findHeaderIndex(headers, [
    'whatsapp',
    'no. telp',
    'no hp',
    'no. hp',
    'telepon',
  ]);
  const abilityCol = findHeaderIndex(headers, [
    'kemampuan',
    'jilid',
    'bacaan',
  ]);
  const programCol = findHeaderIndex(headers, ['fokus program', 'program']);

  const fotoCols = headers
    .map((h, idx) => ({ h, idx }))
    .filter(({ h }) => {
      const low = h.toLowerCase();
      return (
        low.includes('input gambar') ||
        low.includes('pas foto') ||
        low.includes('akta') ||
        low.includes('kartu keluarga')
      );
    });

  const rows: SheetSantriRow[] = [];

  for (let i = 1; i < values.length; i++) {
    const rowArr = values[i] || [];
    const hasAnyValue = rowArr.some((cell) => String(cell ?? '').trim().length > 0);
    if (!hasAnyValue) continue;

    const getCell = (colIdx: number) =>
      colIdx >= 0 ? String(rowArr[colIdx] ?? '').trim() : '';

    const namaAyah = getCell(ayahCol);
    const namaIbu = getCell(ibuCol);
    const namaWali = getCell(waliCol);
    const parentsSummary = [namaAyah, namaIbu, namaWali]
      .filter((v) => v.length > 0)
      .join(' / ');

    const rawCells = headers.map((header, idx) => ({
      header: header || `Kolom ${idx + 1}`,
      value: String(rowArr[idx] ?? '').trim(),
    }));

    const fotoUrls = fotoCols
      .map(({ h, idx }) => ({
        label: h.replace(/^Input Gambar \d+:\s*/i, ''),
        value: String(rowArr[idx] ?? '').trim(),
      }))
      .filter((item) => item.value.length > 0 && item.value !== '-');

    rows.push({
      rowNumber: i + 1,
      timestamp: getCell(timestampCol),
      role: getCell(roleCol) || 'Belum Ditentukan',
      namaSantri:
        getCell(nameCol) ||
        rawCells.find((c) => c.value && c.header !== 'Timestamp')?.value ||
        `(Baris ${i + 1})`,
      jenisKelamin: getCell(genderCol),
      ttl: getCell(ttlCol),
      alamat: getCell(addressCol),
      namaOrangTua: parentsSummary || '-',
      noWa: getCell(waCol),
      kemampuan: getCell(abilityCol),
      program: getCell(programCol),
      fotoUrls,
      rawCells,
    });
  }

  // Show latest entries first by default
  rows.sort((a, b) => b.rowNumber - a.rowNumber);

  return {
    headers,
    roleColumnIndex: roleCol,
    rows,
  };
}

export async function updateSheetRoleCells(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  updates: Array<{ rowNumber: number; colIndex: number; newRole: string }>
): Promise<void> {
  if (updates.length === 0) return;
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const escapedTab = escapeSheetTitleForA1(sheetTitle);

  const data = updates.map((u) => ({
    range: `${escapedTab}!${columnIndexToA1(u.colIndex)}${u.rowNumber}`,
    values: [[u.newRole]],
  }));

  await googleApiFetch(
    `${SHEETS_API_BASE}/${safeId}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data,
      }),
    }
  );
}

export async function appendRoleColumnHeader(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  nextColIndex: number
): Promise<void> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const escapedTab = escapeSheetTitleForA1(sheetTitle);
  const cellA1 = `${escapedTab}!${columnIndexToA1(nextColIndex)}1`;

  await googleApiFetch(
    `${SHEETS_API_BASE}/${safeId}/values/${encodeURIComponent(cellA1)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        values: [['Role / Jenis Pengisian']],
      }),
    }
  );
}
