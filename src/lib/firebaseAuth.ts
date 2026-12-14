import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { firebaseApp, setAuthSnapshot } from './firebase';

/**
 * Firebase Auth lives in its own module so the public bundle does not pay for
 * it: only the lazily-loaded admin portal imports this file, which keeps the
 * whole `firebase/auth` chunk out of the first load.
 */
export const auth = getAuth(firebaseApp);

export const SCOPES = [
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/spreadsheets',
];

export const basicGoogleProvider = new GoogleAuthProvider();
basicGoogleProvider.setCustomParameters({ prompt: 'select_account' });

export const googleProvider = new GoogleAuthProvider();
SCOPES.forEach((scope) => googleProvider.addScope(scope));
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory cache only (never stored in localStorage or sessionStorage)
let cachedWorkspaceAccessToken: string | null = null;

onAuthStateChanged(auth, (user) => {
  if (!user) {
    cachedWorkspaceAccessToken = null;
  }
  // Mirrored into the firestore module so error reports stay redacted without
  // importing the auth SDK from the public chunk.
  setAuthSnapshot({ isAnonymous: user?.isAnonymous ?? null });
});

export async function signInAdminBasic(): Promise<User> {
  const result = await signInWithPopup(auth, basicGoogleProvider);
  return result.user;
}

export async function signInWithGoogleWorkspace(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (credential?.accessToken) {
    cachedWorkspaceAccessToken = credential.accessToken;
  }
  return {
    user: result.user,
    accessToken: cachedWorkspaceAccessToken,
  };
}

export function getGoogleSignInErrorInfo(err: unknown): {
  isExpectedCancellation: boolean;
  message: string;
} {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user') {
    return {
      isExpectedCancellation: true,
      message:
        'Jendela login Google ditutup sebelum proses masuk selesai. Klik tombol masuk lagi dan tunggu hingga jendela menutup otomatis.',
    };
  }
  if (code === 'auth/cancelled-popup-request') {
    return {
      isExpectedCancellation: true,
      message:
        'Permintaan login sebelumnya dibatalkan karena ada jendela login baru. Silakan selesaikan satu jendela login saja.',
    };
  }
  if (code === 'auth/popup-blocked') {
    return {
      isExpectedCancellation: true,
      message:
        'Popup login diblokir oleh browser. Izinkan popup untuk halaman ini atau buka portal di tab browser tersendiri.',
    };
  }
  return {
    isExpectedCancellation: false,
    message: 'Login Google gagal. Silakan coba lagi beberapa saat lagi.',
  };
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceAccessToken;
}

export function clearWorkspaceAccessToken(): void {
  cachedWorkspaceAccessToken = null;
}

export async function signOutAdmin(): Promise<void> {
  cachedWorkspaceAccessToken = null;
  await signOut(auth);
}
