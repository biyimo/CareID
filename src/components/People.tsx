import type { Patient, Person } from '../data/types';

const COLORS = ['#0a6b47', '#c8432b', '#2f5d8a', '#8a5a00', '#6b3f8a', '#1f7a7a'];

export const initials = (n: string) =>
  n
    .replace(/^(Dr|Mr|Mrs|Ms|Nurse)\s+/, '')
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Illustrated portrait for the fictional demo patient (not a real person). */
export function Portrait() {
  return (
    <svg viewBox="0 0 120 140" role="img" aria-label="Photo of Amaka Okafor" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe9dc" />
          <stop offset="1" stopColor="#9fd1b8" />
        </linearGradient>
      </defs>
      <rect width="120" height="140" fill="url(#pbg)" />
      <path d="M8 140c4-26 26-38 52-38s48 12 52 38z" fill="#0a6b47" />
      <path d="M44 104l16 18 16-18" fill="#f2c062" />
      <rect x="51" y="82" width="18" height="22" rx="6" fill="#6e4127" />
      <ellipse cx="60" cy="66" rx="22" ry="26" fill="#8a5434" />
      <ellipse cx="38" cy="70" rx="4" ry="6" fill="#7a4a2d" />
      <ellipse cx="82" cy="70" rx="4" ry="6" fill="#7a4a2d" />
      <circle cx="38" cy="79" r="2.4" fill="#f2c062" />
      <circle cx="82" cy="79" r="2.4" fill="#f2c062" />
      <path d="M34 60c-4-26 14-38 28-37 20 0 30 14 24 37-6-11-14-16-26-16s-20 5-26 16z" fill="#c8432b" />
      <path d="M40 34c10-14 34-16 44-2 6 9-4 12-12 6-8-6-20-6-32-4z" fill="#e05a40" />
      <path d="M36 50c14-6 34-6 48 0" stroke="#a6321e" strokeWidth="2.5" fill="none" />
      <ellipse cx="51" cy="68" rx="2.6" ry="3" fill="#2a1a10" />
      <ellipse cx="69" cy="68" rx="2.6" ry="3" fill="#2a1a10" />
      <path d="M47 62q4-2 8 0M65 62q4-2 8 0" stroke="#3a2416" strokeWidth="1.6" fill="none" />
      <path d="M58 72q2 4 4 0" stroke="#5c3520" strokeWidth="1.6" fill="none" />
      <path d="M52 81q8 5 16 0" stroke="#4a2414" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Patient photo: uploaded image, the demo portrait, or initials. */
export function PatientPhoto({ p, small }: { p: Patient; small?: boolean }) {
  return (
    <div className={`photo${small ? ' mphoto' : ''}`}>
      {p.photo ? (
        <img src={p.photo} alt={`Photo of ${p.name}`} />
      ) : p.portrait ? (
        <Portrait />
      ) : (
        <span className="ini" style={{ fontSize: small ? 16 : 32 }}>
          {initials(p.name)}
        </span>
      )}
    </div>
  );
}

/** Round avatar for staff and patients in the audit log. */
export function Avatar({ name, person, size = 44 }: { name: string; person?: Person; size?: number }) {
  const pt = person?.patient;
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return (
    <span className="av" style={{ width: size, height: size, fontSize: size * 0.36, background: pt ? 'var(--green2)' : COLORS[h % COLORS.length] }} aria-hidden="true">
      {pt?.photo ? <img src={pt.photo} alt="" /> : pt?.portrait ? <Portrait /> : initials(name)}
    </span>
  );
}
