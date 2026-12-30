import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';

export default function ContactPage() {
  const [content, setContent] = useState(() => wixClient.getDefaultPageContent('contact'));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    wixClient.getPageContent('contact').then(data => {
      if (isMounted && data && Object.keys(data).length > 0) {
        setContent(prev => ({ ...prev, ...data }));
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  const hero = content.hero || {};
  const phoneBox = content.phoneBox || {};
  const emailBox = content.emailBox || {};
  const formContent = content.form || {};

  const phoneValue = (phoneBox.description || '').trim();
  const emailValue = (emailBox.description || 'contact@kanovalife.ca').trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await wixClient.submitContactForm({ name, email, phone, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="contact" />

      <div style={{ flex: 1 }}>
        <section className="detail-hero" style={{ paddingBottom: '40px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            <p className="section-eyebrow" style={{ marginBottom: '10px' }}>
              {hero.eyebrow || 'GET IN TOUCH'}
            </p>
            <h1 className="detail-title" style={{ fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
              {hero.title || 'Contact Kanova Life'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.65, margin: 0 }}>
              {hero.subtitle}
            </p>
          </div>
        </section>

        <section className="section" style={{ background: '#f8fafc', paddingTop: '44px', paddingBottom: '64px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            {/* Two Prominently Highlighted Information Boxes */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '20px',
                marginBottom: '28px'
              }}
            >
              <div
                className="booking-card"
                style={{
                  borderTop: '4px solid var(--primary)',
                  padding: '24px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px'
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#fef2f2',
                    color: 'var(--primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.35rem',
                    flexShrink: 0
                  }}
                >
                  📞
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    {phoneBox.title || 'Contact Number'}
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--secondary)', minHeight: '26px' }}>
                    {phoneValue ? (
                      <a href={`tel:${phoneValue.replace(/[^+\d]/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {phoneValue}
                      </a>
                    ) : (
                      <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.95rem' }}>&nbsp;</span>
                    )}
                  </div>
                  {phoneBox.subtitle && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {phoneBox.subtitle}
                    </div>
                  )}
                </div>
              </div>

              <div
                className="booking-card"
                style={{
                  borderTop: '4px solid var(--primary)',
                  padding: '24px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px'
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#fef2f2',
                    color: 'var(--primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.35rem',
                    flexShrink: 0
                  }}
                >
                  ✉️
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    {emailBox.title || 'Email'}
                  </div>
                  <div style={{ fontSize: '1.12rem', fontWeight: 800, color: 'var(--secondary)', wordBreak: 'break-word' }}>
                    <a href={`mailto:${emailValue}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                      {emailValue}
                    </a>
                  </div>
                  {emailBox.subtitle && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {emailBox.subtitle}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Form Card */}
            <div className="booking-card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '8px' }}>
                {formContent.title || 'Send Us a Message'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', lineHeight: 1.6, marginBottom: '22px' }}>
                {formContent.subtitle}
              </p>

              {submitted ? (
                <div
                  style={{
                    background: '#f0fdf4',
                    border: '1px solid #86efac',
                    color: '#166534',
                    borderRadius: '12px',
                    padding: '24px',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>✅</div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>Message Sent!</h3>
                  <p style={{ margin: '0 0 18px', lineHeight: 1.6 }}>
                    {formContent.description || 'Thank you for contacting Kanova Life! Your inquiry has been received.'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label className="form-label" htmlFor="contact-name">Full Name *</label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        className="form-input"
                        placeholder="Your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="contact-email">Email Address *</label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        className="form-input"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label className="form-label" htmlFor="contact-phone">Phone Number</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        className="form-input"
                        placeholder="(807) 555-0123"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="contact-subject">Subject *</label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        className="form-input"
                        placeholder="Course question, group training, etc."
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label className="form-label" htmlFor="contact-message">Message *</label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      className="form-textarea"
                      placeholder="How can we help you?"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      style={{
                        background: '#fef2f2',
                        border: '1px solid #fca5a5',
                        color: '#b91c1c',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        marginBottom: '16px'
                      }}
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={submitting}
                    style={{ minWidth: '220px' }}
                  >
                    {submitting ? 'Sending...' : (formContent.buttonText || 'Send Message →')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
