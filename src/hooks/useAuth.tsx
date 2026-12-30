import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendEmailVerification,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  emailToId,
  BOOTSTRAPPED_OWNER_EMAILS,
  isBootstrappedOwnerEmail,
} from '@/lib/firebase';
import type { AdminRole } from '@/types';

interface AuthContextValue {
  user: User | null;
  role: AdminRole | null;
  emailVerified: boolean;
  resolvedEmail: string;
  loading: boolean;
  authReady: boolean;
  error: string;
  isAdmin: boolean;
  isEditor: boolean;
  isViewer: boolean;
  isAuthorized: boolean;
  signInWithGoogle: () => Promise<void>;
  switchAccount: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  resendVerification: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  emailVerified: false,
  resolvedEmail: '',
  loading: true,
  authReady: false,
  error: '',
  isAdmin: false,
  isEditor: false,
  isViewer: false,
  isAuthorized: false,
  signInWithGoogle: async () => {},
  switchAccount: async () => {},
  refreshAuth: async () => {},
  resendVerification: async () => {},
  signOut: async () => {},
});

async function ensureOwnerStaffDocs(fbUser: User): Promise<void> {
  try {
    await Promise.all(
      BOOTSTRAPPED_OWNER_EMAILS.map(async (ownerEmail) => {
        const docRef = doc(db, 'admin_users', emailToId(ownerEmail));
        const existing = await getDoc(docRef);
        if (!existing.exists()) {
          await setDoc(docRef, {
            email: ownerEmail,
            full_name: 'Clinton Weisei',
            role: 'admin',
            active: true,
            invitedByUid: fbUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      })
    );
  } catch (err) {
    console.warn('Could not auto-seed owner staff records:', err);
  }
}

async function resolveUserAuth(fbUser: User | null): Promise<{
  email: string;
  verified: boolean;
  role: AdminRole | null;
}> {
  if (!fbUser) {
    return { email: '', verified: false, role: null };
  }

  let tokenEmail = '';
  let tokenVerified = false;
  try {
    const tokenResult = await fbUser.getIdTokenResult();
    if (typeof tokenResult.claims.email === 'string') {
      tokenEmail = tokenResult.claims.email;
    }
    tokenVerified = tokenResult.claims.email_verified === true;
  } catch {
    // Fallback to User object properties if token lookup fails
  }

  const providerEmail = fbUser.providerData?.find((p) => p.email)?.email || '';
  const normalizedEmail = (fbUser.email || tokenEmail || providerEmail).trim().toLowerCase();
  const verified = Boolean(fbUser.emailVerified || tokenVerified);

  if (!normalizedEmail || !verified) {
    return { email: normalizedEmail, verified, role: null };
  }

  if (isBootstrappedOwnerEmail(normalizedEmail)) {
    void ensureOwnerStaffDocs(fbUser);
    return { email: normalizedEmail, verified: true, role: 'admin' };
  }

  try {
    const staffDoc = await getDoc(doc(db, 'admin_users', emailToId(normalizedEmail)));
    if (staffDoc.exists()) {
      const data = staffDoc.data();
      if (data.active === true && ['admin', 'editor', 'viewer'].includes(data.role)) {
        return { email: normalizedEmail, verified: true, role: data.role as AdminRole };
      }
    }
  } catch (err) {
    console.error('Failed to resolve staff role:', err);
  }

  return { email: normalizedEmail, verified: true, role: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [resolvedEmail, setResolvedEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      setUser(fbUser);
      setError('');
      setLoading(true);

      const resolved = await resolveUserAuth(fbUser);
      if (!active) return;

      setResolvedEmail(resolved.email);
      setEmailVerified(resolved.verified);
      setRole(resolved.role);
      setLoading(false);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      const resolved = await resolveUserAuth(cred.user);
      setResolvedEmail(resolved.email);
      setEmailVerified(resolved.verified);
      setRole(resolved.role);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      setError(
        msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')
          ? 'Sign-in was cancelled.'
          : msg
      );
    } finally {
      setLoading(false);
      setAuthReady(true);
    }
  }, []);

  const switchAccount = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      await firebaseSignOut(auth);
      setRole(null);
      setResolvedEmail('');
      setEmailVerified(false);
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      const resolved = await resolveUserAuth(cred.user);
      setResolvedEmail(resolved.email);
      setEmailVerified(resolved.verified);
      setRole(resolved.role);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Account switch failed.';
      if (!msg.includes('popup-closed-by-user') && !msg.includes('cancelled-popup-request')) {
        setError(msg);
      }
    } finally {
      setLoading(false);
      setAuthReady(true);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    setError('');
    setLoading(true);
    try {
      await current.reload();
      await current.getIdToken(true);
      const resolved = await resolveUserAuth(auth.currentUser);
      setUser(auth.currentUser);
      setResolvedEmail(resolved.email);
      setEmailVerified(resolved.verified);
      setRole(resolved.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not refresh account status.');
    } finally {
      setLoading(false);
    }
  }, []);

  const resendVerification = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    setError('');
    try {
      await sendEmailVerification(current);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not send verification email.');
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setRole(null);
    setResolvedEmail('');
    setEmailVerified(false);
    setError('');
  }, []);

  const isAdmin = role === 'admin';
  const isEditor = role === 'admin' || role === 'editor';
  const isViewer = role === 'viewer';
  const isAuthorized = role !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        emailVerified,
        resolvedEmail,
        loading,
        authReady,
        error,
        isAdmin,
        isEditor,
        isViewer,
        isAuthorized,
        signInWithGoogle,
        switchAccount,
        refreshAuth,
        resendVerification,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
