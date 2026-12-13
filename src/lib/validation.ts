import type {
  GuardianRelation,
  InitialAbility,
  Registration,
  RegistrationStatus,
  Student,
  StudentStatus,
} from '../types/tpq';

// Synchronized verbatim with firebase-blueprint.json and firestore.rules
export const FIELD_LIMITS = {
  nama_santri: { min: 2, max: 120 },
  nama_panggilan: { min: 0, max: 60 },
  tanggal_lahir: { min: 0, max: 20 },
  alamat: { min: 4, max: 300 },
  nama_wali: { min: 2, max: 120 },
  no_wa_wali: { min: 8, max: 25 },
  email_wali: { min: 0, max: 120 },
  program_diminati: { min: 2, max: 80 },
  preferensi_jadwal: { min: 0, max: 150 },
  catatan_admin: { min: 0, max: 500 },
  kelas_saat_ini: { min: 1, max: 80 },
} as const;

export const PHONE_REGEX = /^[0-9+\-\s]{8,25}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const STUDENT_ID_REGEX = /^TPQ-[0-9]{4}-[0-9]{3,5}$/;

export const REGISTRATION_STATUSES: RegistrationStatus[] = [
  'Baru',
  'Perlu Konfirmasi',
  'Diverifikasi',
  'Diterima',
  'Aktif',
  'Tidak Dilanjutkan',
];

export const STUDENT_STATUSES: StudentStatus[] = ['Aktif', 'Tidak Aktif'];

export const GUARDIAN_RELATIONS: GuardianRelation[] = ['Ayah', 'Ibu', 'Wali', 'Lainnya'];

export const INITIAL_ABILITIES: InitialAbility[] = [
  'Belum pernah',
  'Iqra',
  "Al-Qur'an",
  'Lainnya',
];

export interface RegistrationFormInput {
  nama_santri: string;
  nama_panggilan: string;
  tanggal_lahir: string;
  jenis_kelamin: '' | 'Laki-laki' | 'Perempuan';
  alamat: string;
  nama_wali: string;
  hubungan_wali: GuardianRelation;
  no_wa_wali: string;
  email_wali: string;
  kemampuan_awal: InitialAbility;
  program_diminati: string;
  preferensi_jadwal: string;
  persetujuan_data: boolean;
  persetujuan_foto: boolean;
}

export function validateRegistrationInput(
  input: RegistrationFormInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  const namaSantri = input.nama_santri.trim();
  if (namaSantri.length < FIELD_LIMITS.nama_santri.min) {
    errors.nama_santri = 'Nama lengkap calon santri wajib diisi (minimal 2 karakter).';
  } else if (/^\d+$/.test(namaSantri)) {
    errors.nama_santri = 'Nama calon santri tidak boleh hanya berupa angka.';
  } else if (namaSantri.length > FIELD_LIMITS.nama_santri.max) {
    errors.nama_santri = 'Nama calon santri maksimal 120 karakter.';
  }

  if (input.nama_panggilan.trim().length > FIELD_LIMITS.nama_panggilan.max) {
    errors.nama_panggilan = 'Nama panggilan maksimal 60 karakter.';
  }

  const alamat = input.alamat.trim();
  if (alamat.length < FIELD_LIMITS.alamat.min) {
    errors.alamat = 'Alamat atau domisili wajib diisi (minimal 4 karakter).';
  } else if (alamat.length > FIELD_LIMITS.alamat.max) {
    errors.alamat = 'Alamat maksimal 300 karakter.';
  }

  const namaWali = input.nama_wali.trim();
  if (namaWali.length < FIELD_LIMITS.nama_wali.min) {
    errors.nama_wali = 'Nama lengkap orang tua/wali wajib diisi.';
  } else if (/^\d+$/.test(namaWali)) {
    errors.nama_wali = 'Nama orang tua/wali tidak boleh hanya berupa angka.';
  } else if (namaWali.length > FIELD_LIMITS.nama_wali.max) {
    errors.nama_wali = 'Nama orang tua/wali maksimal 120 karakter.';
  }

  const wa = input.no_wa_wali.trim();
  if (!wa) {
    errors.no_wa_wali = 'Nomor WhatsApp orang tua/wali wajib diisi.';
  } else if (!PHONE_REGEX.test(wa)) {
    errors.no_wa_wali =
      'Masukkan nomor WhatsApp yang valid (8–25 karakter angka, misalnya 081234567890).';
  }

  const email = input.email_wali.trim();
  if (email && !EMAIL_REGEX.test(email)) {
    errors.email_wali = 'Format alamat email tidak valid.';
  } else if (email.length > FIELD_LIMITS.email_wali.max) {
    errors.email_wali = 'Email maksimal 120 karakter.';
  }

  if (!input.program_diminati.trim()) {
    errors.program_diminati = 'Pilih program pembelajaran yang diminati.';
  }

  if (!input.persetujuan_data) {
    errors.persetujuan_data =
      'Persetujuan pemrosesan data oleh orang tua/wali wajib dicentang sebelum mengirim formulir.';
  }

  return errors;
}

