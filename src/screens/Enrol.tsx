import { useState } from 'react';
import { CareIDCard } from '../components/CareIDCard';
import { EnrolForm } from '../components/EnrolForm';
import { PatientPhoto } from '../components/People';
import { CardHead, Who } from '../components/ui';
import { HOSPITALS, NURSE } from '../data/sample';
import { findPatient, useStore } from '../state/store';

export default function Enrol() {
  const { patients, search, searched, searchQuery, enrolled } = useStore();
  const [q, setQ] = useState(searchQuery);
  const [formOpen, setFormOpen] = useState(false);
  const hit = searched ? findPatient(patients, searchQuery) : null;
  const openForm = () => setFormOpen(true);

  let right;
  if (enrolled)
    right = (
      <div className="card">
        <CardHead title="CareID issued" sub="Card printed and SMS sent. Records from any connected hospital can now be linked to this ID." />
        <CareIDCard p={enrolled} />
        <div className="note ok">Duplicate check passed. No other record matched above 60%.</div>
        <div className="btns">
          <button className="btn alt" type="button" onClick={openForm}>Enrol another patient</button>
          <a className="btn" href="#request">Look up at Hospital B</a>
        </div>
      </div>
    );
  else if (!searched)
    right = (
      <div className="card">
        <CardHead title="Registry results" sub="CareID searches before enrolling, so one patient never ends up with two files." />
        <div className="empty">
          Search by name, phone or CareID.
          <br />
          <br />
          Try <b>Amaka Okafor</b> to find an existing patient, or press <b>Enrol new patient</b> to register someone new.
        </div>
      </div>
    );
  else if (hit)
    right = (
      <div className="card">
        <CardHead title="Existing patient found" sub="This person already has a CareID, so no new file is created." />
        <div className="match">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <PatientPhoto p={hit} small />
            <div>
              <b>{hit.name}</b>
              <div className="muted">{hit.id} · {hit.sex} · {hit.dob} · {hit.phone}</div>
              <div className="muted">{hit.nin ? 'NIN verified · ' : ''}Records at {new Set(hit.reports.map((r) => r.s)).size} facilities</div>
            </div>
          </div>
          <div className="score">96%</div>
        </div>
        <CareIDCard p={hit} />
        <div className="next">
          <a className="btn" href="#request">Continue to Hospital B</a>
        </div>
      </div>
    );
  else
    right = (
      <div className="card">
        <CardHead title="No match found" sub={`No record scored above the 60% review threshold for “${searchQuery}”. It is safe to enrol.`} />
        <div className="empty">
          This patient is not in the CareID registry yet.
          <br />
          <br />
          <button className="btn" type="button" onClick={openForm}>Enrol new patient</button>
        </div>
      </div>
    );

  return (
    <>
      <Who title="Find or enrol a patient">
        Signed in as <b>{NURSE}</b>, front desk, {HOSPITALS.A}
      </Who>
      <div className="grid">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            search(q);
          }}
        >
          <CardHead title="Patient search" sub="Always search first. Enrol only if the patient is not found." />
          <label htmlFor="sq">Name, phone number or CareID</label>
          <input id="sq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Amaka Okafor" autoComplete="off" />
          <div className="btns">
            <button className="btn" type="submit">Search registry</button>
            <button className="btn alt" type="button" onClick={openForm}>Enrol new patient</button>
          </div>
          <p className="muted" style={{ marginTop: 14 }}>NIN is optional. Children, newborns and people without ID can still be enrolled.</p>
        </form>
        {right}
      </div>
      <EnrolForm open={formOpen} onClose={() => setFormOpen(false)} prefill={searched && !hit ? searchQuery : ''} />
    </>
  );
}
