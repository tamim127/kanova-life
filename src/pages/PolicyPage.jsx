import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';

export default function PolicyPage() {
  const [content, setContent] = useState(() => wixClient.getDefaultPageContent('policy'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    wixClient.getPageContent('policy')
      .then(data => {
        if (isMounted && data && Object.keys(data).length > 0) {
          setContent(prev => ({ ...prev, ...data }));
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

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="policy" />

      <div style={{ flex: 1 }}>
        <section className="detail-hero" style={{ paddingBottom: '44px' }}>
          <div className="container" style={{ maxWidth: '920px' }}>
            <p className="section-eyebrow" style={{ marginBottom: '10px' }}>
              {hero.eyebrow || 'TRAINING POLICIES & TERMS'}
            </p>
            <h1 className="detail-title" style={{ fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
              {hero.title || 'Kanova Life Course Policies'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6, margin: 0 }}>
              {hero.subtitle || 'Important information regarding registration, rescheduling, online course completion, attendance, and refunds.'}
            </p>
          </div>
        </section>

        <section className="section" style={{ background: '#f8fafc', paddingTop: '48px', paddingBottom: '64px' }}>
          <div className="container" style={{ maxWidth: '920px' }}>
            {loading && policySections.length === 0 ? (
              <div className="booking-card">
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>Loading policies...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {policySections.map(([key, item]) => (
                  <div
                    key={item.id || key}
                    className="booking-card"
                    style={{ borderLeft: '4px solid var(--primary)', padding: '26px 28px' }}
                  >
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '10px' }}>
                      {item.title}
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-line' }}>
                      {item.description}
                    </p>
                  </div>
                ))}

                <div className="booking-card policy-cta-card" style={{ background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '4px' }}>
                      {cta.title || 'Questions About Rescheduling or Policies?'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
                      {cta.description || 'Reach out to our training team before your session date and we will be happy to help.'}
                    </p>
                  </div>
                  <a href={cta.buttonLink || '/courses'} className="btn btn-primary">
                    {cta.buttonText || 'Browse Courses →'}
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