export function sanitizeRegistrationPayload(input: RegistrationFormInput) {
  return {
    nama_santri: input.nama_santri.trim().slice(0, FIELD_LIMITS.nama_santri.max),
    nama_panggilan: input.nama_panggilan.trim().slice(0, FIELD_LIMITS.nama_panggilan.max),
    tanggal_lahir: input.tanggal_lahir.trim().slice(0, FIELD_LIMITS.tanggal_lahir.max),
    jenis_kelamin: input.jenis_kelamin,
    alamat: input.alamat.trim().slice(0, FIELD_LIMITS.alamat.max),
    nama_wali: input.nama_wali.trim().slice(0, FIELD_LIMITS.nama_wali.max),
    hubungan_wali: input.hubungan_wali,
    no_wa_wali: input.no_wa_wali.trim().slice(0, FIELD_LIMITS.no_wa_wali.max),
    email_wali: input.email_wali.trim().slice(0, FIELD_LIMITS.email_wali.max),
    kemampuan_awal: input.kemampuan_awal,
    program_diminati: input.program_diminati.trim().slice(0, FIELD_LIMITS.program_diminati.max),
    preferensi_jadwal: input.preferensi_jadwal.trim().slice(0, FIELD_LIMITS.preferensi_jadwal.max),
    persetujuan_data: Boolean(input.persetujuan_data),
    persetujuan_foto: Boolean(input.persetujuan_foto),
  };
}

export function formatWhatsAppUrl(rawNumber: string, message?: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return 'https://wa.me/';
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  const encodedMsg = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${encodedMsg}`;
}

export function buildRegistrationWhatsAppMessage(
  reg: Pick<
    Registration,
    'nama_santri' | 'nama_wali' | 'program_diminati' | 'status' | 'id_santri_terkait'
  >,
  tpqName: string,
  statusOverride?: RegistrationStatus
): string {
  const status = statusOverride ?? reg.status;
  const wali = reg.nama_wali.trim() || 'Wali Santri';
  const santri = reg.nama_santri.trim() || 'Ananda';
  const tpq = tpqName.trim() || 'TPQ Al Amin';

  switch (status) {
    case 'Baru':
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Mohon izin menghubungi Bapak/Ibu ${wali}. Kami dari pengurus ${tpq} mengucapkan terima kasih atas kepercayaan Bapak/Ibu mendaftarkan ananda ${santri} (${reg.program_diminati}).\n\n` +
        `Data pendaftaran ananda telah kami terima dengan baik. Apabila Bapak/Ibu berkenan, kami mohon kesediaannya mengabarkan waktu luang untuk penjadwalan pertemuan awal dan pengenalan bacaan ananda. Terima kasih banyak atas perhatian Bapak/Ibu. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );

    case 'Perlu Konfirmasi':
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Mohon izin mengganggu waktu Bapak/Ibu ${wali} sejenak. Kami pengurus ${tpq} bermaksud menindaklanjuti pendaftaran ananda ${santri} karena ada beberapa hal terkait jadwal atau penempatan kelas yang ingin kami pastikan bersama Bapak/Ibu.\n\n` +
        `Sekiranya Bapak/Ibu tidak berhalangan, mohon kesediaannya membalas pesan ini atau mengabarkan waktu yang nyaman untuk berkomunikasi. Terima kasih atas kerja sama dan pengertian Bapak/Ibu. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );

    case 'Diverifikasi':
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Bapak/Ibu ${wali} yang kami hormati, kami pengurus ${tpq} mengabarkan bahwa berkas pendaftaran ananda ${santri} telah selesai kami periksa dan catat dengan baik.\n\n` +
        `Selanjutnya akan kami sampaikan informasi jadwal pertemuan awal atau kesiapan masuk kelas mengaji ananda. Terima kasih atas kesabaran serta kepercayaan Bapak/Ibu kepada kami. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );

    case 'Diterima':
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Alhamdulillah, Bapak/Ibu ${wali} yang kami hormati, dengan penuh rasa syukur kami sampaikan bahwa pendaftaran ananda ${santri} di ${tpq} telah kami terima.\n\n` +
        `Mohon izin menginformasikan agar ananda dapat mulai bersiap mengikuti kegiatan mengaji sesuai jadwal yang berlaku. Apabila ada pertanyaan atau hal yang perlu kami bantu, silakan jangan sungkan menghubungi kami. Terima kasih atas amanah Bapak/Ibu. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );

    case 'Aktif': {
      const idNote = reg.id_santri_terkait
        ? ` (Nomor Induk: ${reg.id_santri_terkait})`
        : '';
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Bapak/Ibu ${wali} yang kami hormati, semoga Bapak/Ibu beserta keluarga senantiasa dalam keadaan sehat dan penuh keberkahan. Kami pengurus ${tpq} mengucapkan terima kasih karena ananda ${santri} telah resmi bergabung bersama kami${idNote}.\n\n` +
        `Kami memohon doa serta kerja sama Bapak/Ibu dalam mendampingi semangat mengaji ananda sehari-hari. Apabila ada hal yang ingin disampaikan, kami siap melayani dengan senang hati. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );
    }

    case 'Tidak Dilanjutkan':
      return (
        `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
        `Bapak/Ibu ${wali} yang kami hormati, mohon izin menghubungi dari pengurus ${tpq} terkait pendaftaran ananda ${santri}. Kami mengucapkan terima kasih sebesar-besarnya atas niat baik dan silaturahmi Bapak/Ibu kepada lembaga kami.\n\n` +
        `Apabila di waktu mendatang Bapak/Ibu membutuhkan informasi kembali atau ingin mendaftarkan ananda di kesempatan berikutnya, pintu TPQ kami selalu terbuka dengan senang hati. Mohon maaf apabila selama pelayanan kami terdapat kekurangan. Wassalamu'alaikum warahmatullahi wabarakatuh.`
      );
  }
}

