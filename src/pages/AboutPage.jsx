import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';

export default function AboutPage() {
  const [content, setContent] = useState(() => wixClient.getDefaultPageContent('about'));

  useEffect(() => {
    let isMounted = true;
    wixClient.getPageContent('about').then(data => {
      if (isMounted && data && Object.keys(data).length > 0) {
        setContent(prev => ({ ...prev, ...data }));
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  const hero = content.hero || {};
  const story = content.story || {};
  const purpose = content.purpose || {};
  const north = content.north || {};
  const mission = content.mission || {};
  const vision = content.vision || {};
  const values = content.values || {};
  const closing = content.closing || {};

  const valuePoints = (values.points || '')
    .split(/\r?\n/)
    .map(p => p.trim())
    .filter(Boolean);

  const renderParagraphs = (text) =>
    (text || '')
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(Boolean)
      .map((para, idx) => (
        <p
          key={idx}
          style={{
            color: 'var(--text-muted)',
            fontSize: '1.03rem',
            lineHeight: 1.75,
            marginBottom: '16px'
          }}
        >
          {para}
        </p>
      ));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="about" />

      <div style={{ flex: 1 }}>
        {/* Hero Section */}
        <section className="detail-hero" style={{ paddingBottom: '48px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            <p className="section-eyebrow" style={{ marginBottom: '10px' }}>
              {hero.eyebrow || 'ABOUT KANOVA LIFE'}
            </p>
            <h1
              className="detail-title"
              style={{ fontWeight: 800, color: 'var(--secondary)', marginBottom: '18px', lineHeight: 1.2 }}
            >
              {hero.title || 'Because every life deserves a prepared community.'}
            </h1>
            {(hero.subtitle || '')
              .split(/\n\s*\n/)
              .map(p => p.trim())
              .filter(Boolean)
              .map((para, i) => (
                <p
                  key={i}
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '1.08rem',
                    lineHeight: 1.75,
                    marginBottom: i === 0 ? '14px' : 0,
                    fontWeight: i > 0 ? 600 : 400
                  }}
                >
                  {para}
                </p>
              ))}
          </div>
        </section>

        {/* Story & Purpose */}
        <section className="section" style={{ background: '#f8fafc', paddingTop: '52px', paddingBottom: '52px' }}>
          <div className="container" style={{ maxWidth: '1280px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div className="booking-card" style={{ borderLeft: '4px solid var(--primary)', padding: '28px' }}>
              {story.eyebrow && <p className="section-eyebrow" style={{ marginBottom: '6px' }}>{story.eyebrow}</p>}
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '14px' }}>
                {story.title}
              </h2>
              {renderParagraphs(story.description)}
            </div>

            <div className="booking-card" style={{ padding: '28px' }}>
              {purpose.eyebrow && <p className="section-eyebrow" style={{ marginBottom: '6px' }}>{purpose.eyebrow}</p>}
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '14px' }}>
                {purpose.title}
              </h2>
              {renderParagraphs(purpose.description)}
            </div>

            <div className="booking-card" style={{ padding: '28px' }}>
              {north.eyebrow && <p className="section-eyebrow" style={{ marginBottom: '6px' }}>{north.eyebrow}</p>}
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '14px' }}>
                {north.title}
              </h2>
              {renderParagraphs(north.description)}
            </div>

            {/* Mission & Vision Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '20px' }}>
              <div className="booking-card" style={{ padding: '28px', borderTop: '4px solid var(--primary)' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
                  {mission.title || 'Our Mission'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, margin: 0 }}>
                  {mission.description}
                </p>
              </div>
              <div className="booking-card" style={{ padding: '28px', borderTop: '4px solid var(--secondary)' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
                  {vision.title || 'Our Vision'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, margin: 0 }}>
                  {vision.description}
                </p>
              </div>
            </div>

            {/* What Defines Us */}
            <div className="booking-card" style={{ padding: '28px' }}>
              {values.eyebrow && <p className="section-eyebrow" style={{ marginBottom: '6px' }}>{values.eyebrow}</p>}
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '18px' }}>
                {values.title || 'What Defines Us'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {valuePoints.map((pt, idx) => {
                  const dotIdx = pt.indexOf('.');
                  const lead = dotIdx > 0 ? pt.slice(0, dotIdx + 1) : '';
                  const rest = dotIdx > 0 ? pt.slice(dotIdx + 1) : pt;
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        background: '#f8fafc',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        padding: '14px 16px'
                      }}
                    >
                      <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.4 }}>✓</span>
                      <div style={{ fontSize: '0.98rem', lineHeight: 1.6, color: 'var(--text-muted)' }}>
                        {lead && <strong style={{ color: 'var(--secondary)' }}>{lead}</strong>}
                        {rest}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Closing CTA */}
            <div
              className="corporate-cta-card"
              style={{ marginTop: '8px' }}
            >
              <h2 className="corporate-cta-title" style={{ marginBottom: '14px' }}>
                {closing.title || 'More than training. A commitment to life.'}
              </h2>
              {(closing.description || '')
                .split(/\n\s*\n/)
                .map(p => p.trim())
                .filter(Boolean)
                .map((para, i) => (
                  <p
                    key={i}
                    className="corporate-cta-desc"
                    style={{ marginBottom: i === 0 ? '14px' : '24px' }}
                  >
                    {para}
                  </p>
                ))}
              <a href={closing.buttonLink || '/courses'} className="btn btn-primary btn-lg">
                {closing.buttonText || 'Explore Our Courses →'}
              </a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
