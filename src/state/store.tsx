import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { AMAKA, AMAKA_ID, DOCTOR, HOSPITALS, NURSE, SCOPES, SEED_AUDIT, STAFF, TODAY } from '../data/sample';
import type { AuditEvent, AuditResult, HospitalCode, Patient, PatientUpdate, Person, Scope, UpdateKind } from '../data/types';

interface State {
  patients: Record<string, Patient>;
  audit: AuditEvent[];
  clock: number;
  nextId: number;
  searchQuery: string;
  searched: boolean;
  enrolled: Patient | null;
  lookup: string;
  purpose: string;
  fileId: string | null;
  access: boolean;
  emergency: boolean;
  emergencyReason: string;
  scope: Scope[];
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function freshState(): State {
  return {
    patients: { [AMAKA_ID]: clone(AMAKA) },
    audit: SEED_AUDIT.map((e, i) => ({ ...e, id: i + 1 })),
    clock: 0,
    nextId: SEED_AUDIT.length + 1,
    searchQuery: '',
    searched: false,
    enrolled: null,
    lookup: AMAKA_ID,
    purpose: 'Consultation',
    fileId: null,
    access: false,
    emergency: false,
    emergencyReason: '',
    scope: SCOPES.map((s) => s.key),
  };
}

// Adds an audit event and advances the demo clock (starting 26 Nov, 09:00).
function withLog(s: State, a: string, o: string, e: string, p: string, r: AuditResult): State {
  const clock = s.clock + 2 + Math.floor(Math.random() * 3);
  const h = 9 + Math.floor(clock / 60);
  const m = clock % 60;
  const t = `26 Nov ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return { ...s, clock, nextId: s.nextId + 1, audit: [{ id: s.nextId, t, a, o, e, p, r }, ...s.audit] };
}

export interface EnrolInput {
  first: string;
  last: string;
  sex: string;
  dob: string; // DD/MM/YYYY
  nin: string;
  phone: string;
  email: string;
  address: string;
  state: string;
  lga: string;
  kinName: string;
  kinRelation: string;
  kinPhone: string;
  blood: string;
  genotype: string;
  allergies: string;
  conditions: string;
  photo: string | null;
}

export function parseDob(v: string): Date | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  if (d.getMonth() !== Number(m[2]) - 1 || d > new Date(2026, 10, 26)) return null;
  return d;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const ageOn = (d: Date) => {
  const now = new Date(2026, 10, 26);
  let a = now.getFullYear() - d.getFullYear();
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a--;
  return a;
};
const codeOf = (org: string): HospitalCode =>
  ((Object.keys(HOSPITALS) as HospitalCode[]).find((k) => HOSPITALS[k] === org) ?? 'A');

export function findPatient(patients: Record<string, Patient>, q: string): Patient | null {
  const s = q.trim().toLowerCase();
  if (!s) return null;
  const digits = s.replace(/\D/g, '');
  return (
    Object.values(patients).find(
      (p) =>
        p.id.toLowerCase() === s ||
        p.name.toLowerCase().includes(s) ||
        (digits.length >= 4 && p.phone.replace(/\D/g, '').endsWith(digits.slice(-4))),
    ) ?? null
  );
}

interface Store extends State {
  search: (q: string) => void;
  enrol: (input: EnrolInput) => Patient;
  requestAccess: (id: string, purpose: string) => boolean;
  startEmergency: (id: string, reason: string) => void;
  revoke: () => void;
  setScope: (k: Scope, on: boolean) => void;
  addUpdate: (by: string, kind: UpdateKind, title: string, detail: string) => void;
  logView: () => void;
  fetchDocument: () => void;
  flag: (e: AuditEvent) => void;
  canSee: (k: Scope) => boolean;
  personOf: (name: string) => Person;
  reset: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State>(freshState);

  const search = useCallback((q: string) => {
    set((st) => withLog({ ...st, searchQuery: q, searched: true, enrolled: null }, NURSE, HOSPITALS.A, 'Searched registry', '—', 'ok'));
  }, []);

  const enrol = useCallback((i: EnrolInput): Patient => {
    const id = `CID-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`;
    const dob = parseDob(i.dob);
    const none = (v: string) => !v.trim() || /^none$/i.test(v.trim());
    const p: Patient = {
      id,
      name: `${i.first.trim()} ${i.last.trim()}`,
      sex: i.sex,
      dob: dob ? fmtDate(dob) : '',
      age: dob ? ageOn(dob) : null,
      phone: i.phone.trim(),
      email: i.email.trim() || undefined,
      blood: i.blood === 'Unknown' ? '' : i.blood,
      genotype: i.genotype === 'Unknown' ? '' : i.genotype,
      nin: !!i.nin.trim(),
      address: [i.address, i.lga, i.state].map((x) => x.trim()).filter(Boolean).join(', '),
      nok: `${i.kinName.trim()}${i.kinRelation.trim() ? ` (${i.kinRelation.trim()})` : ''}, ${i.kinPhone.trim()}`,
      photo: i.photo,
      allergies: none(i.allergies)
        ? []
        : i.allergies.split(',').map((a) => ({ w: a.trim(), d: 'Reported by patient at enrolment', s: 'A' as HospitalCode, t: TODAY })),
      meds: [],
      problems: none(i.conditions)
        ? []
        : i.conditions.split(',').map((c) => ({ w: c.trim(), d: 'Active, reported at enrolment', s: 'A' as HospitalCode, t: TODAY })),
      surgery: [],
      obstetric: [],
      immun: [],
      family: [],
      social: '',
      labs: [],
      reports: [],
      updates: [],
      sync: [],
    };
    set((st) =>
      withLog({ ...st, patients: { ...st.patients, [id]: p }, enrolled: p, lookup: id }, NURSE, HOSPITALS.A, 'Enrolled new patient and issued CareID', id, 'ok'),
    );
    return p;
  }, []);

  const requestAccess = useCallback(
    (rawId: string, purpose: string) => {
      const id = rawId.trim().toUpperCase();
      const p = s.patients[id];
      if (!p) {
        set((st) => withLog({ ...st, lookup: id }, DOCTOR, HOSPITALS.B, 'Lookup: CareID not found', id || '—', 'no'));
        return false;
      }
      set((st) => {
        let n: State = { ...st, lookup: id, purpose, fileId: id, access: true, emergency: false, scope: SCOPES.map((x) => x.key) };
        n = withLog(n, DOCTOR, HOSPITALS.B, `Requested access (${purpose})`, id, 'ok');
        n = withLog(n, p.name, 'Patient', `Granted access to ${HOSPITALS.B} (card + SMS code)`, id, 'ok');
        return n;
      });
      return true;
    },
    [s.patients],
  );

  const startEmergency = useCallback((rawId: string, reason: string) => {
    set((st) => {
      const id = st.patients[rawId.trim().toUpperCase()] ? rawId.trim().toUpperCase() : AMAKA_ID;
      let n: State = { ...st, fileId: id, emergency: true, access: false, emergencyReason: reason };
      n = withLog(n, DOCTOR, HOSPITALS.B, `Emergency access: ${reason}`, id, 'glass');
      n = withLog(n, 'CareID', 'CareID', 'Alert sent to privacy officer', id, 'ok');
      return n;
    });
  }, []);

  const revoke = useCallback(() => {
    set((st) => withLog({ ...st, access: false }, AMAKA.name, 'Patient app', `Revoked access for ${HOSPITALS.B}`, AMAKA_ID, 'ok'));
  }, []);

  const setScope = useCallback((k: Scope, on: boolean) => {
    const label = SCOPES.find((x) => x.key === k)?.label.toLowerCase() ?? k;
    set((st) =>
      withLog(
        { ...st, scope: on ? Array.from(new Set([...st.scope, k])) : st.scope.filter((x) => x !== k) },
        AMAKA.name,
        'Patient app',
        `Changed sharing: ${on ? 'allowed' : 'hid'} ${label}`,
        AMAKA_ID,
        'ok',
      ),
    );
  }, []);

  const addUpdate = useCallback((by: string, kind: UpdateKind, title: string, detail: string) => {
    const sf = STAFF[by];
    const org = sf?.org ?? HOSPITALS.A;
    const code = codeOf(org);
    set((st) => {
      const pa = clone(st.patients[AMAKA_ID]);
      const u: PatientUpdate = { t: TODAY, by, role: sf?.role ?? '', org, kind, title, detail, status: 'Recorded by clinician' };
      pa.updates.unshift(u);
      if (kind === 'Allergy') pa.allergies.unshift({ w: title, d: detail, s: code, t: TODAY });
      if (kind === 'Diagnosis') pa.problems.unshift({ w: title, d: 'Active since Nov 2026', s: code, t: TODAY });
      if (kind === 'Medication') pa.meds.unshift({ w: title, d: detail, s: code, t: TODAY });
      return withLog({ ...st, patients: { ...st.patients, [AMAKA_ID]: pa } }, by, org, `Added update: ${kind}, ${title}`, AMAKA_ID, 'ok');
    });
  }, []);

  const logView = useCallback(() => {
    set((st) => {
      if (!st.fileId || (!st.access && !st.emergency)) return st;
      const e = st.emergency ? 'Viewed medical file (emergency)' : 'Viewed medical file';
      if (st.audit[0]?.e === e) return st;
      return withLog(st, DOCTOR, HOSPITALS.B, e, st.fileId, st.emergency ? 'glass' : 'ok');
    });
  }, []);

  const fetchDocument = useCallback(() => {
    set((st) => withLog(st, DOCTOR, HOSPITALS.B, `Fetched discharge letter from ${HOSPITALS.A}`, st.fileId ?? AMAKA_ID, st.emergency ? 'glass' : 'ok'));
  }, []);

  const flag = useCallback((e: AuditEvent) => {
    set((st) => withLog(st, 'Privacy officer', 'CareID', `Flagged ${e.a}'s access for review`, e.p, 'wait'));
  }, []);

  const canSee = useCallback(
    (k: Scope) => (s.emergency ? k === 'summary' : s.access && s.scope.includes(k)),
    [s.emergency, s.access, s.scope],
  );

  const personOf = useCallback(
    (name: string): Person => {
      if (STAFF[name]) return STAFF[name];
      const p = Object.values(s.patients).find((x) => x.name === name);
      if (p)
        return {
          kind: 'Patient', role: 'Patient (record owner)', org: 'CareID app', phone: p.phone, email: p.email ?? 'Not provided',
          addr: p.address || 'Not recorded', access: 'Owns and controls the record', device: 'CareID app on personal phone', patient: p,
        };
      return { kind: 'Unknown', role: 'Unknown', org: '' };
    },
    [s.patients],
  );

  const reset = useCallback(() => set(freshState()), []);

  const value = useMemo<Store>(
    () => ({ ...s, search, enrol, requestAccess, startEmergency, revoke, setScope, addUpdate, logView, fetchDocument, flag, canSee, personOf, reset }),
    [s, search, enrol, requestAccess, startEmergency, revoke, setScope, addUpdate, logView, fetchDocument, flag, canSee, personOf, reset],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
