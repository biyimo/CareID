import { useEffect, useState } from 'react';

export const ROUTES = ['enrol', 'request', 'file', 'patient', 'audit'] as const;
export type Route = (typeof ROUTES)[number];

const current = (): Route => {
  const h = window.location.hash.slice(1) as Route;
  return ROUTES.includes(h) ? h : 'enrol';
};

/** Tiny hash router (#enrol, #request ...). Works on any static host with no server rewrites. */
export function useRoute(): Route {
  const [r, setR] = useState<Route>(current);
  useEffect(() => {
    const on = () => {
      setR(current());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export const go = (r: Route) => {
  window.location.hash = r;
};
