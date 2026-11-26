import type { Patient } from '../data/types';

/** Decorative QR-style code drawn from the CareID number (demo only, not scannable). */
function qrCells(seed: string): string {
  let s = 0;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
  s = s || 7;
  const cells: string[] = [];
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      s = (s * 16807) % 2147483647;
      if (!inFinder && s / 2147483647 > 0.52) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  return cells.join('');
}

function QR({ seed }: { seed: string }) {
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="#111" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#111" />
    </g>
  );
  return (
    <svg viewBox="0 0 21 21" aria-hidden="true" shapeRendering="crispEdges">
      <path d={qrCells(seed)} fill="#111" />
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </svg>
  );
}

export function CareIDCard({ p }: { p: Patient }) {
  return (
    <div className="idcard" role="img" aria-label={`CareID card for ${p.name}, number ${p.id}`}>
      <div className="l">CareID</div>
      <div className="meta">Nigeria patient health identifier</div>
      <div className="num">{p.id}</div>
      <div className="nm">{p.name}</div>
      <div className="meta">{p.dob ? `Born ${p.dob}` : 'Date of birth not recorded'} · Issued at Harbour General</div>
      <div className="qr">
        <QR seed={p.id} />
      </div>
    </div>
  );
}
