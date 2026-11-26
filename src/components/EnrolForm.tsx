import { useState, type ChangeEvent, type FormEvent } from 'react';
import { BLOOD_GROUPS, GENOTYPES, STATES } from '../data/sample';
import { parseDob, useStore, type EnrolInput } from '../state/store';
import { GlassDialog, GlassSelect } from './Glass';

const empty = (first = '', last = ''): EnrolInput => ({
  first, last, sex: '', dob: '', nin: '', phone: '', email: '', address: '', state: '', lga: '',
  kinName: '', kinRelation: '', kinPhone: '', blood: 'Unknown', genotype: 'Unknown', allergies: '', conditions: '', photo: null,
});

/** Shrinks an uploaded photo so the demo stays fast (max 480 px on the long side). */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(fr.error);
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Not an image'));
      img.onload = () => {
        const k = Math.min(1, 480 / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k);
        cv.height = Math.round(img.height * k);
        cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  });
}

// <input type="date"> gives YYYY-MM-DD; the store expects DD/MM/YYYY.
const toDmy = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '');

/** The form remounts each time it opens, so it starts fresh with the searched name pre-filled. */
function Form({ prefill, onClose }: { prefill: string; onClose: () => void }) {
  const { enrol } = useStore();
  const parts = prefill.trim().split(/\s+/);
  const [f, setF] = useState<EnrolInput>(() => empty(parts[0] ?? '', parts.slice(1).join(' ')));
  const [dobIso, setDobIso] = useState('');
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');

  const set = (k: keyof EnrolInput) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const inp = (k: keyof EnrolInput) => ({ value: String(f[k] ?? ''), onChange: (e: ChangeEvent<HTMLInputElement>) => set(k)(e.target.value) });

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const photo = await readPhoto(file);
      setF((x) => ({ ...x, photo }));
    } catch {
      setErr('That file could not be read as a photo. Try a JPG or PNG.');
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = { ...f, dob: toDmy(dobIso) };
    const need: [keyof EnrolInput, string][] = [
      ['first', 'first name'], ['last', 'surname'], ['sex', 'sex'], ['dob', 'date of birth'], ['phone', 'phone'],
      ['address', 'address'], ['state', 'state'], ['kinName', 'next of kin name'], ['kinPhone', 'next of kin phone'],
    ];
    const missing = need.filter(([k]) => !String(input[k] ?? '').trim());
    if (missing.length) return setErr(`Please add: ${missing.map((m) => m[1]).join(', ')}.`);
    if (!parseDob(input.dob)) return setErr('Enter a real date of birth that is not in the future.');
    if (input.phone.replace(/\D/g, '').length < 10) return setErr('Phone number looks too short.');
    if (input.nin.trim() && !/^\d{11}$/.test(input.nin.trim())) return setErr('NIN must be 11 digits, or leave it blank.');
    if (!consent) return setErr('The patient must agree before a CareID can be issued.');
    enrol(input);
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate>
      <p className="muted" style={{ margin: 0 }}>Fields marked * are required. NIN is checked with NIMC and not stored.</p>

      <fieldset>
        <legend>Personal details</legend>
        <div className="upl">
          <div className="photo">{f.photo ? <img src={f.photo} alt="Patient photo preview" /> : 'No photo yet'}</div>
          <div>
            <label className="btn alt sm" htmlFor="ePhoto" style={{ margin: 0 }}>
              {f.photo ? 'Change photo' : 'Upload patient photo'}
            </label>
            <input type="file" id="ePhoto" accept="image/*" onChange={onPhoto} />
            <div className="muted" style={{ marginTop: 6 }}>Lets staff confirm identity at every visit.</div>
          </div>
        </div>
        <div className="row2">
          <div><label htmlFor="eFirst">First name *</label><input id="eFirst" autoComplete="off" autoFocus {...inp('first')} /></div>
          <div><label htmlFor="eLast">Surname *</label><input id="eLast" autoComplete="off" {...inp('last')} /></div>
        </div>
        <div className="row3">
          <GlassSelect label="Sex *" value={f.sex} options={['Female', 'Male']} onChange={set('sex')} />
          <div><label htmlFor="eDob">Date of birth *</label><input id="eDob" type="date" max="2026-11-26" value={dobIso} onChange={(e) => setDobIso(e.target.value)} /></div>
          <div><label htmlFor="eNin">NIN</label><input id="eNin" inputMode="numeric" maxLength={11} placeholder="11 digits" {...inp('nin')} /></div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Contact</legend>
        <div className="row2">
          <div><label htmlFor="ePhone">Phone *</label><input id="ePhone" type="tel" placeholder="0803 555 0100" {...inp('phone')} /></div>
          <div><label htmlFor="eEmail">Email</label><input id="eEmail" type="email" {...inp('email')} /></div>
        </div>
        <label htmlFor="eAddr">Home address *</label>
        <input id="eAddr" placeholder="Street, area" {...inp('address')} />
        <div className="row2">
          <GlassSelect label="State *" value={f.state} options={STATES} onChange={set('state')} />
          <div><label htmlFor="eLga">LGA</label><input id="eLga" {...inp('lga')} /></div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Next of kin</legend>
        <div className="row3">
          <div><label htmlFor="eKin">Full name *</label><input id="eKin" {...inp('kinName')} /></div>
          <div><label htmlFor="eRel">Relationship</label><input id="eRel" placeholder="e.g. Sister" {...inp('kinRelation')} /></div>
          <div><label htmlFor="eKinPh">Phone *</label><input id="eKinPh" type="tel" {...inp('kinPhone')} /></div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Health basics</legend>
        <div className="row2">
          <GlassSelect label="Blood group" value={f.blood} options={BLOOD_GROUPS} onChange={set('blood')} />
          <GlassSelect label="Genotype" value={f.genotype} options={GENOTYPES} onChange={set('genotype')} />
        </div>
        <label htmlFor="eAllergy">Known allergies</label>
        <input id="eAllergy" placeholder="e.g. Sulfa drugs, or none" {...inp('allergies')} />
        <label htmlFor="eCond">Long-term conditions</label>
        <input id="eCond" placeholder="e.g. Asthma, or none" {...inp('conditions')} />
      </fieldset>

      <fieldset>
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>The patient agrees to CareID storing their identity and a summary, and understands every access is logged and they control sharing. *</span>
        </label>
      </fieldset>

      <div className="err" role="alert">{err}</div>
      <div className="btns">
        <button className="btn" type="submit">Issue CareID</button>
        <button className="btn ghost" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

export function EnrolForm({ open, onClose, prefill }: { open: boolean; onClose: () => void; prefill: string }) {
  return (
    <GlassDialog open={open} onClose={onClose} title="Enrol new patient">
      <Form prefill={prefill} onClose={onClose} />
    </GlassDialog>
  );
}
