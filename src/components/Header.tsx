import type { Route } from '../router';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { LogoMark, MoonIcon, SunIcon } from './Icons';

const TABS: { r: Route; full: string; short: string }[] = [
  { r: 'enrol', full: 'Enrol at Hospital A', short: 'Enrol' },
  { r: 'request', full: 'Request at Hospital B', short: 'Request' },
  { r: 'file', full: 'Patient medical file', short: 'File' },
  { r: 'patient', full: "Patient's app", short: 'Patient' },
  { r: 'audit', full: 'Audit log', short: 'Audit' },
];

/** Green header: logo, one light/dark switch, restart and the five demo steps. Stays green in both modes. */
export function Header({ route }: { route: Route }) {
  const { mode, toggle } = useTheme();
  const { reset } = useStore();
  const dark = mode === 'dark';
  return (
    <header>
      <div className="top">
        <div className="logo">
          <LogoMark />
          <div>
            CareID
            <div className="tag">Pilot demo · Lagos</div>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="theme-btn" onClick={toggle} role="switch" aria-checked={dark} aria-label="Dark mode">
            <span className="ic">{dark ? <MoonIcon /> : <SunIcon />}</span>
            <span className="lb">{dark ? 'Dark mode' : 'Light mode'}</span>
          </button>
          <button
            type="button"
            className="reset"
            onClick={() => {
              reset();
              window.location.hash = 'enrol';
            }}
          >
            Restart
          </button>
        </div>
      </div>
      <nav aria-label="Demo steps">
        {TABS.map((t, i) => (
          <a key={t.r} href={`#${t.r}`} className={route === t.r ? 'on' : undefined} aria-current={route === t.r ? 'page' : undefined}>
            <span className="n">{i + 1}</span>
            <span className="f">{t.full}</span>
            <span className="s">{t.short}</span>
          </a>
        ))}
      </nav>
    </header>
  );
}
