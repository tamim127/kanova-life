const SITE_ORIGIN = 'https://www.kanovalife.ca';
const SITE_NAME = 'Kanova Life Safety & Training';
const DEFAULT_DESCRIPTION =
  'Kanova Life Safety & Training is a Canadian Red Cross Training Partner in Thunder Bay offering WSIB-approved First Aid, CPR/AED Level C, and BLS courses.';

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id, data) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`script#${id}`);
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function buildKeywordList(primaryKeyword = '', secondaryKeywords = '') {
  const combined = [primaryKeyword, secondaryKeywords]
    .filter(Boolean)
    .join(',')
    .split(/[,\n]+/)
    .map((k) => k.trim())
    .filter(Boolean);

  const seen = new Set();
  const unique = [];
  for (const kw of combined) {
    const key = kw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(kw);
    }
  }
  return unique;
}

export function applyPageSeo({
  title,
  description,
  keywords = [],
  canonicalUrl,
  ogType = 'website',
  imageUrl,
  jsonLd = null,
  jsonLdId = 'page-jsonld',
} = {}) {
  if (typeof document === 'undefined') return;

  const finalTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const finalDesc = (description || DEFAULT_DESCRIPTION).trim();
  const keywordStr = Array.isArray(keywords) ? keywords.join(', ') : String(keywords || '').trim();

  document.title = finalTitle;
  upsertMeta('name', 'description', finalDesc);
  upsertMeta('name', 'keywords', keywordStr);
  upsertLink('canonical', canonicalUrl || `${SITE_ORIGIN}${window.location.pathname}${window.location.search}`);

  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:title', finalTitle);
  upsertMeta('property', 'og:description', finalDesc);
  upsertMeta('property', 'og:url', canonicalUrl || window.location.href);
  upsertMeta('property', 'og:image', imageUrl || '');

  upsertMeta('name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
  upsertMeta('name', 'twitter:title', finalTitle);
  upsertMeta('name', 'twitter:description', finalDesc);
  upsertMeta('name', 'twitter:image', imageUrl || '');

  upsertJsonLd(jsonLdId, jsonLd);
}

export function clearJsonLd(jsonLdId = 'page-jsonld') {
  upsertJsonLd(jsonLdId, null);
}
