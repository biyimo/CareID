import { useState } from 'react';
import { GlassDialog, GlassSelect } from '../components/Glass';
import { PatientPhoto } from '../components/People';
import { CardHead, Pill, Who } from '../components/ui';
import { DOCTOR, HOSPITALS, PURPOSES } from '../data/sample';
import { go } from '../router';
import { useStore } from '../state/store';

export default function Request() {
  const { patients, lookup, purpose: savedPurpose, requestAccess, startEmergency, access, emergency } = useStore();
  const [cid, setCid] = useState(lookup);
  const [purpose, setPurpose] = useState(savedPurpose);
  const [notFound, setNotFound] = useState(false);
  const [glassOpen, setGlassOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonErr, setReasonErr] = useState('');
  const p = patients[cid.trim().toUpperCase()];

  const confirmEmergency = () => {
    if (reason.trim().length < 8) return setReasonErr('Please give a clinical reason of a few words.');
    startEmergency(cid, reason.trim());
    setGlassOpen(false);
    setReason('');
    setReasonErr('');
    go('file');
  };

  return (
    <>
      <Who title="Pull up a patient's medical file">
        Signed in as <b>{DOCTOR}</b>, {HOSPITALS.B}
      </Who>
      <div className="grid">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            if (requestAccess(cid, purpose)) go('file');
            else setNotFound(true);
          }}
        >
          <CardHead title="CareID lookup" sub="Scan the patient's card or type the CareID number." />
          <label htmlFor="cid">CareID number</label>
          <input id="cid" value={cid} onChange={(e) => setCid(e.target.value)} autoComplete="off" spellCheck={false} />
          <GlassSelect label="Purpose of access" value={purpose} options={PURPOSES} onChange={setPurpose} />
          <div className="btns">
            <button className="btn" type="submit">Request access</button>
            <button className="btn warn" type="button" disabled={emergency} onClick={() => setGlassOpen(true)}>Emergency access</button>
          </div>
          <p className="muted" style={{ marginTop: 14 }}>Emergency access is for when the patient cannot consent. It needs a reason and is always reviewed.</p>
        </form>

        <div className="card">
          <CardHead title={p ? 'Patient found' : 'Waiting for a CareID'} sub={p ? 'Identity confirmed against the CareID registry.' : 'Enter a valid CareID to see who it belongs to.'} />
          {p ? (
            <div className="match">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <PatientPhoto p={p} small />
                <div>
                  <b>{p.name}</b>
                  <div className="muted">{p.id} · {p.sex}{p.age !== null ? ` · ${p.age} years` : ''}</div>
                </div>
              </div>
              {p.nin ? <Pill label="NIN verified" /> : null}
            </div>
          ) : null}
          {emergency ? (
            <div className="note bad"><b>Emergency access active</b> for 4 hours. Summary only. The privacy officer has been alerted.</div>
          ) : access ? (
            <div className="note ok"><b>Access granted.</b> The patient confirmed with her CareID card and SMS code.</div>
          ) : (
            <div className="note">Press <b>Request access</b> to pull up the patient's full medical file from every hospital they have visited.</div>
          )}
          {access || emergency ? (
            <div className="next"><a className="btn" href="#file">Open medical file</a></div>
          ) : null}
          <div className="note warn">In the live system the patient confirms access with a card tap or SMS code. This demo approves instantly.</div>
        </div>
      </div>

      <GlassDialog open={notFound} onClose={() => setNotFound(false)} title="No patient with that CareID">
        <p className="muted">Check the number or scan the card. Failed lookups are logged.</p>
        <div className="btns"><button className="btn" type="button" onClick={() => setNotFound(false)} autoFocus>OK</button></div>
      </GlassDialog>

      <GlassDialog open={glassOpen} onClose={() => setGlassOpen(false)} title="Emergency access">
        <p className="muted" style={{ margin: 0 }}>
          Use only when the patient cannot consent and delay could cause harm. You will see allergies, medicines and diagnoses for 4 hours. The privacy officer is alerted now and every view is reviewed.
        </p>
        <label htmlFor="gReason">Clinical reason *</label>
        <textarea id="gReason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Unconscious on arrival after road accident" autoFocus />
        <div className="err" role="alert">{reasonErr}</div>
        <div className="btns">
          <button className="btn warn" type="button" onClick={confirmEmergency}>Confirm emergency access</button>
          <button className="btn ghost" type="button" onClick={() => setGlassOpen(false)}>Cancel</button>
        </div>
      </GlassDialog>
    </>
  );
}
