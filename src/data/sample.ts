// Fictional sample data for the CareID pilot demo.
// Every patient, clinician, hospital, phone number and email here is made up.
import type { AuditEvent, HospitalCode, Patient, Person, Scope, UpdateKind } from './types';

export const HOSPITALS: Record<HospitalCode, string> = {
  A: 'Harbour General Hospital',
  B: 'Ikeja Crest Specialist Hospital',
  L: 'Palmview Diagnostics',
  C: 'Abuja Central Medical Centre',
  M: 'Mainland Maternity Centre',
  P: 'Patient-reported',
};

export const AMAKA_ID = 'CID-4821-7730';
export const DOCTOR = 'Dr Tunde Adeyemi';
export const NURSE = 'Nurse Bisi Ola';
export const TODAY = '26 Nov 2026';

export const SCOPES: { key: Scope; label: string }[] = [
  { key: 'summary', label: 'Allergies, medicines and diagnoses' },
  { key: 'reports', label: "Doctors' reports" },
  { key: 'labs', label: 'Lab results' },
  { key: 'documents', label: 'Full documents' },
];

export const UPDATE_KINDS: UpdateKind[] = ['Diagnosis', 'Allergy', 'Medication', 'Vital signs', 'Clinical note'];
export const KIND_ABBR: Record<UpdateKind, string> = {
  Diagnosis: 'Dx',
  Allergy: 'Al',
  Medication: 'Rx',
  'Vital signs': 'Vs',
  'Clinical note': 'Nt',
};

