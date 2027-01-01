import React, { useState, useEffect } from 'react';
import wixClient from '../wixClient';

export default function Footer() {
  const [footer, setFooter] = useState(() => wixClient.getDefaultFooterContent());

  useEffect(() => {
    let isMounted = true;
    wixClient.getFooterContent().then(data => {
      if (isMounted && data) {
        setFooter(data);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  const brand = footer?.brand;
  const locations = footer?.locations;
  const rawQuickLinks = Array.isArray(footer?.quickLinks) ? footer.quickLinks : [];
  const requiredQuickLinks = [
    { id: 'ql-about', title: 'About Us', linkUrl: '/about' },
    { id: 'ql-contact', title: 'Contact Us', linkUrl: '/contact' },
    { id: 'ql-feedback', title: 'Feedback', linkUrl: '/feedback' },
    { id: 'ql-policy', title: 'Policy', linkUrl: '/policy' }
  ];
  const quickLinks = [...rawQuickLinks];
  requiredQuickLinks.forEach(req => {
    const exists = quickLinks.some(
      q => (q.linkUrl || '').toLowerCase().includes(req.linkUrl) || (q.title || '').toLowerCase() === req.title.toLowerCase()
    );
    if (!exists) quickLinks.push(req);
  });

  const resolveCertLink = (item) => {
    if (item?.linkUrl) return item.linkUrl;
    const t = (item?.title || '').toLowerCase();
    if (t.includes('standard') || t.includes('intermediate')) return '/course-detail?course=intermediate-first-aid-cpr-aed-level-c-blended';
    if (t.includes('emergency') || t.includes('basic first aid')) return '/course-detail?course=basic-first-aid-cpr-aed-level-c-blended';
    if (t.includes('cpr/aed') || t.includes('cpr')) return '/course-detail?course=cpr-aed-level-c-blended';
    if (t.includes('basic life support') || t.includes('bls')) return '/course-detail?course=basic-life-support-cpr-hcp';
    return '/courses';
  };
  const certifications = Array.isArray(footer?.certifications) ? footer.certifications : [];
  const defaultSocials = wixClient.getDefaultFooterContent().socialLinks || [];
  const socialLinks = (Array.isArray(footer?.socialLinks) && footer.socialLinks.length ? footer.socialLinks : defaultSocials)
    .filter((item) => (item?.linkUrl || '').trim());

  const renderSocialIcon = (title = '') => {
    const key = title.toLowerCase();
    if (key.includes('facebook')) {
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.28-.12-2.26 0-3.8 1.38-3.8 3.91v2.19H7.9v2.96h2.56V21h3.04z" />
        </svg>
      );
    }
    if (key.includes('instagram')) {
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    }
    if (key.includes('linkedin')) {
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    }
    if (key.includes('google')) {
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
        </svg>
      );
    }
    return <span>{title.slice(0, 2).toUpperCase()}</span>;
  };

  const getSocialVariantClass = (title = '') => {
    const key = title.toLowerCase();
    if (key.includes('facebook')) return 'footer-social-fb';
    if (key.includes('instagram')) return 'footer-social-ig';
    if (key.includes('linkedin')) return 'footer-social-li';
    if (key.includes('google')) return 'footer-social-google';
    return '';
  };

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          {brand && (
            <>
              <a href="/" className="brand" style={{ marginBottom: '16px', display: 'inline-block' }}>
                <img
                  src={brand.imageUrl || '/images/logo-light.png'}
                  alt={brand.title || 'Kanova Life'}
                  className="brand-logo footer-logo"
                />
              </a>
              {brand.description && (
                <p style={{ maxWidth: '360px', lineHeight: 1.6, marginBottom: '16px' }}>
                  {brand.description}
                </p>
              )}
            </>
          )}
          {locations && (locations.title || locations.description) && (
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
              {locations.title && <strong>{locations.title}</strong>} {locations.description}
            </p>
          )}
          {socialLinks.length > 0 && (
            <div className="footer-social-links" aria-label="Social Media Links">
              {socialLinks.map((item, idx) => (
                <a
                  key={item.id || idx}
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.title || 'Social Link'}
                  title={item.title || 'Social Link'}
                  className={`footer-social-btn ${getSocialVariantClass(item.title)}`}
                >
                  {renderSocialIcon(item.title)}
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4>{footer?.quickLinksHeading || 'Quick Links'}</h4>
          <ul className="footer-links">
            {quickLinks.map((item, idx) => (
              <li key={item.id || idx}>
                <a href={item.linkUrl || '/'}>{item.title}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>{footer?.certificationsHeading || 'Certifications'}</h4>
          <ul className="footer-links">
            {certifications.map((item, idx) => (
              <li key={item.id || idx}>
                <a href={resolveCertLink(item)}>{item.title}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {footer?.copyright && (
        <div className="container footer-bottom">
          <p>{footer.copyright}</p>
        </div>
      )}
    </footer>
  );
}
