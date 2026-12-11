import { useSyncExternalStore } from 'react';

export type Page =
  | 'landing'
  | 'layout-selection'
  | 'booth'
  | 'result'
  | 'about'
  | 'privacy'
  | 'contact'
  | 'support'
  | 'duo';

export interface RouteParams {
  layoutId?: string;
  stripId?: string;
  duoSessionId?: string;
}

export interface AppRoute {
  page: Page;
  layoutId: string | null;
  stripId: string | null;
  duoSessionId: string | null;
  /** Path tidak dikenal; halaman yang dirender adalah landing. */
  notFound: boolean;
}

const PAGE_PATHS = {
  landing: '/',
  'layout-selection': '/layouts',
  booth: '/booth',
  about: '/about',
  privacy: '/privacy',
  contact: '/contact',
  support: '/support',
} as const satisfies Record<Exclude<Page, 'result' | 'duo'>, string>;

const PATH_PAGES: Record<string, Page> = {
  '/': 'landing',
  '/layouts': 'layout-selection',
  '/booth': 'booth',
  '/about': 'about',
  '/privacy': 'privacy',
  '/contact': 'contact',
  '/support': 'support',
};

const EMPTY_ROUTE: AppRoute = { page: 'landing', layoutId: null, stripId: null, duoSessionId: null, notFound: false };

const parseRoute = (): AppRoute => {
  const { pathname, search } = window.location;
  const legacyDuo = new URLSearchParams(search).get('duo');

  // Link Duo lama (?duo=<id>) tetap dikenali; canonicalizeLegacyUrl menulisnya ulang ke /duo/<id>.
  if (legacyDuo) return { ...EMPTY_ROUTE, page: 'duo', duoSessionId: legacyDuo };

  const segments = (pathname.replace(/\/+$/, '') || '/').split('/').filter(Boolean);

  if (segments[0] === 'duo' && segments.length <= 2) {
    return segments[1]
      ? { ...EMPTY_ROUTE, page: 'duo', duoSessionId: segments[1] }
      : { ...EMPTY_ROUTE, notFound: true };
  }

  if (segments[0] === 'result' && segments.length <= 2) {
    return { ...EMPTY_ROUTE, page: 'result', stripId: segments[1] ?? null };
  }

  if (segments[0] === 'booth' && segments.length <= 2) {
    return { ...EMPTY_ROUTE, page: 'booth', layoutId: segments[1] ?? null };
  }

  const page = segments.length === 1 ? PATH_PAGES[`/${segments[0]}`] : undefined;
  return page ? { ...EMPTY_ROUTE, page } : { ...EMPTY_ROUTE, notFound: true };
};

/** URL canonical untuk sebuah halaman. */
export const pathFor = (page: Page, params: RouteParams = {}): string => {
  if (page === 'result') {
    return params.stripId ? `/result/${encodeURIComponent(params.stripId)}` : '/result';
  }
  if (page === 'duo') {
    return params.duoSessionId ? `/duo/${encodeURIComponent(params.duoSessionId)}` : '/';
  }
  if (page === 'booth') {
    return params.layoutId ? `/booth/${encodeURIComponent(params.layoutId)}` : PAGE_PATHS.booth;
  }
  return PAGE_PATHS[page];
};

let snapshot: AppRoute = parseRoute();
const listeners = new Set<() => void>();

const sync = (): void => {
  snapshot = parseRoute();
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

window.addEventListener('popstate', () => {
  sync();
  window.scrollTo(0, 0);
});

/** Route aktif; berubah pada pushState, replaceState, dan tombol back/forward. */
export const useRoute = (): AppRoute => useSyncExternalStore(subscribe, () => snapshot);

export const navigate = (page: Page, params: RouteParams = {}, options: { replace?: boolean } = {}): void => {
  const path = pathFor(page, params);
  if (path === window.location.pathname + window.location.search) {
    window.scrollTo(0, 0);
    return;
  }
  window.history[options.replace ? 'replaceState' : 'pushState'](null, '', path);
  sync();
  window.scrollTo(0, 0);
};

/** Ganti link lama ?duo=<id> dengan /duo/<id> tanpa menambah riwayat. */
export const canonicalizeLegacyUrl = (): void => {
  const duo = new URLSearchParams(window.location.search).get('duo');
  if (duo) navigate('duo', { duoSessionId: duo }, { replace: true });
};
