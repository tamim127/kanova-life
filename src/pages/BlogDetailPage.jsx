import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';
import { applyPageSeo, buildKeywordList, clearJsonLd } from '../utils/seo';

const BLOCKED_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'TEXTAREA', 'BUTTON', 'LINK', 'META']);

function isRichHtml(text = '') {
  return /<\/?(p|div|span|strong|b|em|i|u|a|ul|ol|li|h[1-6]|br|blockquote)\b[^>]*>/i.test(text);
}

function sanitizeRichHtml(rawHtml = '') {
  if (!rawHtml || typeof DOMParser === 'undefined') return rawHtml;
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  doc.body.querySelectorAll('*').forEach((el) => {
    if (BLOCKED_TAGS.has(el.tagName)) {
      el.remove();
      return;
    }
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = (attr.value || '').trim();
      if (name.startsWith('on') || name === 'style') {
        el.removeAttribute(attr.name);
        return;
      }
      if (name === 'href' || name === 'src') {
        const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(val);
        if (!safe) el.removeAttribute(attr.name);
      }
    });
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href) && !href.includes('kanovalife.ca')) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });

  // Remove empty spacer-only paragraphs like <p class="font_8"><br></p> or <p>&nbsp;</p>
  doc.body.querySelectorAll('p').forEach((p) => {
    const text = (p.textContent || '').replace(/\u00a0/g, '').trim();
    const hasMedia = p.querySelector('img, a');
    if (!text && !hasMedia) {
      p.remove();
    }
  });

  return doc.body.innerHTML;
}

