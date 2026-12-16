import { useEffect } from 'react';
import { Platform } from 'react-native';

import { resolveWebRouteSeo } from './siteSeo';

function setMetaName(name: string, content: string) {
  if (typeof document === 'undefined') {
    return;
  }
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkRel(rel: string, href: string) {
  if (typeof document === 'undefined') {
    return;
  }
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/** Keep document title + core meta aligned with the active public route (web only). */
export function useWebDocumentSeo(pathname: string) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    const { pageTitle, description, canonicalPath } = resolveWebRouteSeo(pathname);
    document.title = pageTitle;
    setMetaName('description', description);

    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : '';
    const canonical =
      origin && canonicalPath
        ? `${origin}${canonicalPath === '/' ? '/' : canonicalPath}`
        : '';
    if (canonical) {
      setLinkRel('canonical', canonical);
    }

    setMetaName('twitter:title', pageTitle);
    setMetaName('twitter:description', description);
  }, [pathname]);
}