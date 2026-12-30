import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MailPlus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useLanguage } from '../hooks/useLanguage';
import type {
  AccessStatus,
  AuthUserSummary,
  PreauthorizedEmailRecord,
  UserAccessRecord,
} from '../padel/authTypes';
import {
  computeEmailKey,
  isSuperAdminEmail,
  isValidEmailAddress,
  normalizeEmail,
} from '../utils/emailKey';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';

interface AdminAccessViewProps {
  currentUser: AuthUserSummary;
}

type StatusFilter = 'all' | AccessStatus;

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function formatDateTime(ms: number): string {
  try {
    return new Date(ms).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const AdminAccessView: React.FC<AdminAccessViewProps> = ({ currentUser }) => {
  const { lang, t } = useLanguage();
  const [users, setUsers] = useState<UserAccessRecord[]>([]);
  const [preauthorized, setPreauthorized] = useState<PreauthorizedEmailRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [preauthEmailInput, setPreauthEmailInput] = useState('');
  const [preauthNoteInput, setPreauthNoteInput] = useState('');
  const [isSavingPreauth, setIsSavingPreauth] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isSuperAdminEmail(currentUser.email)) return;

    const usersQuery = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const unsubUsers = onSnapshot(
      usersQuery,
      (snapshot) => {
        const list: UserAccessRecord[] = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const email = normalizeEmail(String(data.email || ''));
          const rawStatus = String(data.status || 'pending');
          const status: AccessStatus =
            rawStatus === 'approved' || rawStatus === 'revoked' ? rawStatus : 'pending';
          return {
            uid: String(data.uid || d.id),
            email,
            displayName: String(data.displayName || email.split('@')[0] || 'Usuario'),
            photoURL: String(data.photoURL || ''),
            role:
              data.role === 'super_admin' || isSuperAdminEmail(email) ? 'super_admin' : 'member',
            status: isSuperAdminEmail(email) ? 'approved' : status,
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
            lastLoginAtMs: tsToMs(data.lastLoginAt),
          };
        });
        setUsers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    );

    const preauthQuery = query(
      collection(db, 'preauthorizedEmails'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const unsubPreauth = onSnapshot(
      preauthQuery,
      (snapshot) => {
        const list: PreauthorizedEmailRecord[] = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            email: normalizeEmail(String(data.email || '')),
            addedBy: String(data.addedBy || ''),
            note: String(data.note || ''),
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        });
        setPreauthorized(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'preauthorizedEmails');
      }
    );

    return () => {
      unsubUsers();
      unsubPreauth();
    };
  }, [currentUser.email]);

  const counts = useMemo(() => {
    return {
      total: users.length,
      pending: users.filter((u) => u.status === 'pending').length,
      approved: users.filter((u) => u.status === 'approved').length,
      revoked: users.filter((u) => u.status === 'revoked').length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return u.email.includes(q) || u.displayName.toLowerCase().includes(q);
    });
  }, [users, searchQuery, statusFilter]);

  const updateUserStatus = async (target: UserAccessRecord, nextStatus: AccessStatus) => {
    if (isSuperAdminEmail(target.email)) return;
    setBusyUid(target.uid);
    setBannerMessage(null);
    const path = `users/${target.uid}`;
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setBannerMessage({
        type: 'success',
        text:
          nextStatus === 'approved'
            ? `Acceso autorizado para ${target.email}.`
            : `Acceso revocado para ${target.email}.`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setBusyUid(null);
    }
  };

  const handleDeleteUser = async (target: UserAccessRecord) => {
    if (isSuperAdminEmail(target.email)) return;
    setBusyUid(target.uid);
    setBannerMessage(null);
    const path = `users/${target.uid}`;
    try {
      await deleteDoc(doc(db, 'users', target.uid));
      setConfirmDeleteUid(null);
      setBannerMessage({
        type: 'success',
        text: `Registro eliminado para ${target.email}.`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setBusyUid(null);
    }
  };

  const handlePreauthorizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeEmail(preauthEmailInput);
    if (!isValidEmailAddress(normalized)) {
      setBannerMessage({
        type: 'error',
        text: 'Ingresa un correo electrónico válido para pre-autorizar.',
      });
      return;
    }

    setIsSavingPreauth(true);
    setBannerMessage(null);
    const note = preauthNoteInput.trim().slice(0, 160);

    try {
      const emailKey = await computeEmailKey(normalized);
      const entryRef = doc(db, 'preauthorizedEmails', emailKey);
      const existingSnap = await getDoc(entryRef);

      if (existingSnap.exists()) {
        await updateDoc(entryRef, {
          note,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(entryRef, {
          email: normalized,
          addedBy: currentUser.uid,
          note,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // If this user has already signed in previously, promote their account immediately
      const existingUser = users.find((u) => u.email === normalized);
      if (existingUser && existingUser.status !== 'approved' && !isSuperAdminEmail(normalized)) {
        await updateDoc(doc(db, 'users', existingUser.uid), {
          status: 'approved',
          updatedAt: serverTimestamp(),
        });
      }

      setPreauthEmailInput('');
      setPreauthNoteInput('');
      setBannerMessage({
        type: 'success',
        text: existingUser
          ? `${normalized} pre-autorizado y activado inmediatamente.`
          : `${normalized} pre-autorizado. Entrará aprobado al iniciar sesión.`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'preauthorizedEmails');
    } finally {
      setIsSavingPreauth(false);
    }
  };

  const handleRemovePreauth = async (entry: PreauthorizedEmailRecord) => {
    const path = `preauthorizedEmails/${entry.id}`;
    try {
      await deleteDoc(doc(db, 'preauthorizedEmails', entry.id));
      setBannerMessage({
        type: 'success',
        text: `Pre-autorización eliminada para ${entry.email}.`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('common.superAdmin')} · {currentUser.email}
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {t('admin.title')}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {lang === 'es'
              ? 'Autoriza, revoca o pre-autoriza cuentas de Google en tiempo real.'
              : 'Approve, revoke, or pre-authorize Google accounts in real time.'}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {[
            { label: 'Total', value: counts.total, tone: 'text-slate-900 dark:text-white' },
            { label: lang === 'es' ? 'Pendientes' : 'Pending', value: counts.pending, tone: 'text-amber-600 dark:text-amber-300' },
            { label: lang === 'es' ? 'Aprobados' : 'Approved', value: counts.approved, tone: 'text-emerald-600 dark:text-[#C8F135]' },
            { label: lang === 'es' ? 'Revocados' : 'Revoked', value: counts.revoked, tone: 'text-rose-600 dark:text-rose-400' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-center dark:border-slate-800 dark:bg-[#121620]"
            >
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className={`font-mono-tabular text-lg font-extrabold ${stat.tone}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      {bannerMessage && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            bannerMessage.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {bannerMessage.text}
        </div>
      )}

      {/* Pre-authorize Emails Card */}
      <section
        aria-label="Pre-autorizar correos"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none"
      >
        <div className="flex items-center gap-2">
          <MailPlus className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'es'
              ? 'Pre-autorizar correos antes del primer inicio de sesión'
              : 'Pre-authorize emails before first sign-in'}
          </h2>
        </div>

        <form onSubmit={(e) => void handlePreauthorizeSubmit(e)} className="mt-4 grid gap-3 md:grid-cols-12">
          <input
            type="email"
            required
            value={preauthEmailInput}
            onChange={(e) => setPreauthEmailInput(e.target.value)}
            placeholder="invitado@gmail.com"
            aria-label={lang === 'es' ? 'Correo electrónico a pre-autorizar' : 'Email to pre-authorize'}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:focus:border-[#C8F135] md:col-span-5"
          />
          <input
            type="text"
            maxLength={160}
            value={preauthNoteInput}
            onChange={(e) => setPreauthNoteInput(e.target.value)}
            placeholder={lang === 'es' ? 'Nota opcional (ej. Entrenador / VIP)' : 'Optional note (e.g. Coach / VIP)'}
            aria-label={lang === 'es' ? 'Nota opcional' : 'Optional note'}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:focus:border-[#C8F135] md:col-span-4"
          />
          <button
            type="submit"
            disabled={isSavingPreauth}
            className="min-h-[44px] rounded-xl bg-slate-950 px-4 text-xs font-extrabold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e] md:col-span-3"
          >
            {isSavingPreauth
              ? lang === 'es'
                ? 'Guardando...'
                : 'Saving...'
              : lang === 'es'
                ? 'Pre-autorizar correo'
                : 'Pre-authorize email'}
          </button>
        </form>

        {preauthorized.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {preauthorized.map((entry) => (
              <div
                key={entry.id}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#090B10]"
              >
                <span className="font-semibold text-slate-900 dark:text-white">{entry.email}</span>
                {entry.note && (
                  <span className="text-slate-500 dark:text-slate-400">· {entry.note}</span>
                )}
                <button
                  type="button"
                  onClick={() => void handleRemovePreauth(entry)}
                  aria-label={`Quitar pre-autorización de ${entry.email}`}
                  className="ml-1 rounded p-0.5 text-slate-400 transition hover:text-rose-500"
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Search & Filter + User Directory */}
      <section
        aria-label="Usuarios registrados con Google"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'es' ? 'Buscar por nombre o correo...' : 'Search by name or email...'}
              aria-label={lang === 'es' ? 'Buscar usuarios' : 'Search users'}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:focus:border-[#C8F135]"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'es' ? 'Filtrar por estado' : 'Filter by status'}>
            {(
              [
                { id: 'all', label: `${t('common.all')} (${counts.total})` },
                { id: 'pending', label: `${lang === 'es' ? 'Pendientes' : 'Pending'} (${counts.pending})` },
                { id: 'approved', label: `${lang === 'es' ? 'Aprobados' : 'Approved'} (${counts.approved})` },
                { id: 'revoked', label: `${lang === 'es' ? 'Revocados' : 'Revoked'} (${counts.revoked})` },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-slate-950 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {filteredUsers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {lang === 'es'
                ? 'No hay cuentas que coincidan con el filtro actual.'
                : 'No accounts match the current filter.'}
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isSelfSuperAdmin = isSuperAdminEmail(u.email);
              const isBusy = busyUid === u.uid;
              const statusStyle =
                u.status === 'approved'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
                  : u.status === 'revoked'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300';

              return (
                <div
                  key={u.uid}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090B10] lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {u.photoURL ? (
                      <img
                        src={u.photoURL}
                        alt={u.displayName}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-full border border-slate-300 object-cover dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-extrabold text-white dark:bg-slate-700">
                        {(u.displayName || u.email).slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {u.displayName}
                        </p>
                        {u.role === 'super_admin' && (
                          <span className="rounded bg-[#C8F135]/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-[#C8F135]">
                            super_admin
                          </span>
                        )}
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${statusStyle}`}
                        >
                          {u.status}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                        {u.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {lang === 'es' ? 'Solicitud:' : 'Requested:'} {formatDateTime(u.createdAtMs)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isSelfSuperAdmin ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#C8F135]" aria-hidden="true" />
                        {lang === 'es' ? 'Acceso permanente' : 'Permanent access'}
                      </span>
                    ) : (
                      <>
                        {u.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void updateUserStatus(u, 'approved')}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
                          >
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'es' ? 'Autorizar' : 'Approve'}
                          </button>
                        )}

                        {u.status !== 'revoked' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void updateUserStatus(u, 'revoked')}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300"
                          >
                            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'es' ? 'Revocar' : 'Revoke'}
                          </button>
                        )}

                        {confirmDeleteUid === u.uid ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDeleteUser(u)}
                              className="min-h-[40px] rounded-lg bg-rose-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-rose-500 disabled:opacity-50"
                            >
                              {lang === 'es' ? 'Confirmar' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteUid(null)}
                              className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                            >
                              {lang === 'es' ? 'Cancelar' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteUid(u.uid)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'es' ? 'Eliminar' : 'Delete'}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
