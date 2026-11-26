import type { ReactNode } from 'react';
import { HOSPITALS } from '../data/sample';
import type { AuditResult, HospitalCode, PatientUpdate } from '../data/types';
import { KIND_ABBR } from '../data/sample';

export function Who({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="who">
      <h1>{title}</h1>
      <span className="chip">{children}</span>
    </div>
  );
}

export function CardHead({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <>
      <h2>{title}</h2>
      {sub ? <p className="sub">{sub}</p> : null}
    </>
  );
}

type Tone = 'ok' | 'no' | 'wait';
export const Pill = ({ label, tone = 'ok', big }: { label: string; tone?: Tone; big?: boolean }) => (
  <span className={`pill ${tone}${big ? ' big' : ''}`}>{label}</span>
);

export function ResultPill({ r }: { r: AuditResult }) {
  if (r === 'ok') return <Pill label="Allowed" />;
  if (r === 'glass') return <Pill label="Break-glass" tone="no" />;
  if (r === 'wait') return <Pill label="Pending" tone="wait" />;
  return <Pill label="Denied" tone="no" />;
}

export const Src = ({ s, org, t }: { s?: HospitalCode; org?: string; t: string }) => (
  <span className="src">
    <i>{org ?? (s ? HOSPITALS[s] : '')}</i>
    {t}
  </span>
);

export function UpdateRow({ u }: { u: PatientUpdate }) {
  return (
    <div className="upd">
      <span className={`kind k ${u.kind === 'Allergy' ? 'Allergy' : u.kind === 'Diagnosis' ? 'Diagnosis' : ''}`}>{KIND_ABBR[u.kind]}</span>
      <span className="ut">
        {u.kind}: {u.title}
      </span>
      <span className="muted">{u.detail}</span>
      <Src org={u.org} t={`${u.by} · ${u.t}${u.status ? ` · ${u.status}` : ''}`} />
    </div>
  );
}

export const Foot = () => <p className="foot">Prototype for investor and ministry demos. All patients, staff and hospitals are fictional sample data.</p>;
