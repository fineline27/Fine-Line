import siteSeo from '../content/site-seo.json';

export type SiteSeoContent = typeof siteSeo;

export const SITE_SEO: SiteSeoContent = siteSeo;

/** Full title for web document + search snippets (keep in sync with build-time inject). */
export const WEB_DOCUMENT_TITLE = SITE_SEO.pageTitle;

export const SEO_KEYWORDS_CSV = SITE_SEO.keywords.join(', ');

const DEFAULT_ROUTE_KEY = '/home';

export type WebRouteSeo = {
  pageTitle: string;
  description: string;
  canonicalPath: string;
};

/** Match expo-router pathname to entries in site-seo.json `routes`. */
export function resolveWebRouteSeo(pathname: string): WebRouteSeo {
  const normalized =
    pathname === '/' || pathname === '' ? DEFAULT_ROUTE_KEY : pathname.replace(/\/$/, '');
  const routes = SITE_SEO.routes ?? {};
  const entry = routes[normalized as keyof typeof routes];

  if (entry) {
    return {
      pageTitle: entry.pageTitle,
      description: entry.description,
      canonicalPath: normalized === DEFAULT_ROUTE_KEY ? '/' : normalized,
    };
  }

  return {
    pageTitle: SITE_SEO.pageTitle,
    description: SITE_SEO.description,
    canonicalPath: '/',
  };
}