// Ernest Steamers site rules, ported from public/_redirects + public/_headers
// and functions/_middleware.js (www -> apex, handled via ALIAS_HOSTS in index.js).

export const PAGES_ORIGIN = 'https://erneststeamers.pages.dev';

// Legacy 301s from public/_redirects (exact paths; prefix rules below).
const EXACT = {
  '/about-us': '/about/', '/about-us/': '/about/',
  '/contact-us': '/contact/', '/contact-us/': '/contact/',
  '/carpet-cleaning': '/services/', '/carpet-cleaning/': '/services/',
  '/services/carpet-cleaning': '/services/', '/services/carpet-cleaning/': '/services/',
  '/is-professional-upholstery-cleaning-worthit-heres-what-you-need-to-know': '/blog/upholstery-cleaning-benefits/',
  '/is-professional-upholstery-cleaning-worthit-heres-what-you-need-to-know/': '/blog/upholstery-cleaning-benefits/',
  '/author': '/blog/', '/author/': '/blog/',
  '/category': '/blog/', '/category/': '/blog/',
};
const PREFIX = [['/blog/page/', '/blog/'], ['/author/', '/blog/'], ['/category/', '/blog/']];

export function redirect(url) {
  let to = EXACT[url.pathname];
  if (!to) for (const [from, dest] of PREFIX) if (url.pathname.startsWith(from)) { to = dest; break; }
  if (!to) return null;
  return new Response(null, { status: 301, headers: { Location: to } });
}

// Headers from public/_headers (/* rule); Pages origin already sends these,
// they are only added when missing (e.g. future ASSETS serving).
export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
