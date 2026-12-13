import { Lock, MapPin, MessageCircle } from 'lucide-react';
import type { PublicPage, SiteConfig } from '../types/tpq';
import { formatWhatsAppUrl } from '../lib/validation';
import {
  KhatamDivider,
  RubElHizbEmblem,
  SoftWaveDivider,
} from './IslamicOrnaments';

interface PublicFooterProps {
  config: SiteConfig;
  onNavigate: (page: PublicPage) => void;
}

export function PublicFooter({ config, onNavigate }: PublicFooterProps) {
  const go = (page: PublicPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#0F3D2E] bg-islamic-lattice-dark text-[#FAF7F2]">
      <SoftWaveDivider fillColor="#0F3D2E" bgClassName="bg-[#FAF7F2]" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pb-14 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <RubElHizbEmblem className="w-5 h-5 text-[#E3C178] shrink-0" />
              <p className="font-display text-2xl font-semibold text-white">
                {config.nama_tpq}
              </p>
            </div>
            <p className="text-sm text-white/85 leading-relaxed max-w-sm">
              Naungan {config.nama_yayasan}
            </p>
            <p className="text-xs text-[#E3C178]/95 leading-relaxed max-w-md">
              Unit Pendidikan: TKQ Al Amin (401233740031) · TPQ Al Amin
              (411233740510) · TQA Al Amin (421233740048)
            </p>
            {(config.akte_notaris || config.sk_kemenkumham) && (
              <p className="text-[11px] text-white/70 leading-relaxed max-w-md">
                {config.akte_notaris ? `Akta Notaris ${config.akte_notaris}` : ''}
                {config.akte_notaris && config.sk_kemenkumham ? ' · ' : ''}
                {config.sk_kemenkumham
                  ? `SK Menkumham RI ${config.sk_kemenkumham}`
                  : ''}
              </p>
            )}
            <div className="flex items-start gap-2.5 text-sm text-white/80 pt-1">
              <MapPin className="w-4 h-4 text-[#E3C178] shrink-0 mt-0.5" />
              <span>{config.alamat}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#E3C178]">
              Menu Halaman
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => go('beranda')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('tentang')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Profil Lembaga &amp; Sejarah
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('program')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Program &amp; Jadwal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('berita')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Berita Kegiatan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('pendaftaran')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Pendaftaran &amp; Pendataan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('kontak')}
                  className="hover:text-white hover:underline cursor-pointer"
                >
                  Kontak &amp; Lokasi
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#E3C178]">
              Info Lanjut Pengurus
            </h3>
            <p className="text-xs text-white/85 leading-relaxed">
              {config.jam_pelayanan}
            </p>
            <div className="space-y-1.5 text-sm text-white">
              <p className="flex items-center justify-between gap-2 max-w-xs">
                <span className="text-white/80 text-xs">
                  {config.nama_kontak_utama || 'Bpk Misbachul Munir'}
                </span>
                <span className="font-mono tabular-nums">
                  {config.no_whatsapp}
                </span>
              </p>
              {config.no_whatsapp_kedua && (
                <p className="flex items-center justify-between gap-2 max-w-xs">
                  <span className="text-white/80 text-xs">
                    {config.nama_kontak_kedua || 'Bpk Aunur Rofiq'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {config.no_whatsapp_kedua}
                  </span>
                </p>
              )}
            </div>
            <div className="pt-1 flex flex-wrap gap-2">
              <a
                href={formatWhatsAppUrl(
                  config.no_whatsapp,
                  `Assalamu’alaikum pengurus ${config.nama_tpq}, saya ingin menanyakan informasi pembelajaran dan pendaftaran/pendataan santri.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#C59B43] text-[#0F3D2E] rounded-full hover:bg-[#D6AE58] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                Chat WA Pengurus
              </a>
            </div>
          </div>
        </div>

        <KhatamDivider dark />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/75">
          <p>
            © {new Date().getFullYear()} {config.nama_tpq} · {config.nama_yayasan}
          </p>
          <button
            type="button"
            onClick={() => go('admin')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 text-white/90 hover:bg-white/20 hover:text-[#E3C178] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
            Portal Pengurus
          </button>
        </div>
      </div>
    </footer>
  );
}
