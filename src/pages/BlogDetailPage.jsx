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
