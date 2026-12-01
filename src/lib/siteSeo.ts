import siteSeo from '../content/site-seo.json';

export type SiteSeoContent = typeof siteSeo;

export const SITE_SEO: SiteSeoContent = siteSeo;

/** Full title for web document + search snippets (keep in sync with build-time inject). */
export const WEB_DOCUMENT_TITLE = SITE_SEO.pageTitle;

export const SEO_KEYWORDS_CSV = SITE_SEO.keywords.join(', ');