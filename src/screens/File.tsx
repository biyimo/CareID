import { useEffect, useState, type ReactNode } from 'react';
import { GlassDialog } from '../components/Glass';
import { PatientPhoto } from '../components/People';
import { CardHead, Pill, Src, UpdateRow, Who } from '../components/ui';
import { DISCHARGE_LETTER, DOCTOR, HOSPITALS } from '../data/sample';
import type { HistoryItem, HospitalCode, Scope } from '../data/types';
import { useStore } from '../state/store';

function HistoryList({ items }: { items: HistoryItem[] }) {
  if (!items.length) return <div className="locked">None recorded</div>;
  return (
    <>
      {items.map((i, n) => (
        <div className="item" key={`${i.w}-${n}`}>
          <div>
            <span className="what">{i.w}</span> <span className="muted">{i.d}</span>
          </div>
          <Src s={i.s} t={i.t} />
        </div>
      ))}
    </>
  );
}

export default function File() {
  const { patients, fileId, access, emergency, emergencyReason, purpose, canSee, logView, fetchDocument } = useStore();
  const [filter, setFilter] = useState<HospitalCode | 'all'>('all');
  const [openIds, setOpenIds] = useState<string[] | null>(null);
  const [docOpen, setDocOpen] = useState(false);

  useEffect(() => {
    logView();
  }, [logView]);

  const p = fileId && (access || emergency) ? patients[fileId] : null;
  const who = (
    <Who title="Patient medical file">
      Signed in as <b>{DOCTOR}</b>, {HOSPITALS.B}
    </Who>
  );
  if (!p)
    return (
      <>
        {who}
        <div className="card">
          <div className="empty">
            No file open. Enter a CareID and press <b>Request access</b> first.
            <br />
            <br />
            <a className="btn" href="#request">Go to step 2</a>
          </div>
        </div>
      </>
    );

  const facilities = Array.from(new Set(p.reports.map((r) => r.s)));
  const reports = p.reports.filter((r) => filter === 'all' || r.s === filter);
  const opened = openIds ?? (p.reports[0] ? [p.reports[0].id] : []);
  const lock = <div className="locked">{emergency ? 'Not included in emergency access' : 'Not shared by the patient'}</div>;
  const sec = (title: string, scope: Scope, body: ReactNode) => (
    <div className="sec">
      <h4>{title}</h4>
      {canSee(scope) ? body : lock}
    </div>
  );

  return (
    <>
      {who}
      {emergency ? (
        <div className="banner">
          <span>Emergency access · {emergencyReason}</span>
          <span>Expires in 4 h · under review</span>
        </div>
      ) : (
        <div className="consent">
          <span>
            <b>Shared by the patient</b> for {purpose.toLowerCase()} · 72 hours
          </span>
          <span className="muted">Every view is logged</span>
        </div>
      )}

      <div className="card">
        <div className="phead">
          <div className="pwrap">
            <PatientPhoto p={p} />
            <div>
              <div className="pn">{p.name}</div>
              <div className="muted">{p.id} · {p.sex}{p.age !== null ? ` · ${p.age} years` : ''}</div>
              <div className="alerts">
                {p.allergies.map((a, i) => <Pill key={`a${i}`} label={`Allergy: ${a.w}`} tone="no" big />)}
                {p.problems.filter((x) => /Active/.test(x.d)).map((x, i) => <Pill key={`p${i}`} label={x.w} tone="wait" big />)}
              </div>
            </div>
          </div>
          {p.nin ? <Pill label="NIN verified" big /> : <Pill label="NIN not provided" tone="wait" big />}
        </div>
        <div className="facts">
          <div><span>Date of birth</span>{p.dob || 'Not recorded'}</div>
          <div><span>Blood group · genotype</span>{p.blood || 'Unknown'} · {p.genotype || 'Unknown'}</div>
          <div><span>Phone</span>{p.phone}</div>
          <div><span>Next of kin</span>{p.nok || 'Not recorded'}</div>
          <div><span>Address</span>{p.address || 'Not recorded'}</div>
        </div>
      </div>

      {facilities.length ? (
        <div className="facil" aria-label="Connected hospitals">
          {p.sync.map((s) => {
            const n = p.reports.filter((r) => r.s === s.s).length;
            return (
              <div key={s.s}>
                <span className="lamp" />
                <b>{HOSPITALS[s.s]}</b>
                {n} {n === 1 ? 'report' : 'reports'} · synced {s.t}
              </div>
            );
          })}
          <div>
            <span className="lamp grey" />
            <b>{HOSPITALS.B}</b>Connected · no records yet
          </div>
        </div>
      ) : (
        <div className="note" style={{ margin: '18px 0' }}>No hospital records yet. Reports will appear here as soon as any connected hospital treats this patient.</div>
      )}

      {canSee('summary') && p.updates.length ? (
        <div className="card" style={{ marginBottom: 20 }}>
          <CardHead title="Recent updates" sub="Latest changes from clinicians and the patient." />
          {p.updates.slice(0, 4).map((u, i) => <UpdateRow key={`${u.t}-${u.title}-${i}`} u={u} />)}
        </div>
      ) : null}

      <div className="file">
        <div className="card">
          <CardHead title="Medical history" sub="Combined from every hospital, newest first." />
          {sec('Allergies', 'summary', <HistoryList items={p.allergies} />)}
          {sec('Current medicines', 'summary', <HistoryList items={p.meds} />)}
          {sec('Diagnoses', 'summary', <HistoryList items={p.problems} />)}
          {sec('Surgical history', 'reports', <HistoryList items={p.surgery} />)}
          {p.sex === 'Female' ? sec('Pregnancy and births', 'reports', <HistoryList items={p.obstetric} />) : null}
          {sec('Immunisations', 'reports', <HistoryList items={p.immun} />)}
          {sec(
            'Family and social history',
            'reports',
            <>
              {p.family.map((f) => (
                <div className="item" key={f.w}>
                  <span className="what">{f.w}</span> <span className="muted">{f.d}</span>
                </div>
              ))}
              <div className="item muted">{p.social || 'Not recorded'}</div>
            </>,
          )}
        </div>

        <div>
          <div className="card">
            <CardHead title="Doctors' reports" sub={`${p.reports.length} ${p.reports.length === 1 ? 'visit' : 'visits'} across ${facilities.length} ${facilities.length === 1 ? 'hospital' : 'hospitals'}. Tap a visit to read the full report.`} />
            {!facilities.length ? (
              <div className="locked">No reports yet</div>
            ) : !canSee('reports') ? (
              lock
            ) : (
              <>
                <div className="filters" role="group" aria-label="Filter by hospital">
                  {([['all', 'All hospitals'], ...facilities.map((f) => [f, HOSPITALS[f]])] as [HospitalCode | 'all', string][]).map(([k, l]) => (
                    <button key={k} type="button" className={k === filter ? 'on' : undefined} aria-pressed={k === filter} onClick={() => setFilter(k)}>
                      {l}
                    </button>
                  ))}
                </div>
                {reports.map((r) => (
                  <details
                    key={r.id}
                    className="rep"
                    open={opened.includes(r.id)}
                    onToggle={(e) => {
                      const isOpen = e.currentTarget.open;
                      setOpenIds((cur) => {
                        const base = cur ?? opened;
                        if (isOpen === base.includes(r.id)) return cur;
                        return isOpen ? [...base, r.id] : base.filter((x) => x !== r.id);
                      });
                    }}
                  >
                    <summary>
                      <span className="date">
                        {r.d}
                        <small>{r.y}</small>
                      </span>
                      <span>
                        <span className="rt">{r.title}</span>
                        <br />
                        <Src s={r.s} t={r.type} />
                      </span>
                      <span className="chev" aria-hidden="true">›</span>
                    </summary>
                    <div className="rbody">
                      <dl>
                        <dt>Presenting complaint</dt><dd>{r.c}</dd>
                        <dt>Findings</dt><dd>{r.x}</dd>
                        <dt>Diagnosis</dt><dd>{r.dx}</dd>
                        <dt>Plan</dt><dd>{r.p}</dd>
                      </dl>
                      <div className="sign">Signed by {r.doc} · {HOSPITALS[r.s]}</div>
                      {r.docRef ? (
                        <div className="btns" style={{ marginTop: 10 }}>
                          <button
                            className="btn ghost sm"
                            type="button"
                            style={{ flex: '0 1 auto' }}
                            onClick={() => {
                              fetchDocument();
                              setDocOpen(true);
                            }}
                          >
                            Fetch discharge letter from source
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </details>
                ))}
              </>
            )}
          </div>

          <div className="card" style={{ marginTop: 20 }}>
            <CardHead title="Lab results" sub="Flagged results are outside the reference range." />
            {!p.labs.length ? (
              <div className="locked">No results yet</div>
            ) : !canSee('labs') ? (
              lock
            ) : (
              <div className="scroll">
                <table className="stack">
                  <thead>
                    <tr><th>Test</th><th>Result</th><th>Reference</th><th>Source</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {p.labs.map((l, i) => (
                      <tr key={`${l.w}-${i}`}>
                        <td data-l="Test"><b>{l.w}</b></td>
                        <td data-l="Result">{l.v} {l.high ? <Pill label="High" tone="no" /> : null}</td>
                        <td data-l="Reference" className="muted">{l.ref || '—'}</td>
                        <td data-l="Source">{HOSPITALS[l.s]}</td>
                        <td data-l="Date" className="t">{l.t}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="muted" style={{ marginTop: 14 }}>Each item shows the hospital it came from. A blank section means not shared or not yet synced, never "no history".</p>

      <GlassDialog open={docOpen} onClose={() => setDocOpen(false)} title="Discharge letter">
        <p className="muted" style={{ margin: 0 }}>Fetched live from {HOSPITALS.A}. Not stored by CareID.</p>
        <div className="doc" style={{ whiteSpace: 'pre-line' }}>{DISCHARGE_LETTER}</div>
        <div className="btns"><button className="btn" type="button" onClick={() => setDocOpen(false)} autoFocus>Close</button></div>
      </GlassDialog>
    </>
  );
}
