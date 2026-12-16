import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SITE_URL = 'https://www.finelinesport.com';

/** @type {import('../src/content/site-seo.json')} */
const seo = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), 'src/content/site-seo.json'),
    'utf8',
  ),
);

const SITE_NAME = seo.siteName;
const PAGE_TITLE = seo.pageTitle;
const SITE_DESCRIPTION = seo.description;
const KEYWORDS_CSV = seo.keywords.join(', ');

function getGuidePaths() {
  return (seo.guidePages ?? []).map((page) => page.path);
}

/** Public routes worth indexing. Guide paths are static HTML; the rest are SPA shells. */
function getSitemapPaths() {
  return [
    '/',
    '/home',
    '/browse/AFL',
    '/browse/NBA',
    '/login',
    '/sign-up',
    '/privacy',
    '/terms',
    ...getGuidePaths(),
  ];
}

function getSiteUrl() {
  const fromEnv =
    process.env.EXPO_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim();
  return (fromEnv || DEFAULT_SITE_URL).replace(/\/$/, '');
}

function getGoogleSiteVerificationToken() {
  return envFirst(
    'EXPO_PUBLIC_GOOGLE_SITE_VERIFICATION',
    'GOOGLE_SITE_VERIFICATION',
  );
}

function envFirst(...keys) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) {
      return value;
    }
  }
  return '';
}

