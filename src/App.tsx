import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import type { NewsItem, PublicPage, SiteConfig } from './types/tpq';
import {
  DEFAULT_NEWS_ITEMS,
  DEFAULT_SITE_CONFIG,
} from './data/defaultSiteConfig';
import {
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { applyPageMeta, pageFromLocation, pathFor } from './lib/routes';
import { PublicNavbar } from './components/PublicNavbar';
import { PublicFooter } from './components/PublicFooter';
import { PublicHomePage } from './components/PublicHomePage';
import { AboutPage } from './components/AboutPage';
import { ProgramsSchedulePage } from './components/ProgramsSchedulePage';
import { NewsPage } from './components/NewsPage';
import { RegistrationPage } from './components/RegistrationPage';
import { ContactLocationPage } from './components/ContactLocationPage';
import { AdminPortal } from './components/AdminPortal';

const VALID_PAGES: PublicPage[] = [
  'beranda',
  'tentang',
  'program',
  'berita',
  'pendaftaran',
  'kontak',
  'admin',
];

function getInitialPage(): PublicPage {
  return pageFromLocation(window.location.pathname, window.location.hash);
}

function TpqApplication() {
  const [currentPage, setCurrentPage] = useState<PublicPage>(getInitialPage);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [configInitializedInDb, setConfigInitializedInDb] = useState(false);
  const [dbNewsItems, setDbNewsItems] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    testConnection();

    const unsubConfig = onSnapshot(
      doc(db, 'site_config', 'public'),
      (snap) => {
        if (snap.exists()) {
          setConfigInitializedInDb(true);
          const data = snap.data() as Partial<SiteConfig>;
          const hasMultiUnit =
            Array.isArray(data.units) && data.units.length > 0;

          if (!hasMultiUnit) {
            // Upgrade legacy single-TPQ document view seamlessly to LPQ Al Amin Kramas
            // while preserving any existing Google Form URL inside the TPQ unit slot.
            const legacyUrl = (data.gform_url || '').trim();
            const legacyId = (data.gform_id || '').trim();
            const legacyEdit = (data.gform_edit_url || '').trim();
            const upgradedUnits = (DEFAULT_SITE_CONFIG.units || []).map((u) =>
              u.id === 'TPQ' && legacyUrl
                ? {
                    ...u,
                    gform_url: legacyUrl,
                    gform_id: legacyId,
                    gform_edit_url: legacyEdit,
                  }
                : u
            );
            setSiteConfig({
              ...DEFAULT_SITE_CONFIG,
              pendaftaran_dibuka:
                data.pendaftaran_dibuka ?? DEFAULT_SITE_CONFIG.pendaftaran_dibuka,
              gform_url: legacyUrl,
              gform_id: legacyId,
              gform_edit_url: legacyEdit,
              units: upgradedUnits,
            });
          } else {
            setSiteConfig({
              ...DEFAULT_SITE_CONFIG,
              ...data,
              misi:
                Array.isArray(data.misi) && data.misi.length > 0
                  ? data.misi
                  : DEFAULT_SITE_CONFIG.misi,
              nilai_lembaga:
                Array.isArray(data.nilai_lembaga) &&
                data.nilai_lembaga.length > 0
                  ? data.nilai_lembaga
                  : DEFAULT_SITE_CONFIG.nilai_lembaga,
              units: data.units,
              programs:
                Array.isArray(data.programs) && data.programs.length > 0
                  ? data.programs
                  : DEFAULT_SITE_CONFIG.programs,
              schedules:
                Array.isArray(data.schedules) && data.schedules.length > 0
                  ? data.schedules
                  : DEFAULT_SITE_CONFIG.schedules,
            });
          }
        } else {
          setConfigInitializedInDb(false);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, 'site_config/public');
      }
    );

    const unsubNews = onSnapshot(
      query(collection(db, 'news'), where('dipublikasikan', '==', true)),
      (snap) => {
        const items = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as NewsItem
        );
        items.sort((a, b) =>
          (b.tanggal_publikasi || '').localeCompare(a.tanggal_publikasi || '')
        );
        setDbNewsItems(items);
        setNewsLoading(false);
      },
      (err) => {
        setNewsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'news');
      }
    );

    return () => {
      unsubConfig();
      unsubNews();
    };
  }, []);

  // One-time cleanup of legacy hash links (#tentang, #berita, ...) so shared
  // URLs from the old build land on the canonical path without a visible hop.
  useEffect(() => {
    if (window.location.hash && window.location.pathname === '/') {
      const legacy = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (VALID_PAGES.includes(legacy as PublicPage)) {
        window.history.replaceState(
          null,
          '',
          pathFor(legacy as PublicPage) + window.location.search
        );
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(getInitialPage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep <title>, description, canonical and social tags on the active route.
  useEffect(() => {
    applyPageMeta(currentPage);
  }, [currentPage]);

  const handleNavigate = (page: PublicPage) => {
    setCurrentPage(page);
    const nextPath = pathFor(page);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath + window.location.search);
    }
  };

  // Before the first admin visit seeds Firestore, show default example news;
  // once site_config/public exists, Firestore /news is the live source of truth.
  const effectiveNewsItems =
    !configInitializedInDb && dbNewsItems.length === 0
      ? DEFAULT_NEWS_ITEMS
      : dbNewsItems;

  if (currentPage === 'admin') {
    return <AdminPortal config={siteConfig} onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F2924]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <PublicNavbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        brandName={siteConfig.nama_tpq}
        registrationOpen={siteConfig.pendaftaran_dibuka}
      />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {currentPage === 'beranda' && (
          <PublicHomePage
            config={siteConfig}
            newsItems={effectiveNewsItems}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'tentang' && (
          <AboutPage config={siteConfig} onNavigate={handleNavigate} />
        )}
        {currentPage === 'program' && (
          <ProgramsSchedulePage
            config={siteConfig}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'berita' && (
          <NewsPage
            config={siteConfig}
            newsItems={effectiveNewsItems}
            loading={newsLoading && dbNewsItems.length === 0}
          />
        )}
        {currentPage === 'pendaftaran' && (
          <RegistrationPage config={siteConfig} />
        )}
        {currentPage === 'kontak' && (
          <ContactLocationPage config={siteConfig} />
        )}
      </main>

      <PublicFooter config={siteConfig} onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TpqApplication />
    </ErrorBoundary>
  );
}
