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