export function buildStudentWhatsAppMessage(
  student: Pick<Student, 'nama_santri' | 'nama_wali' | 'kelas_saat_ini' | 'status_santri'>,
  tpqName: string,
  statusOverride?: StudentStatus
): string {
  const status = statusOverride ?? student.status_santri;
  const wali = student.nama_wali.trim() || 'Wali Santri';
  const santri = student.nama_santri.trim() || 'Ananda';
  const kelas = student.kelas_saat_ini.trim() || 'TPQ';
  const tpq = tpqName.trim() || 'TPQ Al Amin';

  if (status === 'Aktif') {
    return (
      `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
      `Bapak/Ibu ${wali} yang kami hormati, semoga Bapak/Ibu beserta keluarga senantiasa diberi kesehatan dan keberkahan. Mohon izin menghubungi dari pengurus ${tpq} terkait kegiatan mengaji ananda ${santri} di kelas ${kelas}.\n\n` +
      `Terima kasih banyak atas dukungan dan perhatian Bapak/Ibu dalam mendampingi ananda mengaji. Apabila ada kabar atau pesan mengenai ananda yang perlu kami ketahui, silakan disampaikan kepada kami. Wassalamu'alaikum warahmatullahi wabarakatuh.`
    );
  }

  return (
    `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
    `Bapak/Ibu ${wali} yang kami hormati, semoga Bapak/Ibu dan ananda ${santri} sekeluarga senantiasa dalam lindungan Allah SWT serta dalam keadaan sehat wal'afiat.\n\n` +
    `Mohon izin menyapa dan bersilaturahmi dari pengurus ${tpq}. Kami melihat status belajar ananda saat ini tercatat tidak aktif sementara. Apabila ada kendala atau rencana ananda untuk kembali mengikuti kegiatan mengaji di kelas ${kelas}, dengan senang hati kami siap menyambut dan membantu. Terima kasih banyak atas perhatian Bapak/Ibu. Wassalamu'alaikum warahmatullahi wabarakatuh.`
  );
}

