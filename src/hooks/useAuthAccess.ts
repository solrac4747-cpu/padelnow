import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deleteUser,
  getRedirectResult,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, authPersistenceReady, db, googleProvider } from '../firebase';
import type {
  AccessGateState,
  AccessStatus,
  AuthUserSummary,
  UserAccessRecord,
} from '../padel/authTypes';
import { computeEmailKey, isSuperAdminEmail, normalizeEmail } from '../utils/emailKey';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';
import { readGuestModeFlag, writeGuestModeFlag } from '../utils/guestMode';

const MATCH_CACHE_KEYS = [
  'padelnow.cachedMatches.v1',
  'padelnow.cachedMatches.v2',
  'padelnow.upcomingTournaments.v1',
  'padelnow.tournamentsCatalog.v1',
];

function clearProtectedMatchCaches(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    for (const key of MATCH_CACHE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

function clearAllLocalUserData(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('padelnow') || k.startsWith('padelpulse'))) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch {
    // ignore storage errors
  }
}

function toTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function mapFirestoreUserRecord(uid: string, data: Record<string, unknown>): UserAccessRecord {
  const email = normalizeEmail(String(data.email || ''));
  const rawStatus = String(data.status || 'pending');
  const status: AccessStatus =
    rawStatus === 'approved' || rawStatus === 'revoked' ? rawStatus : 'pending';
  const role = data.role === 'super_admin' || isSuperAdminEmail(email) ? 'super_admin' : 'member';

  return {
    uid: String(data.uid || uid),
    email,
    displayName: String(data.displayName || email.split('@')[0] || 'Usuario PadelPulse'),
    photoURL: String(data.photoURL || ''),
    role,
    status: isSuperAdminEmail(email) ? 'approved' : status,
    createdAtMs: toTimestampMs(data.createdAt),
    updatedAtMs: toTimestampMs(data.updatedAt),
    lastLoginAtMs: toTimestampMs(data.lastLoginAt),
  };
}

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Se cerró la ventana de Google antes de completar el acceso. Inténtalo de nuevo.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Este dominio aún no está autorizado en Firebase Authentication.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Sin conexión para verificar tu cuenta de Google. Revisa tu red e inténtalo de nuevo.';
  }
  if (code === 'auth/user-disabled') {
    return 'Esta cuenta ha sido deshabilitada en Firebase Auth.';
  }
  return 'No se pudo iniciar sesión con Google. Inténtalo nuevamente.';
}