function renderPlainBlocks(content = '') {
  const blocks = content.split(/\n\s*\n/);
  const nodes = [];

  blocks.forEach((block, bIdx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^###\s+/.test(line)) {
        nodes.push(<h3 key={`${bIdx}-h3-${i}`}>{line.replace(/^###\s+/, '')}</h3>);
        i += 1;
        continue;
      }
      if (/^##\s+/.test(line)) {
        nodes.push(<h2 key={`${bIdx}-h2-${i}`}>{line.replace(/^##\s+/, '')}</h2>);
        i += 1;
        continue;
      }
      if (/^#\s+/.test(line)) {
        nodes.push(<h2 key={`${bIdx}-h1-${i}`}>{line.replace(/^#\s+/, '')}</h2>);
        i += 1;
        continue;
      }
      if (/^[-*•]\s+/.test(line)) {
        const listItems = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i])) {
          listItems.push(lines[i].replace(/^[-*•]\s+/, ''));
          i += 1;
        }
        nodes.push(
          <ul key={`${bIdx}-ul-${i}`}>
            {listItems.map((item, liIdx) => (
              <li key={liIdx}>{item}</li>
            ))}
          </ul>
        );
        continue;
      }

      const paraLines = [];
      while (
        i < lines.length &&
        !/^#{1,3}\s+/.test(lines[i]) &&
        !/^[-*•]\s+/.test(lines[i])
      ) {
        paraLines.push(lines[i]);
        i += 1;
      }
      if (paraLines.length) {
        nodes.push(<p key={`${bIdx}-p-${i}`}>{paraLines.join(' ')}</p>);
      }
    }
  });

  return nodes;
}

export default function BlogDetailPage() {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadPost() {
      try {
        const hashSearch = window.location.hash.includes('?') ? window.location.hash.substring(window.location.hash.indexOf('?')) : '';
        const urlParams = new URLSearchParams(window.location.search || hashSearch);
        const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').startsWith('blog/')
          ? window.location.pathname.replace(/^\/+|\/+$/g, '').slice(5)
          : '';
        const id = urlParams.get('slug') || urlParams.get('id') || pathSlug || '';
        const post = await wixClient.getBlogBySlug(id);
        if (isMounted) setBlog(post);
      } catch (e) {
        const def = wixClient.getDefaultBlogs();
        if (isMounted) setBlog(def[0]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadPost();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!blog) return undefined;
    const slug = (blog.slug || blog.id || '').trim();
    const canonicalUrl = slug
      ? `https://www.kanovalife.ca/blog-detail?slug=${encodeURIComponent(slug)}`
      : 'https://www.kanovalife.ca/blog';
    const description = (blog.seoDescription || blog.description || blog.excerpt || '').trim();
    const keywords = buildKeywordList(blog.primaryKeyword, blog.secondaryKeywords);
    const img = blog.imageUrl || 'https://static.wixstatic.com/media/0ec70773d1ca4891a636a4623e110cc9.jpg';
  const shareSlug = (blog.slug || blog.id || '').trim();
  const shareUrl = shareSlug
    ? `https://www.kanovalife.ca/blog-detail?slug=${encodeURIComponent(shareSlug)}`
    : (typeof window !== 'undefined' ? window.location.href : 'https://www.kanovalife.ca/blog');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(blog.title || 'Kanova Life Safety & Training');

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

    applyPageSeo({
      title: blog.title,
      description,
      keywords,
      canonicalUrl,
      ogType: 'article',
      imageUrl: img,
      jsonLdId: 'blog-jsonld',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: blog.title,
        description,
        image: img,
        url: canonicalUrl,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
        ...(blog.category ? { articleSection: blog.category } : {}),
        author: {
          '@type': 'Organization',
          name: blog.author || 'Kanova Life Instructors',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Kanova Life Safety & Training',
          url: 'https://www.kanovalife.ca',
        },
        ...(blog.date ? { datePublished: blog.date } : {}),
      },
    });

    return () => {
      clearJsonLd('blog-jsonld');
    };
  }, [blog]);

  const rawContent = blog?.content || '';
  const richMode = useMemo(() => isRichHtml(rawContent), [rawContent]);
  const sanitizedHtml = useMemo(() => (richMode ? sanitizeRichHtml(rawContent) : ''), [richMode, rawContent]);

  if (loading || !blog) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar activePage="blog" />
        <div className="container" style={{ flex: 1, padding: '80px 24px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Loading blog article...</p>
        </div>
        <Footer />
      </div>
    );
  }

  const img = blog.imageUrl || 'https://static.wixstatic.com/media/0ec70773d1ca4891a636a4623e110cc9.jpg';
  const shareSlug = (blog.slug || blog.id || '').trim();
  const shareUrl = shareSlug
    ? `https://www.kanovalife.ca/blog-detail?slug=${encodeURIComponent(shareSlug)}`
    : (typeof window !== 'undefined' ? window.location.href : 'https://www.kanovalife.ca/blog');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(blog.title || 'Kanova Life Safety & Training');

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="blog" />
      <div style={{ flex: 1 }}>
        <section className="article-hero">
          <div className="container">
            <div className="article-breadcrumbs">
              <a href="/">Home</a>
              <span>/</span>
              <a href="/blog">Blog</a>
              <span>/</span>
              <span>{blog.title}</span>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span className="course-badge">{blog.category || 'First Aid Insights'}</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{blog.date}</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>&middot; {blog.readTime || '4 min read'}</span>
            </div>

            <h1 className="article-title" style={{ fontWeight: 800, color: 'var(--secondary)', lineHeight: 1.25, maxWidth: '860px', marginBottom: '20px' }}>
              {blog.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--secondary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>
                KL
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{blog.author || 'Kanova Life Instructors'}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Canadian Red Cross Certified Instructors</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: '#fff' }}>
          <div className="container">
            <div className="article-layout">
              <main>
                <div className="article-image-box" style={{ width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                  <img src={img} alt={blog.title} className="article-image" style={{ width: '100%', maxWidth: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
                {richMode ? (
                  <div className="article-body" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
                ) : (
                  <div className="article-body">{renderPlainBlocks(rawContent)}</div>
                )}

                <div className="share-box" aria-label="Share this article">
                  <div className="share-box-label">Share this article:</div>
                  <div className="share-buttons">
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="share-btn share-btn-fb"
                      aria-label="Share on Facebook"
                      title="Share on Facebook"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.5v8h3z"/></svg>
                      <span>Facebook</span>
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="share-btn share-btn-li"
                      aria-label="Share on LinkedIn"
                      title="Share on LinkedIn"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.02c0-3.03-1.62-4.44-3.78-4.44-1.74 0-2.52.96-2.96 1.63V8.5h-3.37c.04.95 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.49V19.5h3.4l-.5-6.48z"/></svg>
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="share-btn share-btn-x"
                      aria-label="Share on X"
                      title="Share on X"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                      <span>X</span>
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="share-btn share-btn-wa"
                      aria-label="Share on WhatsApp"
                      title="Share on WhatsApp"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.94 9.94 0 0 0-8.46 15.17L2 22l4.97-1.53A9.95 9.95 0 1 0 12.04 2zm5.8 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.69-.62-2.97-1.28-4.9-4.29-5.05-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.6-.37.8-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38z"/></svg>
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`Check out this article from Kanova Life Safety & Training:\n${shareUrl}`)}`}
                      className="share-btn share-btn-email"
                      aria-label="Share via Email"
                      title="Share via Email"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                      <span>Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className={`share-btn share-btn-copy${copied ? ' is-copied' : ''}`}
                      aria-label="Copy article link"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                      <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>

                <div className="author-box" style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: '12px', marginTop: '48px', padding: '24px' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>About Kanova Life Instructors</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                    Our instructors are fully certified Canadian Red Cross training partners with decades of emergency medical and workplace safety training experience across Northwestern Ontario.
                  </p>
                </div>
              </main>

              <aside>
                <div className="sticky-sidebar-box" style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>Get Certified Today</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '20px' }}>
                    Register for WSIB-approved Red Cross First Aid &amp; CPR courses in Thunder Bay, Nipigon, and Terrace Bay.
                  </p>
                  <a href="/courses" className="btn btn-primary btn-block">
                    View Upcoming Courses &rarr;
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
