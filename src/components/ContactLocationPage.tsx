import { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import type { SiteConfig } from '../types/tpq';
import { formatWhatsAppUrl } from '../lib/validation';
import { IslamicPageBanner, SoftReveal } from './IslamicOrnaments';

interface ContactLocationPageProps {
  config: SiteConfig;
}

export function ContactLocationPage({ config }: ContactLocationPageProps) {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const mapQuery = encodeURIComponent(config.maps_query || config.alamat);
  const embedSrc = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(config.alamat);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div>
      <IslamicPageBanner
        kicker="Kontak & Lokasi Lembaga"
        title={`Kunjungi & Hubungi ${config.nama_tpq}`}
        subtitle={`${config.kelurahan_kecamatan} · ${config.nama_yayasan}`}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Details */}
          <SoftReveal className="lg:col-span-5 space-y-5">
            <div className="card-soft rounded-3xl p-6 sm:p-7 space-y-3.5">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#9A7428]">
                <MapPin className="w-4 h-4" />
                <span>Alamat Gedung 2 Lantai LPQ</span>
              </div>
              <p className="text-sm text-[#1F2924] leading-relaxed font-medium">
                {config.alamat}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#E2DFD7]/80 text-[#1F2924] rounded-full hover:bg-[#EFF4F0] transition-colors cursor-pointer"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#14532D]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin Alamat
                    </>
                  )}
                </button>
                <a
                  href={externalMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-white border border-[#E2DFD7]/80 text-[#14532D] rounded-full hover:bg-[#EFF4F0] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Maps
                </a>
              </div>
            </div>

            <div className="bg-[#0F3D2E] bg-islamic-lattice-dark text-[#FAF7F2] rounded-3xl p-6 sm:p-7 space-y-4 shadow-[0_18px_40px_-20px_rgba(15,61,46,0.45)]">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#E3C178]">
                <MessageCircle className="w-4 h-4" />
                <span>Info Lanjut Pengurus (WhatsApp)</span>
              </div>

              <div className="space-y-3">
                <div className="bg-white/[0.08] border border-white/15 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#E3C178]">
                      {config.nama_kontak_utama || 'Bpk Misbachul Munir'}
                    </p>
                    <p className="text-lg font-mono font-semibold text-white tabular-nums">
                      {config.no_whatsapp}
                    </p>
                  </div>
                  <a
                    href={formatWhatsAppUrl(
                      config.no_whatsapp,
                      `Assalamu’alaikum ${config.nama_kontak_utama || 'Bpk Misbachul Munir'}, saya ingin bertanya mengenai informasi ${config.nama_tpq}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C59B43] text-[#0F3D2E] text-xs font-semibold rounded-full hover:bg-[#D6AE58] transition-colors shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat WA
                  </a>
                </div>

                {config.no_whatsapp_kedua && (
                  <div className="bg-white/[0.08] border border-white/15 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#E3C178]">
                        {config.nama_kontak_kedua || 'Bpk Aunur Rofiq'}
                      </p>
                      <p className="text-lg font-mono font-semibold text-white tabular-nums">
                        {config.no_whatsapp_kedua}
                      </p>
                    </div>
                    <a
                      href={formatWhatsAppUrl(
                        config.no_whatsapp_kedua,
                        `Assalamu’alaikum ${config.nama_kontak_kedua || 'Bpk Aunur Rofiq'}, saya ingin bertanya mengenai informasi ${config.nama_tpq}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C59B43] text-[#0F3D2E] text-xs font-semibold rounded-full hover:bg-[#D6AE58] transition-colors shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Chat WA
                    </a>
                  </div>
                )}
              </div>

              <p className="text-xs text-white/80 leading-relaxed">
                {config.penanggung_jawab}
              </p>
            </div>

            <div className="bg-[#EFF4F0] rounded-3xl p-6 sm:p-7 space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                <Clock className="w-4 h-4" />
                <span>Waktu Pendidikan</span>
              </div>
              <p className="text-sm font-semibold text-[#1F2924]">
                {config.jam_pelayanan}
              </p>
              <p className="text-xs text-[#5A665E]">
                Pelayanan tatap muka / sowan wali santri mengikuti jam pembelajaran sore di gedung LPQ.
              </p>
            </div>
          </SoftReveal>

          {/* Embedded Google Maps */}
          <SoftReveal delay={0.08} className="lg:col-span-7 flex flex-col">
            <div className="flex-1 min-h-[380px] lg:min-h-full card-soft rounded-3xl overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-[#E2DFD7]/70 flex items-center justify-between gap-4 bg-[#FAF7F2]">
                <span className="text-xs font-semibold text-[#0F3D2E]">
                  Peta Lokasi {config.nama_tpq} — {config.kelurahan_kecamatan}
                </span>
                <a
                  href={externalMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  Petunjuk Arah →
                </a>
              </div>
              <iframe
                title={`Peta Lokasi ${config.nama_tpq}`}
                src={embedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[360px] border-0"
              />
            </div>
          </SoftReveal>
        </div>
      </div>
    </div>
  );
}