export const PURPOSES = ['Consultation', 'Referral', 'Admission', 'Surgery planning'];
export const STATES = ['Lagos', 'Ogun', 'Oyo', 'FCT Abuja', 'Kano', 'Rivers', 'Enugu', 'Anambra', 'Kaduna', 'Other'];
export const BLOOD_GROUPS = ['Unknown', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
export const GENOTYPES = ['Unknown', 'AA', 'AS', 'SS', 'AC', 'SC'];

export const AMAKA: Patient = {
  id: AMAKA_ID,
  name: 'Amaka Okafor',
  sex: 'Female',
  dob: '14 Mar 1988',
  age: 38,
  phone: '0803 555 0142',
  email: 'amaka.okafor@mail.example',
  blood: 'O+',
  genotype: 'AA',
  nin: true,
  address: '12 Bode Thomas Street, Surulere, Lagos',
  nok: 'Chidi Okafor (husband), 0805 555 0177',
  portrait: true,
  allergies: [
    { w: 'Ibuprofen', d: 'Stomach pain and heartburn, awaiting review', s: 'P', t: '22 Nov 2026' },
    { w: 'Penicillin', d: 'Widespread hives after amoxicillin', s: 'C', t: '7 Sep 2019' },
  ],
  meds: [
    { w: 'Vitamin D3 1,000 IU', d: 'Once daily', s: 'A', t: '18 Nov 2026' },
    { w: 'Metformin 500 mg', d: 'Twice daily with meals', s: 'A', t: '11 Oct 2026' },
    { w: 'Lisinopril 10 mg', d: 'Once daily, morning', s: 'A', t: '11 Oct 2026' },
  ],
  problems: [
    { w: 'Vitamin D deficiency', d: 'Active since Nov 2026', s: 'A', t: '18 Nov 2026' },
    { w: 'Type 2 diabetes', d: 'Active since May 2024', s: 'C', t: '20 May 2024' },
    { w: 'Hypertension', d: 'Active since Feb 2025', s: 'A', t: '3 Feb 2025' },
    { w: 'P. falciparum malaria', d: 'Resolved, Jun 2026', s: 'A', t: '21 Jun 2026' },
  ],
  surgery: [{ w: 'Appendicectomy', d: 'Open, uncomplicated', s: 'A', t: '15 Mar 2010' }],
  obstetric: [{ w: 'Spontaneous vaginal delivery', d: 'Girl, 3.2 kg, at 39 weeks', s: 'M', t: '12 Apr 2016' }],
  immun: [
    { w: 'Hepatitis B', d: '3 doses complete', s: 'M', t: '2015' },
    { w: 'Tetanus toxoid', d: 'Booster', s: 'M', t: 'Jan 2016' },
    { w: 'Yellow fever', d: 'Single dose', s: 'C', t: 'Aug 2019' },
    { w: 'COVID-19', d: '2 doses', s: 'C', t: '2021' },
  ],
  family: [
    { w: 'Father', d: 'Type 2 diabetes' },
    { w: 'Mother', d: 'Hypertension, stroke at 68' },
  ],
  social: 'Non-smoker. No alcohol. Secondary school teacher. Moved from Abuja to Lagos in 2024.',
  labs: [
    { w: 'HbA1c', v: '7.4 %', ref: 'below 7.0 %', s: 'L', t: '9 Oct 2026', high: true },
    { w: 'Creatinine', v: '0.9 mg/dL', ref: '0.6 to 1.1', s: 'L', t: '9 Oct 2026', high: false },
    { w: 'Fasting glucose', v: '7.6 mmol/L', ref: '3.9 to 5.5', s: 'L', t: '9 Oct 2026', high: true },
    { w: 'Malaria RDT', v: 'Negative', ref: 'Negative', s: 'L', t: '25 Jun 2026', high: false },
    { w: 'Full blood count', v: 'Normal', ref: '', s: 'L', t: '25 Jun 2026', high: false },
    { w: 'HbA1c', v: '7.9 %', ref: 'below 7.0 %', s: 'C', t: '18 May 2024', high: true },
  ],
  reports: [
    {
      id: 'r1', d: '11 Oct', y: '2026', s: 'A', type: 'Outpatient', title: 'Diabetes and blood pressure review',
      doc: 'Dr Kemi Bakare, Consultant Endocrinologist',
      c: 'Routine 3-month review. Reports occasional tiredness in the afternoons. No chest pain, no blurred vision.',
      x: 'BP 138/88 mmHg. Pulse 78. BMI 29.1. Feet: normal sensation and pulses. HbA1c 7.4% (Palmview, 9 Oct).',
      dx: 'Type 2 diabetes, control improving but above target. Hypertension, near target.',
      p: 'Continue metformin 500 mg twice daily and lisinopril 10 mg daily. Diet and exercise counselling given. Repeat HbA1c and review in 3 months.',
    },
    {
      id: 'r2', d: '25 Jun', y: '2026', s: 'L', type: 'Laboratory', title: 'Post-malaria follow-up tests',
      doc: 'Mr Yusuf Garba, Medical Laboratory Scientist',
      c: 'Requested by Harbour General after malaria admission.',
      x: 'Malaria RDT negative. Full blood count within normal limits. Haemoglobin 12.4 g/dL.',
      dx: 'No residual parasitaemia.',
      p: 'Results sent to Harbour General Hospital.',
    },
    {
      id: 'r3', d: '18 Jun', y: '2026', s: 'A', type: 'Inpatient, 3 days', title: 'Admission for malaria',
      doc: 'Dr Femi Oyelaran, Medical Registrar',
      c: 'Fever for 3 days with chills, headache and vomiting.',
      x: 'Temperature 39.2°C. Mildly dehydrated. Malaria RDT positive (P. falciparum). Random glucose 14.1 mmol/L.',
      dx: 'Uncomplicated falciparum malaria with raised blood glucose in a known diabetic.',
      p: 'Artemether-lumefantrine for 3 days. IV fluids. Short-term insulin sliding scale. Penicillin allergy noted. Discharged well on 21 Jun. Discharge letter on file.',
      docRef: true,
    },
    {
      id: 'r4', d: '3 Feb', y: '2025', s: 'A', type: 'Outpatient', title: 'New diagnosis of hypertension',
      doc: 'Dr Kemi Bakare, Consultant Endocrinologist',
      c: 'First visit after moving to Lagos. Records from Abuja reviewed through CareID.',
      x: 'BP 152/96, 150/94 and 148/95 mmHg across three readings. Urine: no protein.',
      dx: 'Essential hypertension.',
      p: 'Started lisinopril 10 mg daily. Kidney function test booked. Home BP monitoring advised.',
    },
    {
      id: 'r5', d: '20 May', y: '2024', s: 'C', type: 'Outpatient', title: 'Diagnosis of type 2 diabetes',
      doc: 'Dr Hauwa Musa, Family Physician',
      c: 'Increased thirst and passing urine often for 2 months. Father has diabetes.',
      x: 'Fasting glucose 8.1 mmol/L. HbA1c 7.9%. BMI 30.4.',
      dx: 'Type 2 diabetes mellitus.',
      p: 'Started metformin 500 mg twice daily. Diabetes education and dietitian referral.',
    },
    {
      id: 'r6', d: '7 Sep', y: '2019', s: 'C', type: 'Emergency', title: 'Allergic reaction to amoxicillin',
      doc: 'Dr Ibrahim Sule, Emergency Physician',
      c: 'Itchy rash all over the body 6 hours after starting amoxicillin for sinusitis.',
      x: 'Widespread urticaria. No swelling of lips or tongue. Breathing normal.',
      dx: 'Penicillin allergy, moderate.',
      p: 'Amoxicillin stopped. Oral antihistamine. Penicillin allergy added to record. Switched to azithromycin.',
    },
    {
      id: 'r7', d: '12 Apr', y: '2016', s: 'M', type: 'Delivery', title: 'Birth of first child',
      doc: 'Dr Ngozi Eze, Obstetrician',
      c: 'Admitted in established labour at 39 weeks.',
      x: 'Normal progress of labour. Healthy baby girl, 3.2 kg, Apgar 9 and 10.',
      dx: 'Spontaneous vaginal delivery, no complications.',
      p: 'Mother and baby discharged on day 2. Routine postnatal follow-up.',
    },
    {
      id: 'r8', d: '15 Mar', y: '2010', s: 'A', type: 'Surgery', title: 'Appendicectomy',
      doc: 'Dr Segun Alade, General Surgeon',
      c: 'Pain in the right lower abdomen for 24 hours with fever.',
      x: "Tender at McBurney's point. White cell count raised.",
      dx: 'Acute appendicitis.',
      p: 'Open appendicectomy. Recovered well, discharged on day 3.',
    },
  ],
  updates: [
    {
      t: '22 Nov 2026', by: 'Amaka Okafor', role: 'Patient', org: 'CareID app', kind: 'Allergy', title: 'Ibuprofen',
      detail: 'Stomach pain and heartburn after taking ibuprofen for a headache.',
      status: 'Patient-reported, awaiting clinician review',
    },
    {
      t: '18 Nov 2026', by: 'Dr Kemi Bakare', role: 'Consultant Endocrinologist', org: HOSPITALS.A, kind: 'Diagnosis',
      title: 'Vitamin D deficiency', detail: 'Vitamin D level 14 ng/mL. Started vitamin D3 1,000 IU daily. Recheck in 3 months.',
      status: 'Confirmed by clinician',
    },
    {
      t: '18 Nov 2026', by: 'Dr Kemi Bakare', role: 'Consultant Endocrinologist', org: HOSPITALS.A, kind: 'Medication',
      title: 'Vitamin D3 1,000 IU daily', detail: 'New prescription for vitamin D deficiency.', status: 'Confirmed by clinician',
    },
  ],
  sync: [
    { s: 'A', t: '25 Nov 2026, 18:40' },
    { s: 'L', t: '24 Nov 2026, 09:15' },
    { s: 'C', t: '22 Nov 2026, 14:02' },
    { s: 'M', t: '20 Nov 2026, 11:30' },
  ],
};

export const DISCHARGE_LETTER = `Harbour General Hospital, Medical Ward 3
Patient: Amaka Okafor, ${AMAKA_ID}
Admitted 18 Jun 2026, discharged 21 Jun 2026

Diagnosis: uncomplicated P. falciparum malaria. Treated with artemether-lumefantrine. Blood glucose managed with a short insulin sliding scale given type 2 diabetes. Penicillin allergy noted.

Follow-up: repeat malaria test and full blood count in one week at Palmview Diagnostics. Diabetes review at Harbour General in October.

Dr Femi Oyelaran, Medical Registrar`;

export const STAFF: Record<string, Person> = {
  'Dr Tunde Adeyemi': {
    kind: 'Doctor', role: 'Consultant Physician', dept: 'Internal Medicine', org: HOSPITALS.B, sid: 'ICS-0457',
    lic: 'MDCN/R/34518, valid to Dec 2027', phone: '0802 555 0161', ext: 'ext. 214', email: 't.adeyemi@ikejacrest.example',
    addr: 'Outpatient Block B, Ikeja Crest Specialist Hospital, Ikeja, Lagos', access: 'Clinician: with patient consent or emergency access',
    since: 'Mar 2026', device: 'Consulting room 7 workstation, Ikeja Crest network',
  },
  'Nurse Bisi Ola': {
    kind: 'Nurse', role: 'Registered Nurse', dept: 'Patient Registration and Triage', org: HOSPITALS.A, sid: 'HGH-1182',
    lic: 'NMCN RN 205377, valid to Jun 2027', phone: '0803 555 0110', ext: 'ext. 102', email: 'b.ola@harbourgeneral.example',
    addr: 'Front Desk, Harbour General Hospital, Lagos Island', access: 'Registration: search and enrol patients', since: 'Jan 2026',
    device: 'Front desk workstation 2, Harbour General network',
  },
  'Dr Kemi Bakare': {
    kind: 'Doctor', role: 'Consultant Endocrinologist', dept: 'Diabetes and Endocrinology', org: HOSPITALS.A, sid: 'HGH-0311',
    lic: 'MDCN/R/22907, valid to Mar 2028', phone: '0806 555 0133', ext: 'ext. 330', email: 'k.bakare@harbourgeneral.example',
    addr: 'Diabetes Clinic, Harbour General Hospital, Lagos Island', access: 'Clinician: own hospital patients', since: 'Jan 2026',
    device: 'Diabetes clinic workstation, Harbour General network',
  },
  'Dr Femi Oyelaran': {
    kind: 'Doctor', role: 'Medical Registrar', dept: 'General Medicine', org: HOSPITALS.A, sid: 'HGH-0874',
    lic: 'MDCN/R/41206, valid to Sep 2027', phone: '0807 555 0148', ext: 'ext. 251', email: 'f.oyelaran@harbourgeneral.example',
    addr: 'Medical Ward 3, Harbour General Hospital, Lagos Island', access: 'Clinician: own hospital patients', since: 'Jan 2026',
    device: 'Ward 3 workstation, Harbour General network',
  },
  'Mr Yusuf Garba': {
    kind: 'Laboratory scientist', role: 'Medical Laboratory Scientist', dept: 'Haematology and Chemistry', org: HOSPITALS.L,
    sid: 'PVD-0092', lic: 'MLSCN 48813, valid to Feb 2027', phone: '0809 555 0186', ext: 'ext. 12', email: 'y.garba@palmview.example',
    addr: 'Palmview Diagnostics, Surulere, Lagos', access: 'Laboratory: send results only', since: 'Feb 2026',
    device: 'Lab bench 3, Palmview network',
  },
  'Privacy officer': {
    kind: 'Privacy officer', role: 'Data Protection Officer', dept: 'Privacy and Compliance', org: 'CareID', sid: 'CID-DPO-01',
    lic: 'Registered with the NDPC', phone: '0700 555 0100', ext: 'ext. 9', email: 'privacy@careid.example',
    addr: 'CareID operations office, Lagos', access: 'Audit review and alerts', since: 'Jan 2026', device: 'CareID compliance console',
  },
  'Harbour General system': {
    kind: 'System', role: 'System integration account', dept: 'Records sync', org: HOSPITALS.A, phone: '0700 555 0101',
    email: 'it.helpdesk@harbourgeneral.example', addr: 'IT Department, Harbour General Hospital', access: 'Sync only, cannot open files',
    device: 'Harbour General EMR adapter',
  },
  'Palmview system': {
    kind: 'System', role: 'System integration account', dept: 'Results sync', org: HOSPITALS.L, phone: '0700 555 0144',
    email: 'support@palmview.example', addr: 'Palmview Diagnostics, Surulere, Lagos', access: 'Sync only, cannot open files',
    device: 'Palmview lab system adapter',
  },
  CareID: {
    kind: 'System', role: 'CareID platform', dept: 'Security alerts', org: 'CareID', phone: '0700 555 0100',
    email: 'privacy@careid.example', addr: 'CareID operations office, Lagos', access: 'Automated alerts', device: 'CareID policy service',
  },
};

export const CLINICIANS = ['Dr Tunde Adeyemi', 'Nurse Bisi Ola', 'Dr Kemi Bakare', 'Dr Femi Oyelaran', 'Mr Yusuf Garba'];

export const SEED_AUDIT: Omit<AuditEvent, 'id'>[] = [
  { t: '25 Nov 18:40', a: 'Harbour General system', o: HOSPITALS.A, e: 'Synced 3 clinical items', p: AMAKA_ID, r: 'ok' },
  { t: '24 Nov 09:15', a: 'Palmview system', o: HOSPITALS.L, e: 'Synced 3 lab results', p: AMAKA_ID, r: 'ok' },
  { t: '11 Oct 10:02', a: 'Dr Kemi Bakare', o: HOSPITALS.A, e: 'Viewed medical file', p: AMAKA_ID, r: 'ok' },
];
