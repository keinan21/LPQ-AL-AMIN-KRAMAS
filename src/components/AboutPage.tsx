import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  FileBadge2,
  MapPin,
  Sparkles,
  UserCheck,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import type { PublicPage, SiteConfig } from '../types/tpq';
import {
  BROCHURE_GALLERY_ITEMS,
  COURTYARD_IMAGE_PATH,
  ENAM_SYARAT_ILMU,
  KUNCI_NGAJI_ARWANI,
  QURAN_DETAIL_IMAGE_PATH,
  type BrochureGalleryItem,
} from '../data/defaultSiteConfig';
import {
  IslamicPageBanner,
  KhatamDivider,
  MihrabImageFrame,
  RubElHizbEmblem,
  SoftReveal,
} from './IslamicOrnaments';

interface AboutPageProps {
  config: SiteConfig;
  onNavigate: (page: PublicPage) => void;
}

export function AboutPage({ config, onNavigate }: AboutPageProps) {
  const [activePhoto, setActivePhoto] = useState<BrochureGalleryItem | null>(
    null
  );
  const prefersReduced = useReducedMotion();

  const go = (page: PublicPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const units = config.units || [];
  const dewanPengurus = config.dewan_pengurus || [];
  const paguyubanWali = config.paguyuban_wali || [];

  return (
    <div>
      <IslamicPageBanner
        kicker={`Profil Resmi · ${config.nama_yayasan}`}
        title={`Mengenal ${config.nama_tpq}`}
        subtitle={config.tujuan_lembaga}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* 1. Identity & Legalities Grid */}
        <SoftReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="card-soft card-soft-hover rounded-3xl p-6 space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-subtle text-forest flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <p className="text-xs text-ink-muted">Naungan Yayasan</p>
            <p className="text-sm font-semibold text-ink leading-snug">
              {config.nama_yayasan}
            </p>
          </div>

          <div className="card-soft card-soft-hover rounded-3xl p-6 space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-gold-soft text-gold-deep flex items-center justify-center">
              <FileBadge2 className="w-5 h-5" />
            </div>
            <p className="text-xs text-ink-muted">Legalitas Resmi</p>
            <p className="text-xs font-semibold text-ink leading-relaxed">
              {config.akte_notaris || 'Akta Notaris Abdul Zaen S.H., M.Kn No. 04/2021'}
              {config.sk_kemenkumham
                ? ` · SK Menkumham ${config.sk_kemenkumham}`
                : ''}
            </p>
          </div>

          <div className="card-soft card-soft-hover rounded-3xl p-6 space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-subtle text-forest flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <p className="text-xs text-ink-muted">Awal Berdiri</p>
            <p className="text-sm font-semibold text-ink leading-snug">
              {config.tahun_berdiri}
            </p>
          </div>

          <div className="card-soft card-soft-hover rounded-3xl p-6 space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-gold-soft text-gold-deep flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <p className="text-xs text-ink-muted">Wilayah &amp; Gedung</p>
            <p className="text-sm font-semibold text-ink leading-snug">
              {config.kelurahan_kecamatan}
            </p>
          </div>
        </SoftReveal>

        {/* 2. 3 Official Kemenag Units */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-gold-deep">
                <RubElHizbEmblem className="w-3.5 h-3.5" />
                <span>Unit Lembaga Pendidikan Al-Qur&apos;an</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
                3 Unit Resmi Kemenag Kota Semarang
              </h2>
            </div>
            <button
              type="button"
              onClick={() => go('pendaftaran')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline cursor-pointer"
            >
              Buka Pendaftaran Unit
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {units.map((unit, idx) => (
              <SoftReveal key={unit.id} delay={idx * 0.05}>
                <div className="h-full card-soft card-soft-hover rounded-3xl p-6 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gold-deep">
                        {unit.rentang_usia}
                      </span>
                      <span className="font-mono text-forest tabular-nums">
                        NSPQ {unit.nspq}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-forest-deep">
                        {unit.nama}
                      </h3>
                      <p className="text-xs text-ink-muted">{unit.kepanjangan}</p>
                    </div>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {unit.deskripsi}
                    </p>
                  </div>
                  <p className="pt-3 border-t border-border-hair/70 text-xs font-medium text-forest">
                    Status: Terdaftar Kementerian Agama
                  </p>
                </div>
              </SoftReveal>
            ))}
          </div>
        </section>

        <KhatamDivider />

        {/* 3. Sejarah Singkat (2016 - 2023) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <SoftReveal className="lg:col-span-5 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-7">
              <MihrabImageFrame
                src={COURTYARD_IMAGE_PATH}
                alt="Kompleks pembelajaran gedung 2 lantai LPQ Al Amin Kramas"
                fallbackTitle={config.nama_tpq}
                aspectClassName="aspect-[4/5]"
                archTop
              />
            </div>
            <div className="col-span-5">
              <MihrabImageFrame
                src={QURAN_DETAIL_IMAGE_PATH}
                alt="Mushaf Al-Qur'an dan metode Yanbu'a"
                fallbackTitle="Metode Yanbu'a"
                aspectClassName="aspect-[3/4]"
                archTop={false}
              />
            </div>
          </SoftReveal>

          <SoftReveal delay={0.08} className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-gold-deep">
              <RubElHizbEmblem className="w-3.5 h-3.5" />
              <span>Sejarah Singkat Berdirinya Lembaga</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-deep text-balance">
              Dari Mushola Al Amin Hingga Gedung 2 Lantai
            </h2>
            <div className="text-sm sm:text-base text-ink-muted leading-relaxed whitespace-pre-line">
              {config.sejarah_singkat}
            </div>
            <div className="pt-2 text-sm text-ink bg-subtle/80 rounded-2xl p-4 border border-forest/15">
              <span className="font-semibold text-forest">Alamat Sekretariat: </span>
              <span>{config.alamat}</span>
            </div>
          </SoftReveal>
        </section>

        <KhatamDivider />

        {/* 4. Visi, Misi & Keunggulan */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <SoftReveal className="lg:col-span-7 flex">
            <div className="bg-forest-deep bg-islamic-lattice-dark text-canvas rounded-3xl p-7 sm:p-9 space-y-6 flex flex-col justify-between w-full shadow-[0_18px_40px_-20px_rgba(15,61,46,0.45)]">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wider uppercase text-gold-light">
                  Visi Lembaga
                </p>
                <div className="font-display text-lg sm:text-xl text-white leading-relaxed whitespace-pre-line">
                  {config.visi}
                </div>
              </div>

              <div className="pt-5 border-t border-white/15 space-y-3">
                <p className="text-xs font-semibold tracking-wider uppercase text-gold-light">
                  Misi Utama
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {config.misi.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white/[0.08] border border-white/10 rounded-2xl p-4 text-xs sm:text-sm text-white/90 leading-relaxed"
                    >
                      <span className="font-mono text-gold-light mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SoftReveal>

          <SoftReveal delay={0.08} className="lg:col-span-5 flex">
            <div className="card-soft rounded-3xl p-7 sm:p-8 space-y-6 flex flex-col justify-between w-full">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider uppercase text-gold-deep">
                  Keunggulan &amp; Fasilitas LPQ
                </p>
                <div className="space-y-2.5">
                  {(config.keunggulan || config.nilai_lembaga).map((val, idx) => (
                    <div
                      key={idx}
                      className="bg-canvas rounded-2xl px-4 py-3 text-sm font-medium text-ink flex items-center gap-3"
                    >
                      <RubElHizbEmblem className="w-4 h-4 text-gold shrink-0" />
                      <span>{val}</span>
                    </div>
                  ))}
                  {(config.fasilitas || []).map((fas, idx) => (
                    <div
                      key={`fas-${idx}`}
                      className="bg-subtle rounded-2xl px-4 py-3 text-sm font-medium text-forest-deep flex items-center gap-3"
                    >
                      <Building2 className="w-4 h-4 text-forest shrink-0" />
                      <span>{fas}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => go('program')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline cursor-pointer"
              >
                Lihat Program &amp; Jadwal Mengaji
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </SoftReveal>
        </section>

        {/* 5. 6 Syarat Utama Tercapainya Suatu Ilmu (Kitab Alala) & Kunci Ngaji KH M. Arwani Amin Kudus */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-gold-deep">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Nasehat &amp; Adab Menuntut Ilmu</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
              6 Syarat Utama Ilmu &amp; Kunci Ngaji Al-Qur&apos;an
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 card-soft rounded-3xl p-6 sm:p-7 space-y-4">
              <p className="text-xs font-semibold text-forest">
                6 Syarat Utama Tercapainya Suatu Ilmu (Kalam Imam Asy-Syafi&apos;i dalam Kitab Alala)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {ENAM_SYARAT_ILMU.map((syarat, idx) => (
                  <div
                    key={syarat.arab}
                    className="bg-canvas rounded-2xl p-4 space-y-1 border border-border-hair/70"
                  >
                    <p className="text-xs font-semibold text-forest-deep">
                      <span className="font-mono text-gold-deep mr-1.5">
                        {idx + 1}.
                      </span>
                      {syarat.judul}{' '}
                      <span className="italic font-normal text-ink-muted">
                        ({syarat.arab})
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {syarat.arti}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-gold-soft/80 border border-gold/30 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-gold-deep uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kunci Ngaji Al-Qur&apos;an</span>
                </div>
                <div className="space-y-3">
                  {KUNCI_NGAJI_ARWANI.map((k, idx) => (
                    <div
                      key={idx}
                      className="bg-white/90 rounded-2xl p-3.5 border border-gold/20 space-y-1"
                    >
                      <p className="text-sm font-semibold text-forest-deep">
                        “{k.jawa}”
                      </p>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {k.arti}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs font-semibold text-forest-deep text-right pt-2 border-t border-gold/25">
                — KH. M. Arwani Amin Kudus
              </p>
            </div>
          </div>
        </section>

        <KhatamDivider />

        {/* 6. Struktur Dewan Pengurus & Pengurus Paguyuban Wali Santri */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SoftReveal className="card-soft rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-border-hair/70">
              <UserCheck className="w-5 h-5 text-forest" />
              <div>
                <h3 className="font-display text-xl font-semibold text-forest-deep">
                  Dewan Pengurus LPQ Al Amin Kramas
                </h3>
                <p className="text-xs text-ink-muted">
                  Susunan Pembina, Penasehat, Yayasan &amp; Pengurus Harian
                </p>
              </div>
            </div>
            <dl className="divide-y divide-border-hair/60 text-sm">
              {dewanPengurus.map((m, idx) => (
                <div
                  key={idx}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                >
                  <dt className="text-xs font-semibold text-gold-deep shrink-0">
                    {m.jabatan}
                  </dt>
                  <dd className="text-sm text-ink sm:text-right">
                    {m.nama}
                  </dd>
                </div>
              ))}
            </dl>
          </SoftReveal>

          <SoftReveal delay={0.08} className="card-soft rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-border-hair/70">
              <Users className="w-5 h-5 text-forest" />
              <div>
                <h3 className="font-display text-xl font-semibold text-forest-deep">
                  Pengurus Paguyuban Wali Santri
                </h3>
                <p className="text-xs text-ink-muted">
                  Sinergi Orang Tua / Wali Santri LPQ Al Amin Kramas
                </p>
              </div>
            </div>
            <dl className="divide-y divide-border-hair/60 text-sm">
              {paguyubanWali.map((m, idx) => (
                <div
                  key={idx}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                >
                  <dt className="text-xs font-semibold text-gold-deep shrink-0">
                    {m.jabatan}
                  </dt>
                  <dd className="text-sm text-ink sm:text-right">
                    {m.nama}
                  </dd>
                </div>
              ))}
            </dl>
          </SoftReveal>
        </section>

        <KhatamDivider />

        {/* 7. Galeri Foto Dokumentasi & Struktur Lembaga dari Kalender Resmi */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-gold-deep">
              <RubElHizbEmblem className="w-3.5 h-3.5" />
              <span>Galeri Dokumentasi Resmi</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
              Foto Pimpinan, Asatidz, Khotaman &amp; Kegiatan Santri
            </h2>
            <p className="text-sm text-ink-muted">
              Klik salah satu kartu dokumentasi di bawah ini untuk memperbesar gambar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BROCHURE_GALLERY_ITEMS.map((item, idx) => (
              <SoftReveal key={item.id} delay={idx * 0.05}>
                <article
                  onClick={() => setActivePhoto(item)}
                  className="h-full card-soft card-soft-hover rounded-3xl overflow-hidden flex flex-col cursor-pointer group"
                >
                  <div className="relative aspect-[4/3] bg-forest-deep overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.title}
                      width={570}
                      height={760}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 text-white text-[11px] font-medium backdrop-blur-xs">
                      <ZoomIn className="w-3.5 h-3.5" />
                      Perbesar
                    </span>
                  </div>
                  <div className="p-5 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-semibold text-forest-deep leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs font-medium text-gold-deep">
                        {item.subtitle}
                      </p>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed pt-2">
                      {item.caption}
                    </p>
                  </div>
                </article>
              </SoftReveal>
            ))}
          </div>
        </section>
      </div>

      {/* Lightbox Modal for Brochure Gallery */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setActivePhoto(null)}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-forest-deep">
                    {activePhoto.title}
                  </h3>
                  <p className="text-xs text-gold-deep mt-0.5">
                    {activePhoto.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Tutup gambar"
                  onClick={() => setActivePhoto(null)}
                  className="p-2 rounded-2xl bg-canvas text-ink-muted hover:text-ink cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-2xl overflow-hidden bg-canvas border border-border-hair">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  width={570}
                  height={760}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-xs sm:text-sm text-ink-muted">
                {activePhoto.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
