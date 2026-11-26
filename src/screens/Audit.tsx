import { useState } from 'react';
import { GlassDialog } from '../components/Glass';
import { Avatar } from '../components/People';
import { Pill, ResultPill, Who } from '../components/ui';
import { AMAKA_ID, STAFF } from '../data/sample';
import type { AuditEvent } from '../data/types';
import { useStore } from '../state/store';

type Filter = 'all' | 'views' | 'consent' | 'glass';
const FILTERS: [Filter, string][] = [['all', 'All events'], ['views', 'File views'], ['consent', 'Consent'], ['glass', 'Emergency']];

function Row({ k, v, href }: { k: string; v?: string; href?: string }) {
  if (!v) return null;
  return (
    <>
      <dt>{k}</dt>
      <dd>{href ? <a href={href}>{v}</a> : v}</dd>
    </>
  );
}

export default function Audit() {
  const { audit, personOf, flag } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [sel, setSel] = useState<AuditEvent | null>(null);
  const [copied, setCopied] = useState('');
  const [flagged, setFlagged] = useState<number[]>([]);

  const rows = audit.filter(
    (e) =>
      filter === 'all' ||
      (filter === 'glass' && e.r === 'glass') ||
      (filter === 'views' && /Viewed|Fetched/.test(e.e)) ||
      (filter === 'consent' && /Granted|Revoked|Requested|Changed/.test(e.e)),
  );
  const last = audit.find(
    (e) => e.p === AMAKA_ID && STAFF[e.a] && !['System', 'Privacy officer'].includes(STAFF[e.a].kind) && /Viewed|Fetched|Emergency|Added|Requested/.test(e.e),
  );

  const open = (e: AuditEvent) => {
    setCopied('');
    setSel(e);
  };
  const s = sel ? personOf(sel.a) : null;
  const isPerson = !!s && !['System', 'Unknown'].includes(s.kind);

  const copy = async () => {
    if (!sel || !s) return;
    const txt = `${sel.a}, ${s.role}${s.org ? `, ${s.org}` : ''}\nPhone: ${s.phone ?? ''}${s.ext ? ` (${s.ext})` : ''}\nEmail: ${s.email ?? ''}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied('Copied');
    } catch {
      setCopied('Copy not available');
    }
  };

  return (
    <>
      <Who title="Every access is recorded">
        Signed in as <b>Privacy officer</b>, CareID
      </Who>

      {last ? (
        <div className="card last">
          <div className="pp">
            <Avatar name={last.a} size={56} />
            <div>
              <div className="muted">Last opened Amaka Okafor's records · {last.t}</div>
              <b style={{ fontSize: 18 }}>{last.a}</b>
              <div className="muted">{STAFF[last.a].role}, {STAFF[last.a].org}</div>
              <div className="muted">{STAFF[last.a].phone} · {STAFF[last.a].email}</div>
            </div>
          </div>
          <button className="btn" type="button" onClick={() => open(last)}>View full details</button>
        </div>
      ) : null}

      <div className="card">
        <div className="filters" role="group" aria-label="Filter events">
          {FILTERS.map(([k, l]) => (
            <button key={k} type="button" className={k === filter ? 'on' : undefined} aria-pressed={k === filter} onClick={() => setFilter(k)}>
              {l}
            </button>
          ))}
        </div>
        <div className="scroll">
          <table className="stack">
            <thead>
              <tr><th>Time</th><th>Who</th><th>Organisation</th><th>Event</th><th>Patient</th><th>Result</th></tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((e) => (
                  <tr
                    key={e.id}
                    className={`click${e.r === 'glass' ? ' glass' : e.r === 'no' ? ' deny' : ''}`}
                    tabIndex={0}
                    title="See who this was"
                    onClick={() => open(e)}
                    onKeyDown={(k) => {
                      if (k.key === 'Enter' || k.key === ' ') {
                        k.preventDefault();
                        open(e);
                      }
                    }}
                  >
                    <td data-l="Time" className="t">{e.t}</td>
                    <td data-l="Who">{e.a}</td>
                    <td data-l="Organisation">{e.o}</td>
                    <td data-l="Event">{e.e}</td>
                    <td data-l="Patient" className="t">{e.p}</td>
                    <td data-l="Result"><ResultPill r={e.r} /></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="muted">No events of this kind yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ margin: '14px 0 0' }}>
          Logs are write-once and kept for at least 6 years. Emergency access is reviewed within 48 hours. Select any row to see who it was and how to reach them.
        </p>
      </div>

      <GlassDialog open={!!sel} onClose={() => setSel(null)}>
        {sel && s ? (
          <>
            <div className="prof">
              <Avatar name={sel.a} person={s} size={64} />
              <div>
                <h3>{sel.a}</h3>
                <div className="muted">{s.role}{s.org ? `, ${s.org}` : ''}</div>
                {s.lic ? <Pill label="Licence verified" /> : s.kind === 'Patient' ? <Pill label="Record owner" /> : <Pill label="System account" tone="wait" />}
              </div>
            </div>
            <dl className="pdl">
              <Row k="Occupation" v={s.kind === 'System' ? 'Automated system' : s.kind} />
              <Row k="Department" v={s.dept} />
              <Row k="Staff ID" v={s.sid} />
              <Row k="Licence" v={s.lic} />
              <Row k={isPerson ? 'Phone' : 'Support line'} v={s.phone ? `${s.phone}${s.ext ? ` · ${s.ext}` : ''}` : undefined} href={s.phone ? `tel:${s.phone.replace(/\s/g, '')}` : undefined} />
              <Row k="Email" v={s.email} href={s.email?.includes('@') ? `mailto:${s.email}` : undefined} />
              <Row k={s.kind === 'Patient' ? 'Address' : 'Work address'} v={s.addr} />
              <Row k="Access level" v={s.access} />
              <Row k="On CareID since" v={s.since} />
            </dl>

            <h4>This entry</h4>
            <dl className="pdl" style={{ marginTop: 6 }}>
              <Row k="Time" v={sel.t} />
              <Row k="Event" v={sel.e} />
              <Row k="Patient" v={sel.p} />
              <Row k="Device" v={s.device} />
            </dl>

            <h4>Recent activity by {sel.a}</h4>
            {audit.filter((x) => x.a === sel.a).slice(0, 5).map((x) => (
              <div className="mini" key={x.id}>
                <span>{x.e}</span>
                <span className="muted" style={{ whiteSpace: 'nowrap' }}>{x.t}</span>
              </div>
            ))}

            <div className="btns">
              {s.phone ? <button className="btn alt" type="button" onClick={copy}>{copied || 'Copy contact details'}</button> : null}
              {isPerson && s.kind !== 'Patient' ? (
                <button
                  className="btn warn"
                  type="button"
                  disabled={flagged.includes(sel.id)}
                  onClick={() => {
                    flag(sel);
                    setFlagged((f) => [...f, sel.id]);
                  }}
                >
                  {flagged.includes(sel.id) ? 'Flagged for review' : 'Flag for review'}
                </button>
              ) : null}
              <button className="btn ghost" type="button" onClick={() => setSel(null)}>Close</button>
            </div>
          </>
        ) : null}
      </GlassDialog>
    </>
  );
}
