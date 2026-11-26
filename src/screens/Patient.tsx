import { useState, type FormEvent } from 'react';
import { GlassSelect } from '../components/Glass';
import { CardHead, UpdateRow, Who } from '../components/ui';
import { AMAKA_ID, CLINICIANS, DOCTOR, HOSPITALS, SCOPES, STAFF, UPDATE_KINDS } from '../data/sample';
import type { UpdateKind } from '../data/types';
import { useStore } from '../state/store';

const recorderLabel = (n: string) => `${n}, ${STAFF[n]?.role ?? ''}`;

export default function Patient() {
  const { patients, access, fileId, scope, setScope, revoke, audit, addUpdate } = useStore();
  const pa = patients[AMAKA_ID];
  const sharing = access && fileId === AMAKA_ID;
  const history = audit.filter((e) => e.p === AMAKA_ID && /Viewed|Emergency|Granted|Revoked|Fetched/.test(e.e)).slice(0, 5);

  const [by, setBy] = useState(recorderLabel(CLINICIANS[0]));
  const [kind, setKind] = useState<UpdateKind>('Diagnosis');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !detail.trim()) return setErr('Please add a title and details.');
    const name = CLINICIANS.find((n) => recorderLabel(n) === by) ?? CLINICIANS[0];
    addUpdate(name, kind, title.trim(), detail.trim());
    setMsg(`Added "${kind}: ${title.trim()}". It now shows in Amaka's medical file and app.`);
    setTitle('');
    setDetail('');
    setErr('');
  };

  return (
    <>
      <Who title="The patient stays in control">
        Amaka's phone · <b>CareID app</b>
      </Who>
      <div className="phone-wrap">
        <div className="phone" aria-label="Amaka's CareID app">
          <div className="status" aria-hidden="true"><span>9:41</span><span>CareID</span><span>100%</span></div>
          <div className="app">
            <div className="muted">Good morning</div>
            <h3>{pa.name}</h3>
            <div className="muted">{pa.id}</div>
            {sharing ? (
              <div className="share flash">
                <b>Sharing with {HOSPITALS.B}</b>
                <div className="muted">{DOCTOR} · 72 hours left</div>
                <p style={{ margin: '10px 0 0', fontWeight: 700, fontSize: 14 }}>What they can see</p>
                {SCOPES.map((s) => (
                  <label className="scope" key={s.key}>
                    <input type="checkbox" checked={scope.includes(s.key)} onChange={(e) => setScope(s.key, e.target.checked)} />
                    {s.label}
                  </label>
                ))}
                <div className="btns"><button className="btn ghost" type="button" onClick={revoke}>Stop sharing now</button></div>
              </div>
            ) : (
              <div className="empty" style={{ marginTop: 14, padding: 22 }}>
                Not sharing with anyone right now.
                <br />
                Request access at Hospital B to see it here.
              </div>
            )}

            <p style={{ margin: '18px 0 4px', fontWeight: 700, fontSize: 14 }}>Recent updates</p>
            {pa.updates.length ? pa.updates.slice(0, 3).map((u, i) => <UpdateRow key={`${u.t}-${u.title}-${i}`} u={u} />) : <div className="hist muted">No updates yet.</div>}

            <p style={{ margin: '18px 0 4px', fontWeight: 700, fontSize: 14 }}>Who has seen my file</p>
            {history.length ? (
              history.map((e) => (
                <div className="hist" key={e.id}>
                  <span>
                    {e.a}
                    <br />
                    <span className="muted">{e.e}</span>
                  </span>
                  <span className="muted" style={{ whiteSpace: 'nowrap' }}>{e.t}</span>
                </div>
              ))
            ) : (
              <div className="hist muted">No one outside your hospitals yet.</div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 20, alignContent: 'start' }}>
          <form className="card" onSubmit={submit} noValidate>
            <CardHead title="Add a patient update" sub="For nurses, doctors and other clinicians. The update appears in Amaka's medical file and app at once, signed with your name." />
            {msg ? <div className="note ok flash" style={{ margin: '0 0 6px' }}>{msg}</div> : null}
            <div className="row2">
              <GlassSelect label="Recorded by" value={by} options={CLINICIANS.map(recorderLabel)} onChange={setBy} />
              <GlassSelect label="Type of update" value={kind} options={UPDATE_KINDS} onChange={(v) => setKind(v as UpdateKind)} />
            </div>
            <label htmlFor="uTitle">Title *</label>
            <input id="uTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Asthma, Sulfa drugs, Amlodipine 5 mg" autoComplete="off" />
            <label htmlFor="uDetail">Details *</label>
            <textarea id="uDetail" rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="What was found and what was done" />
            <div className="err" role="alert">{err}</div>
            <div className="btns"><button className="btn" type="submit">Add to medical file</button></div>
          </form>

          <div className="explain card">
            <h2>What Amaka controls</h2>
            <ol>
              <li><b>Who</b> can open her file: one named hospital and clinician at a time.</li>
              <li><b>What</b> they see. Untick any section and it disappears from the doctor's screen at once.</li>
              <li><b>How long</b> access lasts. It closes on its own.</li>
              <li>She can <b>stop sharing at any time</b> and see every view in her history.</li>
            </ol>
            <div className="note warn">No smartphone? The same controls work by SMS code or at the front desk with her CareID card.</div>
          </div>
        </div>
      </div>
    </>
  );
}
