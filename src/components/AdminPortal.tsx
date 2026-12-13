import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  FileSpreadsheet,
  Home,
  Lock,
  LogOut,
  Newspaper,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AdminUser,
  AuditLog,
  NewsItem,
  PublicPage,
  SiteConfig,
} from '../types/tpq';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  clearWorkspaceAccessToken,
  db,
  getGoogleSignInErrorInfo,
  getWorkspaceAccessToken,
  handleFirestoreError,
  OperationType,
  signInAdminBasic,
  signInWithGoogleWorkspace,
  signOutAdmin,
} from '../lib/firebase';
import { DEFAULT_NEWS_ITEMS, DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { RubElHizbEmblem } from './IslamicOrnaments';
import { AdminHomeOverview } from './admin/AdminHomeOverview';
import { NewsTab } from './admin/NewsTab';
import { SantriSheetTab } from './admin/SantriSheetTab';
import { SiteContentTab, type WebsiteSection } from './admin/SiteContentTab';

interface AdminPortalProps {
  config: SiteConfig;
  onNavigate: (page: PublicPage) => void;
}

type AdminMenu = 'home' | 'santri' | 'news' | 'website';

export function AdminPortal({ config, onNavigate }: AdminPortalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checkingAuthz, setCheckingAuthz] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeMenu, setActiveMenu] = useState<AdminMenu>('home');
  const [websiteSection, setWebsiteSection] =
    useState<WebsiteSection>('kontak');

  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [workspaceAccessToken, setWorkspaceAccessToken] = useState<string | null>(
    () => getWorkspaceAccessToken()
  );
  const [connectingWorkspace, setConnectingWorkspace] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setIsAuthorized(false);
        setCheckingAuthz(false);
        setWorkspaceAccessToken(null);
        return;
      }

      setCheckingAuthz(true);
      setAuthError('');

      try {
        const email = (currentUser.email || '').toLowerCase();
        if (currentUser.emailVerified && email === BOOTSTRAPPED_ADMIN_EMAIL) {
          setIsAuthorized(true);
          setCheckingAuthz(false);
          return;
        }

        if (!currentUser.emailVerified) {
          setIsAuthorized(false);
          setCheckingAuthz(false);
          return;
        }

        const [byUid, byEmail] = await Promise.all([
          getDoc(doc(db, 'admins', currentUser.uid)),
          email ? getDoc(doc(db, 'admins', email)) : Promise.resolve(null),
        ]);

        setIsAuthorized(Boolean(byUid.exists() || byEmail?.exists()));
      } catch (err) {
        console.error('Admin verification failed:', err);
        setIsAuthorized(false);
      } finally {
        setCheckingAuthz(false);
      }
    });

    return () => unsub();
  }, []);

  // Auto-seed initial site_config and example news on first admin entry
  useEffect(() => {
    if (!authReady || !user || !isAuthorized) return;

    const bootstrapInitialContent = async () => {
      try {
        const configSnap = await getDoc(doc(db, 'site_config', 'public'));
        if (!configSnap.exists()) {
          const newsSnap = await getDocs(collection(db, 'news'));
          const batch = writeBatch(db);
          batch.set(doc(db, 'site_config', 'public'), {
            ...DEFAULT_SITE_CONFIG,
            updated_at: serverTimestamp(),
            updated_by: user.email || user.uid,
          });
          if (newsSnap.empty) {
            for (const item of DEFAULT_NEWS_ITEMS) {
              batch.set(doc(db, 'news', item.id), {
                judul: item.judul,
                ringkasan: item.ringkasan,
                isi: item.isi,
                kategori: item.kategori,
                tanggal_publikasi: item.tanggal_publikasi,
                dipublikasikan: item.dipublikasikan,
                penulis: item.penulis,
                created_at: serverTimestamp(),
                updated_at: serverTimestamp(),
              });
            }
          }
          await batch.commit();
        }
      } catch (err) {
        console.error('Bootstrap initial content failed:', err);
      }
    };

    bootstrapInitialContent();
  }, [authReady, user, isAuthorized]);

  useEffect(() => {
    if (!authReady || !user || !isAuthorized) {
      setNewsItems([]);
      setLogs([]);
      setAdmins([]);
      return;
    }

    setDataLoading(true);

    const unsubNews = onSnapshot(
      query(collection(db, 'news'), orderBy('tanggal_publikasi', 'desc')),
      (snap) => {
        setNewsItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as NewsItem));
        setDataLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'news')
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'audit_logs'), orderBy('tanggal', 'desc')),
      (snap) => {
        setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AuditLog));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'audit_logs')
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdmins(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminUser));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubNews();
      unsubLogs();
      unsubAdmins();
    };
  }, [authReady, user, isAuthorized]);

  const handleGoogleSignIn = async (withFormsScope = true) => {
    if (signingIn) return;
    setAuthError('');
    setSigningIn(true);
    try {
      if (withFormsScope) {
        const res = await signInWithGoogleWorkspace();
        setWorkspaceAccessToken(res.accessToken);
      } else {
        await signInAdminBasic();
        setWorkspaceAccessToken(null);
      }
    } catch (err) {
      const info = getGoogleSignInErrorInfo(err);
      if (!info.isExpectedCancellation) {
        console.warn('Google Sign-In failed:', err);
      }
      setAuthError(info.message);
    } finally {
      setSigningIn(false);
    }
  };

  const handleConnectWorkspaceSession = async (): Promise<string | null> => {
    if (connectingWorkspace) return workspaceAccessToken;
    setConnectingWorkspace(true);
    try {
      const res = await signInWithGoogleWorkspace();
      setWorkspaceAccessToken(res.accessToken);
      return res.accessToken;
    } catch (err) {
      const info = getGoogleSignInErrorInfo(err);
      if (!info.isExpectedCancellation) {
        console.warn('Google Forms reconnect failed:', err);
      }
      setAuthError(info.message);
      return null;
    } finally {
      setConnectingWorkspace(false);
    }
  };

  const handleSignOut = async () => {
    setWorkspaceAccessToken(null);
    await signOutAdmin();
  };

  if (!authReady || checkingAuthz) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="card-soft rounded-3xl p-8 max-w-sm w-full text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#14532D] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#5A665E]">Memeriksa akses pengurus...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] bg-islamic-lattice-light flex items-center justify-center p-6">
        <div className="card-soft rounded-3xl p-8 sm:p-10 max-w-md w-full space-y-6">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A665E] hover:text-[#14532D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Website Publik
            </button>
            <div className="pt-2 flex items-center gap-2 text-[#9A7428]">
              <Lock className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Khusus Pengurus LPQ
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F3D2E]">
              Portal Pengurus {config.nama_tpq}
            </h1>
            <p className="text-sm text-[#5A665E] leading-relaxed">
              Masuk menggunakan akun Google pengurus untuk mengatur profil
              lembaga (TKQ, TPQ, TQA), jadwal mengaji, kabar &amp; pengumuman,
              3 Google Form pendaftaran/pendataan, serta akses admin pengurus.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => handleGoogleSignIn(true)}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 bg-white border border-[#747775] text-[#1F1F1F] text-sm font-medium rounded-full hover:bg-[#F8FAFD] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
            >
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span>
                {signingIn
                  ? 'Menunggu jendela login Google...'
                  : 'Masuk dengan Google'}
              </span>
            </button>

            <button
              type="button"
              disabled={signingIn}
              onClick={() => handleGoogleSignIn(false)}
              className="w-full text-center text-xs text-[#5A665E] hover:text-[#14532D] py-1 cursor-pointer"
            >
              Atau masuk portal tanpa izin Google Form &amp; Sheets
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="card-soft rounded-3xl p-8 max-w-md w-full space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-[#C59B43] mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#0F3D2E]">
            Akun Belum Terdaftar Sebagai Pengurus
          </h1>
          <p className="text-sm text-[#5A665E] leading-relaxed">
            Anda masuk sebagai{' '}
            <span className="font-semibold text-[#1F2924]">{user.email}</span>,
            namun email ini belum mendapat izin portal pengurus. Minta
            penanggung jawab lembaga menambahkan email Anda di menu{' '}
            <strong>Atur Web & Jadwal</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 text-xs font-semibold bg-white border border-[#E2DFD7] text-[#1F2924] rounded-full hover:bg-[#FAF7F2] cursor-pointer"
            >
              Ganti Akun Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="px-5 py-2.5 text-xs font-semibold bg-[#14532D] text-white rounded-full hover:bg-[#0F3D2E] cursor-pointer"
            >
              Ke Website Publik
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedNewsCount = newsItems.filter((n) => n.dipublikasikan).length;

  const navItems: {
    id: AdminMenu;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'santri', label: 'Data & Role Santri', icon: FileSpreadsheet },
    { id: 'news', label: 'Kabar & Info', icon: Newspaper },
    { id: 'website', label: 'Atur Web & Jadwal', icon: SlidersHorizontal },
  ];

  const activeTabLabel =
    navItems.find((item) => item.id === activeMenu)?.label || 'Beranda';

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col lg:flex-row">
      {/* Friendly Sidebar */}
      <aside className="lg:w-68 bg-white border-b lg:border-b-0 lg:border-r border-[#E2DFD7]/80 flex flex-col justify-between shrink-0">
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2DFD7]/70">
            <div className="flex items-center gap-2.5">
              <RubElHizbEmblem className="w-5 h-5 text-[#C59B43] shrink-0" />
              <div>
                <p className="font-display text-lg font-semibold text-[#0F3D2E] leading-tight">
                  {config.nama_tpq}
                </p>
                <p className="text-xs text-[#5A665E]">Portal Pengurus</p>
              </div>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMenu(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white shadow-xs'
                      : 'text-[#5A665E] hover:bg-[#EFF4F0] hover:text-[#1F2924]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-[#E2DFD7]/70 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[#1F2924] truncate">
              {user.displayName || 'Pengurus LPQ'}
            </p>
            <p className="text-xs text-[#5A665E] truncate">{user.email}</p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-[#FAF7F2] border border-[#E2DFD7]/80 text-[#1F2924] rounded-2xl hover:bg-[#EFF4F0] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lihat Website Publik
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-2xl cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white/90 backdrop-blur-md border-b border-[#E2DFD7]/80 px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-[#5A665E] truncate">
            <span>Portal Pengurus</span>
            <span aria-hidden="true" className="mx-1">
              /
            </span>
            <span className="font-semibold text-[#0F3D2E]">{activeTabLabel}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 lg:hidden">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="px-3.5 py-1.5 text-xs font-medium border border-[#E2DFD7] rounded-full cursor-pointer"
            >
              Lihat Web
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-full cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {activeMenu === 'home' && (
            <AdminHomeOverview
              adminName={user.displayName || user.email || 'Pengurus'}
              config={config}
              publishedNewsCount={publishedNewsCount}
              adminsCount={admins.length + 1}
              onGoToSantri={() => setActiveMenu('santri')}
              onGoToNews={() => setActiveMenu('news')}
              onGoToWebsite={(sec) => {
                setWebsiteSection(sec);
                setActiveMenu('website');
              }}
            />
          )}

          {activeMenu === 'santri' && (
            <SantriSheetTab
              config={config}
              accessToken={workspaceAccessToken}
              connectingWorkspace={connectingWorkspace}
              onConnectWorkspace={handleConnectWorkspaceSession}
              onClearWorkspaceToken={() => {
                clearWorkspaceAccessToken();
                setWorkspaceAccessToken(null);
              }}
              onGoToFormsSetup={() => {
                setWebsiteSection('kontak');
                setActiveMenu('website');
              }}
              adminUser={{
                uid: user.uid,
                email: user.email || '',
                name: user.displayName || user.email || 'Pengurus',
              }}
            />
          )}

          {activeMenu === 'news' && (
            <NewsTab
              newsItems={newsItems}
              adminUser={{
                uid: user.uid,
                name: user.displayName || user.email || 'Pengurus',
              }}
              loading={dataLoading}
            />
          )}

          {activeMenu === 'website' && (
            <SiteContentTab
              config={config}
              admins={admins}
              logs={logs}
              logsLoading={dataLoading}
              initialSection={websiteSection}
              accessToken={workspaceAccessToken}
              connectingWorkspace={connectingWorkspace}
              onConnectWorkspace={handleConnectWorkspaceSession}
              onClearWorkspaceToken={() => {
                clearWorkspaceAccessToken();
                setWorkspaceAccessToken(null);
              }}
              adminUser={{
                uid: user.uid,
                email: user.email || '',
                name: user.displayName || user.email || 'Pengurus',
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
