import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {sendMetricToAppsScript} from '../config/sheets';
import {db, handleFirestoreError, OperationType} from '../lib/firebase';

export const BOOTSTRAP_ADMIN_EMAIL = 'ibiapabaesportestv@gmail.com';

export interface SiteMetricsData {
  siteVisits: number;
  appInstalls: number;
}

export type UserProfileRole = 'Torcedor' | 'Jogador' | 'Dirigente';

export interface UserRegistrationRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  favoriteTeam: string;
  profile: UserProfileRole;
  createdAt: Date | null;
}

export interface AllowedAdminRecord {
  id: string;
  email: string;
  name: string;
  role: 'administrador' | 'editor';
  addedBy: string;
  createdAt: Date | null;
}

export function emailToAdminDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

function generateDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.slice(0, 100);
}

const METRICS_PATH = 'metrics/site';
const REGISTRATIONS_COLLECTION = 'registrations';
const ADMINS_COLLECTION = 'admins';

async function incrementMetric(field: 'siteVisits' | 'appInstalls'): Promise<void> {
  const ref = doc(db, 'metrics', 'site');
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, {
          siteVisits: field === 'siteVisits' ? 1 : 0,
          appInstalls: field === 'appInstalls' ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
        return;
      }
      const data = snap.data();
      const currentVisits =
        typeof data.siteVisits === 'number' && Number.isFinite(data.siteVisits)
          ? Math.max(0, Math.floor(data.siteVisits))
          : 0;
      const currentInstalls =
        typeof data.appInstalls === 'number' && Number.isFinite(data.appInstalls)
          ? Math.max(0, Math.floor(data.appInstalls))
          : 0;

      tx.update(ref, {
        siteVisits: field === 'siteVisits' ? currentVisits + 1 : currentVisits,
        appInstalls: field === 'appInstalls' ? currentInstalls + 1 : currentInstalls,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    // Non-blocking background metric tracking — log structured error without crashing visitor UX
    try {
      handleFirestoreError(err, OperationType.WRITE, METRICS_PATH);
    } catch {
      // Intentionally swallowed after logging so site stays usable offline/restricted
    }
  }
}

export async function trackSiteVisitOncePerSession(): Promise<void> {
  if (typeof window === 'undefined') return;
  const key = 'ibetv_visit_counted_v1';
  try {
    if (window.sessionStorage.getItem(key) === '1') return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Proceed even if sessionStorage is unavailable
  }
  await Promise.allSettled([
    incrementMetric('siteVisits'),
    sendMetricToAppsScript('acessos'),
  ]);
}

export async function trackAppInstall(): Promise<void> {
  await Promise.allSettled([
    incrementMetric('appInstalls'),
    sendMetricToAppsScript('downloads_app'),
  ]);
}

export function subscribeSiteMetrics(
  onData: (metrics: SiteMetricsData) => void
): Unsubscribe {
  const ref = doc(db, 'metrics', 'site');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData({siteVisits: 0, appInstalls: 0});
        return;
      }
      const data = snap.data();
      onData({
        siteVisits: typeof data.siteVisits === 'number' ? data.siteVisits : 0,
        appInstalls: typeof data.appInstalls === 'number' ? data.appInstalls : 0,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, METRICS_PATH);
      } catch {
        onData({siteVisits: 0, appInstalls: 0});
      }
    }
  );
}

export async function createUserRegistration(input: {
  name: string;
  email: string;
  phone: string;
  favoriteTeam: string;
  profile: UserProfileRole;
}): Promise<string> {
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase().slice(0, 160);
  const phone = input.phone.trim().slice(0, 25);
  const favoriteTeam = input.favoriteTeam.trim().slice(0, 120);
  const profile = input.profile;

  if (name.length < 2) {
    throw new Error('Informe seu nome completo (mínimo 2 caracteres).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail válido.');
  }
  if (!/^[0-9+()\-\s]{8,25}$/.test(phone) || phone.replace(/\D/g, '').length < 8) {
    throw new Error('Informe um número de WhatsApp válido.');
  }
  if (!favoriteTeam) {
    throw new Error('Selecione seu time do coração.');
  }
  if (profile !== 'Torcedor' && profile !== 'Jogador' && profile !== 'Dirigente') {
    throw new Error('Selecione um perfil válido.');
  }

  const id = generateDocId('reg');
  const path = `${REGISTRATIONS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, REGISTRATIONS_COLLECTION, id), {
      name,
      email,
      phone,
      favoriteTeam,
      profile,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeRegistrations(
  onData: (rows: UserRegistrationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, REGISTRATIONS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: UserRegistrationRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt;
        return {
          id: d.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          favoriteTeam: typeof data.favoriteTeam === 'string' ? data.favoriteTeam : '',
          profile:
            data.profile === 'Jogador' || data.profile === 'Dirigente'
              ? data.profile
              : 'Torcedor',
          createdAt: ts instanceof Timestamp ? ts.toDate() : null,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REGISTRATIONS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteRegistration(id: string): Promise<void> {
  const path = `${REGISTRATIONS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, REGISTRATIONS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkIsAllowedGoogleAdmin(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === BOOTSTRAP_ADMIN_EMAIL) return true;
  const id = emailToAdminDocId(normalized);
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, id));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribeAllowedAdmins(
  onData: (rows: AllowedAdminRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, ADMINS_COLLECTION), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AllowedAdminRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt;
        return {
          id: d.id,
          email: typeof data.email === 'string' ? data.email : '',
          name: typeof data.name === 'string' ? data.name : '',
          role: data.role === 'editor' ? 'editor' : 'administrador',
          addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
          createdAt: ts instanceof Timestamp ? ts.toDate() : null,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, ADMINS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function addAllowedAdmin(input: {
  email: string;
  name: string;
  role: 'administrador' | 'editor';
  addedBy: string;
}): Promise<void> {
  const email = input.email.trim().toLowerCase().slice(0, 160);
  const name = input.name.trim().slice(0, 100);
  const addedBy = input.addedBy.trim().slice(0, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail Google válido.');
  }
  if (name.length < 2) {
    throw new Error('Informe o nome do administrador.');
  }
  const id = emailToAdminDocId(email);
  const path = `${ADMINS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, id), {
      email,
      name,
      role: input.role,
      addedBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAllowedAdmin(id: string): Promise<void> {
  const path = `${ADMINS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