export function generateNextStudentId(existingStudents: Student[], year = new Date().getFullYear()): string {
  const prefix = `TPQ-${year}-`;
  let maxSeq = 0;
  for (const s of existingStudents) {
    if (s.id_santri.startsWith(prefix)) {
      const numPart = Number.parseInt(s.id_santri.slice(prefix.length), 10);
      if (!Number.isNaN(numPart) && numPart > maxSeq) {
        maxSeq = numPart;
      }
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}${nextSeq}`;
}

export function formatTimestamp(ts?: { toDate: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '-';
  const d = ts.toDate();
  return d.toLocaleString('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeCsvCell(value: string | boolean | undefined | null, preserveText = false): string {
  const str = String(value ?? '');
  const clean = str.replace(/"/g, '""');
  // Prevent Excel/Sheets from stripping leading 0 on phone numbers
  if (preserveText && clean.length > 0) {
    return `="${clean}"`;
  }
  return `"${clean}"`;
}

export function downloadStudentsCsv(students: Student[]) {
  const headers = [
    'id_santri',
    'tanggal_daftar',
    'nama_santri',
    'nama_panggilan',
    'tanggal_lahir',
    'jenis_kelamin',
    'alamat',
    'nama_wali',
    'hubungan_wali',
    'no_wa_wali',
    'email_wali',
    'kemampuan_awal',
    'kelas_saat_ini',
    'program',
    'status_santri',
    'tanggal_mulai',
    'persetujuan_data',
    'waktu_persetujuan',
    'persetujuan_foto',
    'catatan_admin',
  ];
  const rows = students.map((s) => [
    escapeCsvCell(s.id_santri),
    escapeCsvCell(s.tanggal_daftar),
    escapeCsvCell(s.nama_santri),
    escapeCsvCell(s.nama_panggilan),
    escapeCsvCell(s.tanggal_lahir),
    escapeCsvCell(s.jenis_kelamin),
    escapeCsvCell(s.alamat),
    escapeCsvCell(s.nama_wali),
    escapeCsvCell(s.hubungan_wali),
    escapeCsvCell(s.no_wa_wali, true),
    escapeCsvCell(s.email_wali),
    escapeCsvCell(s.kemampuan_awal),
    escapeCsvCell(s.kelas_saat_ini),
    escapeCsvCell(s.program),
    escapeCsvCell(s.status_santri),
    escapeCsvCell(s.tanggal_mulai),
    escapeCsvCell(s.persetujuan_data ? 'TRUE' : 'FALSE'),
    escapeCsvCell(s.waktu_persetujuan),
    escapeCsvCell(s.persetujuan_foto ? 'TRUE' : 'FALSE'),
    escapeCsvCell(s.catatan_admin),
  ]);
  triggerCsvDownload(
    `daftar-induk-santri-tpq-al-amin-${new Date().toISOString().slice(0, 10)}.csv`,
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
  );
}

export function downloadRegistrationsCsv(registrations: Registration[]) {
  const headers = [
    'timestamp',
    'status',
    'id_santri_terkait',
    'nama_santri',
    'nama_panggilan',
    'tanggal_lahir',
    'jenis_kelamin',
    'alamat',
    'nama_wali',
    'hubungan_wali',
    'no_wa_wali',
    'email_wali',
    'kemampuan_awal',
    'program_diminati',
    'preferensi_jadwal',
    'persetujuan_data',
    'persetujuan_foto',
    'catatan_admin',
  ];
  const rows = registrations.map((r) => [
    escapeCsvCell(formatTimestamp(r.timestamp)),
    escapeCsvCell(r.status),
    escapeCsvCell(r.id_santri_terkait),
    escapeCsvCell(r.nama_santri),
    escapeCsvCell(r.nama_panggilan),
    escapeCsvCell(r.tanggal_lahir),
    escapeCsvCell(r.jenis_kelamin),
    escapeCsvCell(r.alamat),
    escapeCsvCell(r.nama_wali),
    escapeCsvCell(r.hubungan_wali),
    escapeCsvCell(r.no_wa_wali, true),
    escapeCsvCell(r.email_wali),
    escapeCsvCell(r.kemampuan_awal),
    escapeCsvCell(r.program_diminati),
    escapeCsvCell(r.preferensi_jadwal),
    escapeCsvCell(r.persetujuan_data ? 'TRUE' : 'FALSE'),
    escapeCsvCell(r.persetujuan_foto ? 'TRUE' : 'FALSE'),
    escapeCsvCell(r.catatan_admin),
  ]);
  triggerCsvDownload(
    `pendaftaran-masuk-tpq-al-amin-${new Date().toISOString().slice(0, 10)}.csv`,
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
  );
}

function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
