import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';
import { applyPageSeo, clearJsonLd } from '../utils/seo';

function formatInlineText(text = '') {
  const parts = String(text).split(/(https?:\/\/[^\s)]+|contact@kanovalife\.ca|feedback@kanovalife\.ca|\bmyrc\.redcross\.ca\b|\bpriv\.gc\.ca\b)/gi);
  return parts.map((part, idx) => {
    if (!part) return null;
    const lower = part.toLowerCase();
    if (lower === 'contact@kanovalife.ca' || lower === 'feedback@kanovalife.ca') {
      return (
        <a key={idx} href={`mailto:${part}`} className="policy-inline-link">
          {part}
        </a>
      );
    }
    if (/^https?:\/\//i.test(part)) {
      return (
        <a key={idx} href={part} target="_blank" rel="noopener noreferrer" className="policy-inline-link">
          {part}
        </a>
      );
    }
    if (lower === 'myrc.redcross.ca' || lower === 'priv.gc.ca') {
      return (
        <a key={idx} href={`https://${part}`} target="_blank" rel="noopener noreferrer" className="policy-inline-link">
          {part}
        </a>
      );
    }
    return part;
  });
}

function renderPolicyBody(text = '') {
  const lines = String(text).split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    // Markdown / pipe table
    if (line.startsWith('|') && line.includes('|', 1)) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parsedRows = tableLines
        .filter((row) => !/^\|\s*[:\-| ]+\|$/.test(row))
        .map((row) =>
          row
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim())
        );

      if (parsedRows.length > 0) {
        const [headerRow, ...bodyRows] = parsedRows;
        blocks.push(
          <div key={`tbl-${i}`} className="policy-table-wrap">
            <table className="policy-table">
              <thead>
                <tr>
                  {headerRow.map((cell, cIdx) => (
                    <th key={cIdx}>{cell}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{formatInlineText(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Numbered subsection heading e.g. "1. Scope" or "11. Updates and contacting us"
    if (/^\d+\.\s+/.test(line) && line.length < 140) {
      blocks.push(
        <h3 key={`sub-${i}`} className="policy-subheading">
          {line}
        </h3>
      );
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="policy-list">
          {items.map((item, idx) => {
            const colonIdx = item.indexOf(':');
            if (colonIdx > 0 && colonIdx < 55) {
              const label = item.slice(0, colonIdx + 1);
              const rest = item.slice(colonIdx + 1);
              return (
                <li key={idx}>
                  <strong>{label}</strong>
                  {formatInlineText(rest)}
                </li>
              );
            }
            return <li key={idx}>{formatInlineText(item)}</li>;
          })}
        </ul>
      );
      continue;
    }

    // Regular paragraph
    blocks.push(
      <p key={`p-${i}`} className="policy-paragraph">
        {formatInlineText(line)}
      </p>
    );
    i += 1;
  }

  return blocks;
}

export default function PolicyPage() {
  const [content, setContent] = useState(() => wixClient.getDefaultPageContent('policy'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyPageSeo({
      title: 'Policies & Terms',
      description: 'Read Kanova Life Safety & Training policies: Terms and Conditions, Cancellation & Refund Policy, Course Participation, Privacy, Cookie, Accessibility, Code of Conduct, Complaints, and Website Disclaimer.',
      canonicalUrl: 'https://www.kanovalife.ca/policy',
    });
    return () => clearJsonLd();
  }, []);

  useEffect(() => {
    let isMounted = true;
    wixClient.getPageContent('policy')
      .then((data) => {
        if (isMounted && data && Object.keys(data).length > 0) {
          const defaults = wixClient.getDefaultPageContent('policy');
          setContent({
            hero: data.hero || defaults.hero,
            cta: data.cta || defaults.cta,
            ...data,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const hero = content?.hero || {};
  const cta = content?.cta || {};
  const policySections = Object.entries(content || {})
    .filter(([key, val]) => key !== 'hero' && key !== 'cta' && val && (val.title || val.description))
    .sort((a, b) => (Number(a[1]?.order) || 99) - (Number(b[1]?.order) || 99));

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="policy" />

      <div style={{ flex: 1 }}>
        <section className="detail-hero" style={{ paddingBottom: '44px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            <p className="section-eyebrow" style={{ marginBottom: '10px' }}>
              {hero.eyebrow || 'TRAINING POLICIES & TERMS'}
            </p>
            <h1 className="detail-title" style={{ fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
              {hero.title || 'Kanova Life Course Policies'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6, margin: 0 }}>
              {hero.subtitle || 'Important information regarding registration, rescheduling, online course completion, attendance, privacy, and refunds.'}
            </p>
          </div>
        </section>

        <section className="section" style={{ background: '#f8fafc', paddingTop: '40px', paddingBottom: '64px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            {loading && policySections.length === 0 ? (
              <div className="booking-card">
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>Loading policies...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {policySections.length > 1 && (
                  <nav className="booking-card policy-toc" aria-label="Policy Sections">
                    <div className="policy-toc-title">Quick Navigation ({policySections.length} Policies)</div>
                    <div className="policy-toc-links">
                      {policySections.map(([key, item]) => {
                        const slugId = `policy-${String(key).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                        return (
                          <button
                            key={slugId}
                            type="button"
                            className="policy-toc-link"
                            onClick={() => scrollToSection(slugId)}
                          >
                            {item.title}
                          </button>
                        );
                      })}
                    </div>
                  </nav>
                )}

                {policySections.map(([key, item]) => {
                  const slugId = `policy-${String(key).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                  return (
                    <article
                      key={item.id || key}
                      id={slugId}
                      className="booking-card policy-section-card"
                      style={{ borderLeft: '4px solid var(--primary)', padding: '28px 30px', scrollMarginTop: '96px' }}
                    >
                      {item.eyebrow && (
                        <div className="policy-effective-date">{item.eyebrow}</div>
                      )}
                      <h2 className="policy-section-title">
                        {item.title}
                      </h2>
                      <div className="policy-body">
                        {renderPolicyBody(item.description)}
                      </div>
                    </article>
                  );
                })}

                <div className="booking-card policy-cta-card" style={{ background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '4px' }}>
                      {cta.title || 'Questions About Policies?'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
                      {cta.description || 'Reach out to our team before your session date and we will be happy to help.'}
                    </p>
                  </div>
                  <a href={cta.buttonLink || '/contact'} className="btn btn-primary">
                    {cta.buttonText || 'Contact us'}
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
