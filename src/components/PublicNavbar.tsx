import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import type { PublicPage } from '../types/tpq';
import { RubElHizbEmblem } from './IslamicOrnaments';

interface PublicNavbarProps {
  currentPage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  brandName: string;
  registrationOpen?: boolean;
}

const NAV_ITEMS: { id: Exclude<PublicPage, 'admin'>; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Profil Lembaga' },
  { id: 'program', label: 'Program & Jadwal' },
  { id: 'berita', label: 'Berita' },
  { id: 'kontak', label: 'Kontak' },
];

export function PublicNavbar({
  currentPage,
  onNavigate,
  brandName,
  registrationOpen = true,
}: PublicNavbarProps) {
  const ctaLabel = registrationOpen ? 'Daftar / Pendataan' : 'Info Pendaftaran';
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const handleSelect = (page: PublicPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-lg border-b border-[#E2DFD7]/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('beranda')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#0F3D2E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          <RubElHizbEmblem className="w-5 h-5 text-[#C59B43] shrink-0" />
          <span>{brandName}</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A665E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#0F3D2E] font-semibold'
                    : 'hover:text-[#0F3D2E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'nav-underline'}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#C59B43]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('pendaftaran')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-full hover:bg-[#0F3D2E] shadow-sm transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {ctaLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white border border-[#E2DFD7]/80 text-[#1F2924] hover:bg-[#EFF4F0] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white/95 backdrop-blur-md border-t border-[#E2DFD7]/70 px-4 py-4 space-y-1.5 shadow-lg"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EFF4F0] text-[#0F3D2E] font-semibold'
                      : 'text-[#1F2924] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3">
              <button
                type="button"
                onClick={() => handleSelect('pendaftaran')}
                className="w-full py-3.5 px-4 bg-[#14532D] text-white text-sm font-semibold rounded-2xl hover:bg-[#0F3D2E] transition-colors cursor-pointer"
              >
                {ctaLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