export function useAuthAccess() {
  const [gateState, setGateState] = useState<AccessGateState>('initializing');
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [accessRecord, setAccessRecord] = useState<UserAccessRecord | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const profileUnsubRef = useRef<(() => void) | null>(null);
  const activeUidRef = useRef<string | null>(null);

  const cleanupProfileListener = useCallback(() => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
  }, []);

  const applyRecordToGate = useCallback(
    (record: UserAccessRecord | null, authEmail: string) => {
      if (!record) {
        clearProtectedMatchCaches();
        setAccessRecord(null);
        setGateState('revoked');
        return;
      }

      setAccessRecord(record);
      if (isSuperAdminEmail(authEmail) || record.status === 'approved') {
        setGateState('authorized');
      } else if (record.status === 'revoked') {
        clearProtectedMatchCaches();
        setGateState('revoked');
      } else {
        clearProtectedMatchCaches();
        setGateState('pending');
      }
    },
    []
  );

  const provisionOrSyncUserDocument = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const email = normalizeEmail(firebaseUser.email || '');
    const displayName =
      (firebaseUser.displayName || email.split('@')[0] || 'Usuario PadelPulse').slice(0, 120);
    const photoURL = (firebaseUser.photoURL || '').slice(0, 512);
    const userDocRef = doc(db, 'users', uid);

    let existingSnap;
    try {
      existingSnap = await getDoc(userDocRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    if (!existingSnap.exists()) {
      const superAdmin = isSuperAdminEmail(email);
      let status: AccessStatus = superAdmin ? 'approved' : 'pending';

      if (!superAdmin && email) {
        try {
          const emailKey = await computeEmailKey(email);
          const preauthSnap = await getDoc(doc(db, 'preauthorizedEmails', emailKey));
          if (preauthSnap.exists()) {
            status = 'approved';
          }
        } catch {
          // Default cleanly to pending if preauthorization check fails
        }
      }

      try {
        await setDoc(userDocRef, {
          uid,
          email,
          displayName,
          photoURL,
          role: superAdmin ? 'super_admin' : 'member',
          status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
      }
      return;
    }

    const existingData = existingSnap.data() as Record<string, unknown>;
    const superAdmin = isSuperAdminEmail(email);

    try {
      if (
        superAdmin &&
        (existingData.role !== 'super_admin' || existingData.status !== 'approved')
      ) {
        await updateDoc(userDocRef, {
          role: 'super_admin',
          status: 'approved',
          displayName,
          photoURL,
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(userDocRef, {
          displayName,
          photoURL,
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let authUnsub: (() => void) | null = null;

    const init = async () => {
      await authPersistenceReady;
      try {
        await getRedirectResult(auth);
      } catch (err) {
        if (mounted) {
          setAuthError(formatAuthError(err));
        }
      }

      if (!mounted) return;

      authUnsub = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!mounted) return;
        cleanupProfileListener();

        if (!firebaseUser) {
          activeUidRef.current = null;
          clearProtectedMatchCaches();
          setUser(null);
          setAccessRecord(null);
          setStatusFeedback(null);
          setGateState(readGuestModeFlag() ? 'guest' : 'unauthenticated');
          return;
        }

        const email = normalizeEmail(firebaseUser.email || '');
        if (!email || !firebaseUser.emailVerified) {
          activeUidRef.current = null;
          clearProtectedMatchCaches();
          setUser(null);
          setAccessRecord(null);
          setAuthError('Tu cuenta de Google debe tener un correo verificado.');
          setGateState(readGuestModeFlag() ? 'guest' : 'unauthenticated');
          return;
        }

        writeGuestModeFlag(false);

        const summary: AuthUserSummary = {
          uid: firebaseUser.uid,
          email,
          displayName: firebaseUser.displayName || email.split('@')[0] || 'Usuario PadelPulse',
          photoURL: firebaseUser.photoURL || '',
          emailVerified: firebaseUser.emailVerified,
        };

        activeUidRef.current = firebaseUser.uid;
        setUser(summary);
        setAuthError(null);
        setStatusFeedback(null);
        setGateState('checking_profile');

        try {
          await provisionOrSyncUserDocument(firebaseUser);
        } catch (err) {
          if (!mounted || activeUidRef.current !== firebaseUser.uid) return;
          setAuthError(
            err instanceof Error ? err.message : 'No se pudo registrar el perfil de acceso.'
          );
          if (isSuperAdminEmail(email)) {
            setGateState('authorized');
          } else {
            setGateState('pending');
          }
          return;
        }

        if (!mounted || activeUidRef.current !== firebaseUser.uid) return;

        const userDocRef = doc(db, 'users', firebaseUser.uid);
        profileUnsubRef.current = onSnapshot(
          userDocRef,
          (snap) => {
            if (!mounted || activeUidRef.current !== firebaseUser.uid) return;
            if (!snap.exists()) {
              if (isSuperAdminEmail(email)) {
                setGateState('authorized');
                return;
              }
              applyRecordToGate(null, email);
              return;
            }
            const record = mapFirestoreUserRecord(
              firebaseUser.uid,
              snap.data() as Record<string, unknown>
            );
            applyRecordToGate(record, email);
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          }
        );
      });
    };

    void init();

    return () => {
      mounted = false;
      cleanupProfileListener();
      authUnsub?.();
    };
  }, [applyRecordToGate, cleanupProfileListener, provisionOrSyncUserDocument]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await authPersistenceReady;
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';

      // Clean Android WebView / strict browser fallback when popups are blocked or unsupported
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setAuthError(formatAuthError(redirectErr));
        }
      } else {
        setAuthError(formatAuthError(err));
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const enterGuestMode = useCallback(() => {
    cleanupProfileListener();
    clearProtectedMatchCaches();
    writeGuestModeFlag(true);
    activeUidRef.current = null;
    setUser(null);
    setAccessRecord(null);
    setAuthError(null);
    setStatusFeedback(null);
    setGateState('guest');
  }, [cleanupProfileListener]);

  const exitGuestMode = useCallback(() => {
    cleanupProfileListener();
    clearProtectedMatchCaches();
    writeGuestModeFlag(false);
    activeUidRef.current = null;
    setUser(null);
    setAccessRecord(null);
    setAuthError(null);
    setStatusFeedback(null);
    setGateState('unauthenticated');
  }, [cleanupProfileListener]);

  const signOutUser = useCallback(async () => {
    cleanupProfileListener();
    clearProtectedMatchCaches();
    writeGuestModeFlag(false);
    setStatusFeedback(null);
    setAuthError(null);
    await signOut(auth);
  }, [cleanupProfileListener]);

  const verifyAccessStatus = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    setIsCheckingStatus(true);
    setStatusFeedback(null);

    const uid = current.uid;
    const email = normalizeEmail(current.email || '');
    try {
      const snap = await getDocFromServer(doc(db, 'users', uid));
      if (!snap.exists()) {
        applyRecordToGate(null, email);
        setStatusFeedback(
          'Tu registro fue eliminado o aún no se encuentra activo. Contacta al administrador.'
        );
        return;
      }
      const record = mapFirestoreUserRecord(uid, snap.data() as Record<string, unknown>);
      applyRecordToGate(record, email);
      if (record.status === 'pending') {
        setStatusFeedback('Tu cuenta sigue pendiente de aprobación por el administrador.');
      } else if (record.status === 'revoked') {
        setStatusFeedback('El acceso para esta cuenta se encuentra revocado.');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    } finally {
      setIsCheckingStatus(false);
    }
  }, [applyRecordToGate]);

  const getIdToken = useCallback(async (forceRefresh = false): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) return null;
    try {
      return await current.getIdToken(forceRefresh);
    } catch {
      return null;
    }
  }, []);

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    const current = auth.currentUser;
    if (!current) return { ok: false, error: 'no_session' };
    const email = normalizeEmail(current.email || '');
    if (isSuperAdminEmail(email)) {
      return { ok: false, error: 'protected_admin' };
    }

    setIsDeletingAccount(true);
    try {
      cleanupProfileListener();
      try {
        await deleteDoc(doc(db, 'users', current.uid));
      } catch {
        // Proceed with Auth deletion even if profile doc was already removed
      }

      try {
        await deleteUser(current);
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        if (code === 'auth/requires-recent-login') {
          await reauthenticateWithPopup(current, googleProvider);
          await deleteUser(current);
        } else {
          throw err;
        }
      }

      clearAllLocalUserData();
      setStatusFeedback(null);
      setAuthError(null);
      return { ok: true };
    } catch {
      return { ok: false, error: 'delete_failed' };
    } finally {
      setIsDeletingAccount(false);
    }
  }, [cleanupProfileListener]);

  const isGuest = gateState === 'guest';
  const isSuperAdmin = Boolean(
    user?.emailVerified && isSuperAdminEmail(user.email) && gateState === 'authorized'
  );

  return {
    gateState,
    isGuest,
    user,
    accessRecord,
    isSuperAdmin,
    authError,
    isSigningIn,
    isCheckingStatus,
    isDeletingAccount,
    statusFeedback,
    enterGuestMode,
    exitGuestMode,
    signInWithGoogle,
    signOutUser,
    deleteAccount,
    verifyAccessStatus,
    getIdToken,
  };
}
