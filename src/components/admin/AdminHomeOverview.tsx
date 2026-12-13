import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  Newspaper,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { SiteConfig } from '../../types/tpq';

interface AdminHomeOverviewProps {
  adminName: string;
  config: SiteConfig;
  publishedNewsCount: number;
  adminsCount: number;
  onGoToSantri: () => void;
  onGoToNews: () => void;
  onGoToWebsite: (section: 'kontak' | 'jadwal' | 'profil' | 'pengurus') => void;
}

export function AdminHomeOverview({
  adminName,
  config,
  publishedNewsCount,
  adminsCount,
  onGoToSantri,
  onGoToNews,
  onGoToWebsite,
}: AdminHomeOverviewProps) {
  const firstName = adminName.split(' ')[0] || 'Pengurus';
  const activeProgramsCount = config.programs.filter((p) => p.aktif).length;
  const units = config.units || [];
  const configuredForms = units.filter((u) => u.gform_url.trim().length > 0);
  const configuredCount = configuredForms.length;
  const firstEditForm = configuredForms.find((u) => u.gform_edit_url.trim());

  const quickActions = [
    {
      title: 'List & Role Santri (Google Sheets)',
      desc: 'Lihat daftar santri langsung dari Spreadsheet hasil Google Form TKQ, TPQ, dan TQA serta ubah Role santri dua arah dari laman admin.',
      icon: FileSpreadsheet,
      accentBg: 'bg-[#EFF4F0]',
      accentText: 'text-[#14532D]',
      cta: 'Buka List & Role Santri',
      onClick: onGoToSantri,
    },
    {
      title: 'Tambah & Kelola Admin Pengurus',
      desc: `Tambahkan akun Google pengurus lain agar ikut mengakses portal ini atau kelola izin admin (${adminsCount} akun Google aktif saat ini).`,
      icon: UserPlus,
      accentBg: 'bg-[#F7F1E3]',
      accentText: 'text-[#9A7428]',
      cta: 'Buka Tambah Admin',
      onClick: () => onGoToWebsite('pengurus'),
    },
    {
      title: 'Atur 3 Google Form (TKQ/TPQ/TQA) & WA',
      desc: 'Buat otomatis 3 Google Form pendaftaran/pendataan santri lengkap dengan pilihan Role, 3 input gambar, serta dua kontak WA pengurus.',
      icon: ClipboardCheck,
      accentBg: 'bg-[#F7F1E3]',
      accentText: 'text-[#9A7428]',
      cta: 'Kelola 3 Form & Kontak WA',
      onClick: () => onGoToWebsite('kontak'),
    },
    {
      title: 'Ubah Jadwal Mengaji & Kegiatan',
      desc: 'Perbarui jadwal mengaji Senin–Jumat 16.00–17.30 WIB, ekstrakurikuler Sabtu Rebana, dan daftar kegiatan harian/tahunan.',
      icon: CalendarClock,
      accentBg: 'bg-[#EFF4F0]',
      accentText: 'text-[#14532D]',
      cta: 'Kelola Jadwal & Kegiatan',
      onClick: () => onGoToWebsite('jadwal'),
    },
    {
      title: 'Tulis Kabar & Pengumuman',
      desc: 'Bagikan info kegiatan LPQ, khotaman, prestasi lomba, atau pengumuman libur untuk dibaca wali santri di halaman depan.',
      icon: Newspaper,
      accentBg: 'bg-[#F7F1E3]',
      accentText: 'text-[#9A7428]',
      cta: 'Kelola Kabar & Info',
      onClick: onGoToNews,
    },
    {
      title: 'Ubah Profil LPQ, Program & Pengurus',
      desc: 'Perbarui sejarah lembaga, visi misi, keunggulan Metode Yanbu’a, fasilitas gedung 2 lantai, dan daftar unit TKQ/TPQ/TQA.',
      icon: BookOpen,
      accentBg: 'bg-[#EFF4F0]',
      accentText: 'text-[#14532D]',
      cta: 'Kelola Profil LPQ',
      onClick: () => onGoToWebsite('profil'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcoming Hero Card for Admin */}
      <section className="bg-[#0F3D2E] bg-islamic-lattice-dark text-[#FAF7F2] rounded-3xl p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_18px_40px_-20px_rgba(15,61,46,0.45)]">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E3C178]">
            Beranda Pengurus · {config.nama_tpq}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug">
            Assalamu’alaikum, {firstName}
          </h2>
          <p className="text-sm text-white/85 leading-relaxed">
            Status pendaftaran &amp; pendataan online:{' '}
            <strong className="text-[#E3C178]">
              {config.pendaftaran_dibuka ? 'Dibuka' : 'Ditutup'}
            </strong>
            {' · '}
            {configuredCount > 0
              ? `${configuredCount}/3 Google Form unit (TKQ, TPQ, TQA) terpasang. Data pendaftar & Spreadsheet dikelola langsung di Google Form.`
              : 'Belum ada Google Form unit yang terpasang — buat otomatis 1 klik di menu Atur Web & Jadwal.'}
          </p>
        </div>

        <div className="shrink-0 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onGoToSantri}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C59B43] text-[#0F3D2E] text-sm font-semibold rounded-full hover:bg-[#D6AE58] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Buka List &amp; Role Santri
          </button>
          <button
            type="button"
            onClick={() => onGoToWebsite('kontak')}
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-white/10 border border-white/25 text-white text-sm font-semibold rounded-full hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#E3C178]" />
            {configuredCount > 0
              ? 'Kelola 3 Google Form'
              : 'Buat 3 Google Form'}
          </button>
          {firstEditForm?.gform_edit_url && (
            <a
              href={firstEditForm.gform_edit_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-white/10 border border-white/25 text-white text-sm font-semibold rounded-full hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4 text-[#E3C178]" />
              Editor {firstEditForm.id}
            </a>
          )}
        </div>
      </section>

      {/* Ringkasan Angka Sederhana (4 kartu termasuk Admin Pengurus) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onGoToWebsite('kontak')}
          className="card-soft card-soft-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <p className="text-xs text-[#5A665E]">3 Form Unit (TKQ/TPQ/TQA)</p>
          <p className="text-sm font-semibold text-[#14532D] mt-2 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {configuredCount} / {units.length || 3} Form Terpasang
          </p>
          <p className="text-xs text-[#5A665E] mt-1.5 truncate">
            {configuredCount > 0
              ? 'Lihat pendaftar & Spreadsheet per unit'
              : 'Klik untuk buat atau tempel link form'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGoToWebsite('pengurus')}
          className="card-soft card-soft-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <p className="text-xs text-[#5A665E]">Admin Pengurus Aktif</p>
          <p className="font-display text-3xl font-semibold text-[#14532D] tabular-nums mt-1 inline-flex items-center gap-2">
            {adminsCount}
            <ShieldCheck className="w-5 h-5 text-[#C59B43]" />
          </p>
          <p className="text-xs text-[#5A665E] mt-1">
            Klik untuk tambah atau hapus admin
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGoToWebsite('jadwal')}
          className="card-soft card-soft-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <p className="text-xs text-[#5A665E]">Program &amp; Jadwal Aktif</p>
          <p className="font-display text-3xl font-semibold text-[#14532D] tabular-nums mt-1">
            {activeProgramsCount}
          </p>
          <p className="text-xs text-[#5A665E] mt-1">
            {config.schedules.length} baris jadwal kegiatan tayang
          </p>
        </button>

        <button
          type="button"
          onClick={onGoToNews}
          className="card-soft card-soft-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <p className="text-xs text-[#5A665E]">Berita &amp; Pengumuman</p>
          <p className="font-display text-3xl font-semibold text-[#1F2924] tabular-nums mt-1">
            {publishedNewsCount}
          </p>
          <p className="text-xs text-[#5A665E] mt-1">Tampil di halaman depan</p>
        </button>
      </section>

      {/* Kartu Aksi Cepat (Termasuk Tambah Admin di Beranda) */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#0F3D2E]">
            Menu Cepat Portal Pengurus
          </h3>
          <p className="text-xs text-[#5A665E] mt-0.5">
            Pilih salah satu menu di bawah untuk menambahkan admin pengurus
            baru, mengelola 3 Google Form pendaftaran/pendataan, atau memperbarui
            profil website.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.title}
                type="button"
                onClick={act.onClick}
                className="card-soft card-soft-hover rounded-3xl p-6 sm:p-7 text-left flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${act.accentBg} ${act.accentText} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-display text-lg font-semibold text-[#1F2924] group-hover:text-[#14532D] transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-sm text-[#5A665E] leading-relaxed">
                      {act.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end text-xs font-semibold text-[#14532D] pt-2 border-t border-[#E2DFD7]/60">
                  <span className="inline-flex items-center gap-1.5">
                    {act.cta}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