/** Warn if a Search Console HTML file in public/ was edited or misnamed. */
function checkGoogleVerificationFiles(publicDir, distDir) {
  if (!fs.existsSync(publicDir)) {
    return;
  }
  for (const name of fs.readdirSync(publicDir)) {
    if (!/^google[a-z0-9_-]+\.html$/i.test(name)) {
      continue;
    }
    for (const dir of [publicDir, distDir]) {
      const filePath = path.join(dir, name);
      if (!fs.existsSync(filePath)) {
        continue;
      }
      const body = fs.readFileSync(filePath, 'utf8').trim();
      const expected = `google-site-verification: ${name}`;
      if (body !== expected) {
        console.warn(
          `inject-share-meta: ${name} content does not match Google's download. Expected exactly:\n  ${expected}\nRe-download from Search Console and replace public/${name} without editing.`,
        );
      } else {
        console.log(`inject-share-meta: OK ${name} (HTML file verification).`);
      }
    }
  }
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function writeRobotsTxt(distDir, siteUrl) {
  const body = `# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), body);
}

function writeSitemapXml(distDir, siteUrl) {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = getSitemapPaths().map((p) => {
    const loc = p === '/' ? `${siteUrl}/` : `${siteUrl}${p}`;
    const isGuide = p.startsWith('/guides/');
    const priority =
      p === '/' || p === '/home' || p === '/login'
        ? '1.0'
        : p === '/sign-up'
          ? '0.8'
          : isGuide
            ? '0.85'
            : '0.6';
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }).join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), body);
}

function buildStructuredData(siteUrl) {
  const graph = [
    {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${siteUrl}/`,
    },
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${siteUrl}/`,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: SITE_NAME },
    },
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: `${siteUrl}/home`,
      description: SITE_DESCRIPTION,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'NBA win total over/under picks',
        'AFL win total over/under picks',
        'Private leagues and open pools',
        'Live season standings',
      ],
    },
  ];

  const faq = seo.faq ?? [];
  if (faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function buildNoscriptHtml(siteUrl) {
  const merged = [
    ...(seo.noscriptSections ?? []),
    ...(seo.landingSections ?? []),
  ];
  const sections = merged
    .map(
      (section) =>
        `      <h2>${escapeHtml(section.heading)}</h2>
      <p>${escapeHtml(section.body)}</p>`,
    )
    .join('\n');

  return `<noscript>
      <h1>${escapeHtml(SITE_NAME)} — ${escapeHtml(seo.noscriptSections?.[0]?.heading ?? PAGE_TITLE)}</h1>
      <p>${escapeHtml(SITE_DESCRIPTION)}</p>
${sections}
      <p><a href="${siteUrl}/login">Sign in or create a free account</a> · <a href="${siteUrl}/sign-up">Sign up</a></p>
    </noscript>`;
}

const GUIDE_PAGE_CSS = `
  :root { color-scheme: dark; }
  body { margin: 0; font-family: system-ui, sans-serif; background: #0b0f14; color: #e2e8f0; line-height: 1.55; }
  a { color: #38bdf8; }
  .wrap { max-width: 42rem; margin: 0 auto; padding: 2rem 1.25rem 3rem; }
  h1 { font-size: 1.65rem; line-height: 1.25; margin: 0 0 0.75rem; }
  h2 { font-size: 1.15rem; margin: 1.5rem 0 0.5rem; color: #cbd5e1; }
  p { color: #94a3b8; margin: 0 0 0.75rem; }
  .brand { font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; margin-bottom: 0.5rem; }
  .cta { display: inline-block; margin-top: 1rem; padding: 0.65rem 1rem; background: #2563eb; color: #fff !important; text-decoration: none; border-radius: 0.5rem; font-weight: 700; }
  .nav { margin-top: 2rem; font-size: 0.9rem; }
`;

function buildGuidePageHtml(siteUrl, page) {
  const canonical = `${siteUrl}${page.path}`;
  const sections = (page.sections ?? [])
    .map(
      (s) =>
        `<h2>${escapeHtml(s.heading)}</h2>\n      <p>${escapeHtml(s.body)}</p>`,
    )
    .join('\n      ');
  const ctaAbs = page.ctaHref.startsWith('http')
    ? page.ctaHref
  : `${siteUrl}${page.ctaHref}`;

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(page.pageTitle)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
    <style>${GUIDE_PAGE_CSS}</style>
  </head>
  <body>
    <main class="wrap">
      <p class="brand">${escapeHtml(SITE_NAME)}</p>
      <h1>${escapeHtml(page.pageTitle.replace(` | ${SITE_NAME}`, ''))}</h1>
      <p>${escapeHtml(page.description)}</p>
      ${sections}
      <a class="cta" href="${escapeHtml(ctaAbs)}">${escapeHtml(page.ctaLabel ?? 'Play on Fine Line')}</a>
      <p class="nav"><a href="${siteUrl}/home">Home</a> · <a href="${siteUrl}/sign-up">Sign up free</a></p>
    </main>
  </body>
</html>
`;
}

function writeGuidePages(distDir, siteUrl) {
  for (const page of seo.guidePages ?? []) {
    const rel = page.path.replace(/^\//, '');
    const dir = path.join(distDir, rel);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      buildGuidePageHtml(siteUrl, page),
    );
  }
}

const distDir = path.join(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('inject-share-meta: dist/index.html not found — run expo export first.');
  process.exit(1);
}

const siteUrl = getSiteUrl();
const ogImageUrl = `${siteUrl}/og-image.jpg`;

writeRobotsTxt(distDir, siteUrl);
writeGuidePages(distDir, siteUrl);
writeSitemapXml(distDir, siteUrl);
checkGoogleVerificationFiles(path.join(process.cwd(), 'public'), distDir);

const googleVerification = getGoogleSiteVerificationToken();

let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(PAGE_TITLE)}</title>`);

function stripPriorSeoTags(html) {
  return html
    .replace(/<meta name="description"[^>]*\/?>\s*/gi, '')
    .replace(/<meta name="keywords"[^>]*\/>\s*/gi, '')
    .replace(/<meta property="og:[^"]+"[^>]*\/>\s*/gi, '')
    .replace(/<meta name="twitter:[^"]+"[^>]*\/>\s*/gi, '')
    .replace(/<meta name="robots"[^>]*\/>\s*/gi, '')
    .replace(/<link rel="canonical"[^>]*\/>\s*/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<meta name="google-site-verification"[^>]*\/>\s*/gi, '');
}

html = stripPriorSeoTags(html);

const seoTags = [
  `<meta name="description" content="${escapeHtml(SITE_DESCRIPTION)}" />`,
  `<meta name="keywords" content="${escapeHtml(KEYWORDS_CSV)}" />`,
  `<meta name="robots" content="index, follow, max-image-preview:large" />`,
  `<link rel="canonical" href="${siteUrl}/" />`,
  ...(googleVerification
    ? [
        `<meta name="google-site-verification" content="${escapeHtml(googleVerification)}" />`,
      ]
    : []),
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
  `<meta property="og:title" content="${escapeHtml(PAGE_TITLE)}" />`,
  `<meta property="og:description" content="${escapeHtml(SITE_DESCRIPTION)}" />`,
  `<meta property="og:url" content="${siteUrl}/" />`,
  `<meta property="og:image" content="${ogImageUrl}" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  `<meta name="twitter:title" content="${escapeHtml(PAGE_TITLE)}" />`,
  `<meta name="twitter:description" content="${escapeHtml(SITE_DESCRIPTION)}" />`,
  `<meta name="twitter:image" content="${ogImageUrl}" />`,
  `<script type="application/ld+json">${JSON.stringify(buildStructuredData(siteUrl))}</script>`,
].join('\n    ');

html = html.replace('</head>', `    ${seoTags}\n  </head>`);

html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, buildNoscriptHtml(siteUrl));

fs.writeFileSync(indexPath, html);
const guideCount = (seo.guidePages ?? []).length;
console.log(
  `inject-share-meta: SEO tags, ${guideCount} guide page(s), robots.txt, and sitemap.xml (${siteUrl}).`,
);