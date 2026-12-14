import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Feather,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import type { NewsItem, PublicPage, SiteConfig } from '../types/tpq';
import {
  BROCHURE_GALLERY_ITEMS,
  HERO_IMAGE_PATH,
  IQRA_STUDY_IMAGE_PATH,
  LANTERN_ARCH_IMAGE_PATH,
  MIHRAB_SANCTUARY_IMAGE_PATH,
} from '../data/defaultSiteConfig';
import { formatWhatsAppUrl } from '../lib/validation';
import { formatTanggal } from '../lib/formatTanggal';
import { scrollToTop } from '../lib/scrollToTop';
import {
  KhatamDivider,
  MihrabImageFrame,
  RubElHizbEmblem,
  SoftReveal,
  SoftWaveDivider,
} from './IslamicOrnaments';

interface PublicHomePageProps {
  config: SiteConfig;
  newsItems: NewsItem[];
  onNavigate: (page: PublicPage) => void;
}

const PROGRAM_ICONS = [BookOpen, BookMarked, HeartHandshake, Feather, Sprout, Award];
const VALUE_ICONS = [BookOpenCheck, GraduationCap, Award, ShieldCheck];

export function PublicHomePage({
  config,
  newsItems,
  onNavigate,
}: PublicHomePageProps) {
  const go = (page: PublicPage) => {
    onNavigate(page);
    scrollToTop();
  };

  const activePrograms = config.programs.filter((p) => p.aktif);
  const units = config.units || [];
  const configuredFormCount = units.filter((u) => u.gform_url.trim().length > 0).length;
  const latestNews = newsItems.filter((n) => n.dipublikasikan).slice(0, 3);
  const [leadNews, ...secondaryNews] = latestNews;

  return (
    <div>
      {/* 1. Hero Sanctuary — LPQ Al Amin Kramas */}
      <section className="relative bg-[#FAF7F2] bg-islamic-lattice-light overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 w-[440px] h-[440px] rounded-full bg-[#EFF4F0] blur-3xl opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -left-24 w-[360px] h-[360px] rounded-full bg-[#F7F1E3] blur-3xl opacity-75"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <SoftReveal immediate className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6420]">
                <RubElHizbEmblem className="w-3.5 h-3.5 shrink-0" />
                <span>{config.nama_yayasan}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#0F3D2E] leading-[1.13] text-balance">
                {config.sambutan_judul}
              </h1>

              <p className="text-base sm:text-lg text-[#5A665E] leading-relaxed max-w-xl">
                {config.sambutan_subjudul}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => go('pendaftaran')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#14532D] text-white text-sm font-semibold rounded-full hover:bg-[#0F3D2E] shadow-[0_10px_24px_-10px_rgba(20,83,45,0.6)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {config.pendaftaran_dibuka
                    ? 'Daftar Baru / Pendataan Santri'
                    : 'Info Pendaftaran'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => go('program')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white/95 border border-[#E2DFD7]/80 text-[#0F3D2E] text-sm font-semibold rounded-full hover:bg-[#EFF4F0] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4 text-[#C59B43]" />
                  Program &amp; Jadwal
                </button>
              </div>

              {/* Metrics Strip */}
              <div className="pt-6 border-t border-[#E2DFD7]/70 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                    {units.length || 3} Unit
                  </p>
                  <p className="text-xs text-[#5A665E] mt-0.5">TKQ · TPQ · TQA</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                    Yanbu&apos;a
                  </p>
                  <p className="text-xs text-[#5A665E] mt-0.5">Asatidz Bersertifikat</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#8A6420]">
                    {config.pendaftaran_dibuka ? 'Dibuka' : 'Tutup'}
                  </p>
                  <p className="text-xs text-[#5A665E] mt-0.5">Baru &amp; Santri Lama</p>
                </div>
              </div>
            </SoftReveal>

            {/* Right: Arched Mihrab Photo Pair */}
            <SoftReveal immediate delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7">
                  <MihrabImageFrame
                    src={MIHRAB_SANCTUARY_IMAGE_PATH}
                    alt="Suasana belajar mengaji di LPQ Al Amin Kramas Tembalang Semarang"
                    fallbackTitle={config.nama_tpq}
                    fallbackSubtitle={config.kelurahan_kecamatan}
                    aspectClassName="aspect-[3/4]"
                    archTop
                  />
                </div>
                <div className="col-span-5 space-y-4 pb-2">
                  <MihrabImageFrame
                    src={HERO_IMAGE_PATH}
                    alt="Mushaf Al-Qur'an dan metode Yanbu'a LPQ Al Amin Kramas"
                    fallbackTitle="Metode Yanbu'a"
                    aspectClassName="aspect-[4/3]"
                    archTop={false}
                  />
                  <div className="card-soft rounded-3xl p-4 sm:p-5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                      <Compass className="w-4 h-4 text-[#C59B43] shrink-0" />
                      <span className="truncate">{config.kelurahan_kecamatan}</span>
                    </div>
                    <p className="text-xs text-[#5A665E] leading-relaxed">
                      Gedung baru 2 lantai dengan halaman luas sejak berdiri 2016.
                    </p>
                  </div>
                </div>
              </div>
            </SoftReveal>
          </div>

          {/* 2. Quick Info Strip */}
          <SoftReveal delay={0.18}>
            <div className="mt-12 card-soft rounded-3xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => go('kontak')}
                className="flex items-center gap-3.5 text-left p-2 rounded-2xl hover:bg-[#FAF7F2] transition-colors group cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#EFF4F0] text-[#14532D] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#5A665E]">Lokasi Lembaga</p>
                  <p className="text-sm font-semibold text-[#1F2924] group-hover:text-[#14532D] truncate">
                    {config.alamat}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => go('program')}
                className="flex items-center gap-3.5 text-left p-2 rounded-2xl hover:bg-[#FAF7F2] transition-colors group cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#F7F1E3] text-[#8A6420] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#5A665E]">Waktu Pendidikan</p>
                  <p className="text-sm font-semibold text-[#1F2924] group-hover:text-[#14532D] truncate">
                    {config.jam_pelayanan}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => go('pendaftaran')}
                className="flex items-center gap-3.5 text-left p-2 rounded-2xl hover:bg-[#FAF7F2] transition-colors group cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#EFF4F0] text-[#14532D] flex items-center justify-center shrink-0">
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#5A665E]">3 Formulir Unit</p>
                  <p className="text-sm font-semibold text-[#14532D]">
                    {config.pendaftaran_dibuka
                      ? configuredFormCount > 0
                        ? `TKQ · TPQ · TQA (${configuredFormCount}/3 Aktif)`
                        : 'TKQ · TPQ · TQA Dibuka'
                      : 'Ditutup Sementara'}
                  </p>
                </div>
              </button>

              <a
                href={formatWhatsAppUrl(
                  config.no_whatsapp,
                  `Assalamu’alaikum pengurus ${config.nama_tpq}, saya ingin menanyakan info pendaftaran/pendataan santri.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 text-left p-2 rounded-2xl hover:bg-[#FAF7F2] transition-colors group"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#F7F1E3] text-[#8A6420] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#5A665E]">
                    {config.nama_kontak_utama || 'Bpk Misbachul Munir'}
                  </p>
                  <p className="text-sm font-mono font-semibold text-[#1F2924] group-hover:text-[#14532D] tabular-nums">
                    {config.no_whatsapp}
                  </p>
                </div>
              </a>
            </div>
          </SoftReveal>
        </div>

        <SoftWaveDivider fillColor="#0F3D2E" bgClassName="bg-transparent" />
      </section>

      {/* 3. Deep Emerald Contrast Band: 3 Unit Pendidikan Kemenag & 6 Program Unggulan */}
      <section className="bg-[#0F3D2E] bg-islamic-lattice-dark text-[#FAF7F2] py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          {/* 3 Official Units */}
          <div className="space-y-7">
            <SoftReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#E3C178]">
                  <RubElHizbEmblem className="w-3.5 h-3.5" />
                  <span>Terdaftar Resmi Kementerian Agama Kota Semarang</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                  3 Jenjang Pendidikan LPQ Al Amin
                </h2>
              </div>

              <button
                type="button"
                onClick={() => go('pendaftaran')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C59B43] text-[#0F3D2E] text-xs font-semibold rounded-full hover:bg-[#D6AE58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pilih Formulir Unit
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SoftReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {units.map((unit, idx) => (
                <SoftReveal key={unit.id} delay={idx * 0.06}>
                  <article className="relative h-full bg-white/[0.08] border border-white/15 rounded-3xl p-6 sm:p-7 hover:bg-white/[0.13] hover:-translate-y-1 focus-within:-translate-y-1 transition-[transform,background-color,border-color] duration-200 flex flex-col justify-between space-y-4">
                    <button
                      type="button"
                      onClick={() => go('pendaftaran')}
                      aria-label={unit.nama}
                      className="absolute inset-0 z-10 rounded-3xl cursor-pointer focus-visible:outline-offset-[-6px]"
                    />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#E3C178]">
                        <span className="font-semibold tracking-wider uppercase">
                          {unit.rentang_usia}
                        </span>
                        <span className="font-mono tabular-nums">
                          NSPQ {unit.nspq}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-white">
                          {unit.nama}
                        </h3>
                        <p className="text-xs text-white/75 mt-0.5">
                          {unit.kepanjangan}
                        </p>
                      </div>
                      <p className="text-sm text-white/85 leading-relaxed">
                        {unit.deskripsi}
                      </p>
                    </div>
                    <div className="pt-3.5 border-t border-white/10 flex items-center justify-between text-xs text-[#E3C178]">
                      <span>Daftar Baru / Pendataan Lama</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </article>
                </SoftReveal>
              ))}
            </div>
          </div>

          {/* 6 Program Unggulan */}
          <div className="space-y-7 pt-4 border-t border-white/15">
            <SoftReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#E3C178]">
                  Program Unggulan Lembaga
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  Kurikulum Terpadu &amp; Pembiasaan Ibadah
                </h3>
              </div>

              <button
                type="button"
                onClick={() => go('program')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white text-xs font-semibold rounded-full hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lihat Jadwal &amp; Kegiatan
                <ArrowRight className="w-3.5 h-3.5 text-[#E3C178]" />
              </button>
            </SoftReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {activePrograms.map((program, idx) => {
                const Icon = PROGRAM_ICONS[idx % PROGRAM_ICONS.length];
                return (
                  <SoftReveal key={program.id} delay={idx * 0.04}>
                    <article className="relative h-full bg-white/[0.06] border border-white/12 rounded-3xl p-6 hover:bg-white/[0.11] transition-[background-color,border-color] focus-within:bg-white/[0.11] flex flex-col justify-between space-y-4">
                      <button
                        type="button"
                        onClick={() => go('program')}
                        aria-label={program.nama}
                        className="absolute inset-0 z-10 rounded-3xl cursor-pointer focus-visible:outline-offset-[-6px]"
                      />
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#C59B43]/20 text-[#E3C178] flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-mono text-xs text-[#E3C178] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h4 className="font-display text-lg font-semibold text-white">
                          {program.nama}
                        </h4>
                        <p className="text-sm text-white/80 leading-relaxed line-clamp-2">
                          {program.deskripsi}
                        </p>
                      </div>
                      {program.catatan && (
                        <p className="pt-3 border-t border-white/10 text-xs text-[#E3C178]/95 truncate">
                          {program.catatan}
                        </p>
                      )}
                    </article>
                  </SoftReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <SoftWaveDivider fillColor="#FAF7F2" bgClassName="bg-[#0F3D2E]" />

      {/* 4. Keunggulan & Fasilitas LPQ Al Amin */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <SoftReveal className="lg:col-span-5">
            <MihrabImageFrame
              src={LANTERN_ARCH_IMAGE_PATH}
              alt="Gedung 2 lantai dan halaman belajar LPQ Al Amin Kramas"
              fallbackTitle={config.nama_tpq}
              aspectClassName="aspect-[4/3]"
              archTop
              caption={`${config.nama_tpq} · ${config.kelurahan_kecamatan}`}
            />
          </SoftReveal>

          <SoftReveal delay={0.08} className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6420]">
                <RubElHizbEmblem className="w-3.5 h-3.5" />
                <span>Keunggulan &amp; Fasilitas Lembaga</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F3D2E] text-balance">
                Dibimbing Asatidz Pesantren &amp; Metode Yanbu&apos;a
              </h2>
              <p className="text-base text-[#5A665E] leading-relaxed max-w-xl">
                {config.tujuan_lembaga}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(config.keunggulan || config.nilai_lembaga)
                .slice(0, 4)
                .map((item, idx) => {
                  const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                  return (
                    <div
                      key={idx}
                      className="card-soft card-soft-hover rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-[#EFF4F0] text-[#14532D] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="text-sm font-medium text-[#1F2924] leading-snug pt-0.5">
                        {item}
                      </p>
                    </div>
                  );
                })}
            </div>

            {(config.fasilitas || []).length > 0 && (
              <div className="bg-[#EFF4F0]/80 border border-[#14532D]/15 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#0F3D2E]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Building2 className="w-4 h-4 text-[#C59B43]" />
                  Fasilitas:
                </span>
                {(config.fasilitas || []).map((fas, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-[#1F2924]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" />
                    {fas}
                  </span>
                ))}
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={() => go('tentang')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                Baca Sejarah, Dewan Pengurus &amp; Galeri Lembaga
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </SoftReveal>
        </div>
      </section>

      {/* 5. Galeri Struktur & Dokumentasi Brosur */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 space-y-6">
        <SoftReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6420]">
              <RubElHizbEmblem className="w-3.5 h-3.5" />
              <span>Dokumentasi Lembaga</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F3D2E]">
              Kebersamaan Pimpinan, Asatidz, Santri &amp; Wali Santri
            </h2>
          </div>

          <button
            type="button"
            onClick={() => go('tentang')}
            className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] rounded"
          >
            Lihat Galeri Lengkap
            <ArrowRight className="w-4 h-4" />
          </button>
        </SoftReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BROCHURE_GALLERY_ITEMS.slice(0, 3).map((item, idx) => (
            <SoftReveal key={item.id} delay={idx * 0.06}>
              <article className="relative h-full card-soft card-soft-hover rounded-3xl overflow-hidden flex flex-col group">
                <button
                  type="button"
                  onClick={() => go('tentang')}
                  aria-label={item.title}
                  className="absolute inset-0 z-10 rounded-3xl cursor-pointer focus-visible:outline-offset-[-6px]"
                />
                <div className="aspect-[4/3] bg-[#0F3D2E] overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.title}
                    width={1200}
                    height={896}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 space-y-1.5 flex-1">
                  <h3 className="font-display text-base font-semibold text-[#0F3D2E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5A665E] line-clamp-2 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </article>
            </SoftReveal>
          ))}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <KhatamDivider />
      </div>

      {/* 6. Kabar Kegiatan Terbaru */}
      {latestNews.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <SoftReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6420]">
                <RubElHizbEmblem className="w-3.5 h-3.5" />
                <span>Kabar &amp; Pengumuman</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F3D2E]">
                Info Terbaru {config.nama_tpq}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => go('berita')}
              className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] rounded"
            >
              Semua Berita
              <Newspaper className="w-4 h-4" />
            </button>
          </SoftReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {leadNews && (
              <SoftReveal className="lg:col-span-7 flex">
                <article className="relative card-soft card-soft-hover rounded-3xl overflow-hidden flex flex-col w-full group">
                  <button
                    type="button"
                    onClick={() => go('berita')}
                    aria-label={leadNews.judul}
                    className="absolute inset-0 z-10 rounded-3xl cursor-pointer focus-visible:outline-offset-[-6px]"
                  />
                  <div className="aspect-[16/9] bg-[#EFF4F0] overflow-hidden">
                    <img
                      src={IQRA_STUDY_IMAGE_PATH}
                      alt=""
                      width={1376}
                      height={768}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-7 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-[#5A665E]">
                        <span className="font-semibold text-[#14532D]">
                          {leadNews.kategori}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTanggal(leadNews.tanggal_publikasi)}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#1F2924] leading-snug">
                        {leadNews.judul}
                      </h3>
                      <p className="text-sm text-[#5A665E] line-clamp-2 leading-relaxed">
                        {leadNews.ringkasan}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] pt-2">
                      Baca Selengkapnya
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              </SoftReveal>
            )}

            <div className="lg:col-span-5 flex flex-col gap-5">
              {secondaryNews.map((item, idx) => (
                <SoftReveal key={item.id} delay={0.08 * (idx + 1)} className="flex-1 flex">
                  <article className="relative card-soft card-soft-hover rounded-3xl p-6 sm:p-7 flex flex-col justify-between w-full">
                    <button
                      type="button"
                      onClick={() => go('berita')}
                      aria-label={item.judul}
                      className="absolute inset-0 z-10 rounded-3xl cursor-pointer focus-visible:outline-offset-[-6px]"
                    />
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#5A665E]">
                        <span className="font-semibold text-[#14532D]">
                          {item.kategori}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTanggal(item.tanggal_publikasi)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#1F2924] leading-snug">
                        {item.judul}
                      </h3>
                      <p className="text-sm text-[#5A665E] line-clamp-2 leading-relaxed">
                        {item.ringkasan}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] pt-4">
                      Buka Berita
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </article>
                </SoftReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Registration & Santri Lama Data Collection Invitation */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <SoftReveal>
          <div className="bg-[#EFF4F0] bg-islamic-lattice-light border border-[#C59B43]/35 rounded-3xl p-7 sm:p-11 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_14px_34px_-18px_rgba(15,61,46,0.12)]">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14532D]">
                <ShieldCheck className="w-4 h-4 text-[#C59B43]" />
                <span>
                  {config.pendaftaran_dibuka
                    ? 'Pendaftaran Santri Baru & Pendataan Santri Lama (TKQ · TPQ · TQA)'
                    : 'Informasi Pendaftaran LPQ Al Amin'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F3D2E] text-balance">
                {config.pendaftaran_dibuka
                  ? 'Isi Formulir Resmi Sesuai Jenjang Usia Santri'
                  : 'Pendaftaran Santri Baru Sedang Ditutup Sementara'}
              </h2>
              <p className="text-sm text-[#5A665E] leading-relaxed">
                {config.pendaftaran_dibuka
                  ? 'Tersedia Google Form khusus TKQ (4–6 th), TPQ (6–12 th), dan TQA (12–17 th) yang dapat diisi untuk pendaftar santri baru maupun pendataan ulang santri lama.'
                  : 'Silakan hubungi pengurus melalui WhatsApp resmi untuk menanyakan jadwal pendaftaran gelombang berikutnya.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => go('pendaftaran')}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#14532D] text-white text-sm font-semibold rounded-full hover:bg-[#0F3D2E] shadow-sm transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {config.pendaftaran_dibuka
                  ? 'Pilih Formulir Unit (TKQ/TPQ/TQA)'
                  : 'Lihat Info Pendaftaran'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </SoftReveal>
      </section>
    </div>
  );
}
