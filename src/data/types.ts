export type HospitalCode = 'A' | 'B' | 'L' | 'C' | 'M' | 'P';

export interface HistoryItem {
  w: string; // what
  d: string; // detail
  s: HospitalCode; // source
  t: string; // date
}

export interface FamilyItem {
  w: string;
  d: string;
}

export interface Report {
  id: string;
  d: string; // day and month
  y: string; // year
  s: HospitalCode;
  type: string;
  title: string;
  doc: string;
  c: string; // presenting complaint
  x: string; // findings
  dx: string; // diagnosis
  p: string; // plan
  docRef?: boolean;
}

export interface LabResult {
  w: string;
  v: string;
  ref: string;
  s: HospitalCode;
  t: string;
  high: boolean;
}

export type UpdateKind = 'Diagnosis' | 'Allergy' | 'Medication' | 'Vital signs' | 'Clinical note';

export interface PatientUpdate {
  t: string;
  by: string;
  role: string;
  org: string;
  kind: UpdateKind;
  title: string;
  detail: string;
  status: string;
}

export interface SyncInfo {
  s: HospitalCode;
  t: string;
}

export interface Patient {
  id: string;
  name: string;
  sex: string;
  dob: string;
  age: number | null;
  phone: string;
  email?: string;
  blood: string;
  genotype: string;
  nin: boolean;
  address: string;
  nok: string;
  photo?: string | null;
  portrait?: boolean;
  allergies: HistoryItem[];
  meds: HistoryItem[];
  problems: HistoryItem[];
  surgery: HistoryItem[];
  obstetric: HistoryItem[];
  immun: HistoryItem[];
  family: FamilyItem[];
  social: string;
  labs: LabResult[];
  reports: Report[];
  updates: PatientUpdate[];
  sync: SyncInfo[];
}

export type AuditResult = 'ok' | 'no' | 'glass' | 'wait';

export interface AuditEvent {
  id: number;
  t: string;
  a: string; // actor
  o: string; // organisation
  e: string; // event
  p: string; // patient CareID
  r: AuditResult;
}

export type StaffKind = 'Doctor' | 'Nurse' | 'Laboratory scientist' | 'Privacy officer' | 'System' | 'Patient' | 'Unknown';

export interface Person {
  kind: StaffKind;
  role: string;
  dept?: string;
  org: string;
  sid?: string;
  lic?: string;
  phone?: string;
  ext?: string;
  email?: string;
  addr?: string;
  access?: string;
  since?: string;
  device?: string;
  patient?: Patient;
}

export type Scope = 'summary' | 'reports' | 'labs' | 'documents';
