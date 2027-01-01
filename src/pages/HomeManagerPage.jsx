import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import wixClient from '../wixClient';
import EmojiIcon, { stripLeadingBadgeIcon } from '../components/EmojiIcon';

const ManagerLoginCard = lazy(() => import('../components/ManagerLoginCard'));

const MEDIA_PRESETS = [
  { label: 'Hero Training Photo (Default)', url: 'https://static.wixstatic.com/media/0ec70773d1ca4891a636a4623e110cc9.jpg' },
  { label: 'About CPR Hands-On Photo (Default)', url: 'https://static.wixstatic.com/media/81bfa3_04338ddf5dab4ceaa0984db581877d69~mv2.png' },
  { label: 'Red Cross Certified Icon', url: 'https://static.wixstatic.com/media/2c3d7b_39839bc5388e4600b74859f9a2c7f3a1~mv2.jpg' },
  { label: 'WSIB Compliant Icon', url: 'https://static.wixstatic.com/media/2c3d7b_82a57891a9bf4c1f938f772967e22bbc~mv2.jpg' },
  { label: 'Flexible Learning Icon', url: 'https://static.wixstatic.com/media/81bfa3_b1e1da981c734076a2c8305733190a61~mv2.png' },
  { label: '3-Year Validity Icon', url: 'https://static.wixstatic.com/media/2c3d7b_da911de336714a9cb0e32d5b2cec49b3~mv2.jpg' },
  { label: 'Recertification Icon', url: 'https://static.wixstatic.com/media/2c3d7b_f0327b6872624c5bbb9b7e00a185e1c4~mv2.jpg' },
  { label: 'Experienced Instructors Icon', url: 'https://static.wixstatic.com/media/2c3d7b_fa9106025dc2418188e9f01cf93c78c4~mv2.jpg' },
  { label: 'Kanova Life Light Logo (Footer)', url: '/images/logo-light.png' }
];

function ImageField({ label, value, onChange }) {
  const previewSrc = wixClient.resolveImageUrl(value, '');
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadSuccess('');
    try {
      const uploadedUrl = await wixClient.uploadMediaFile(file);
      onChange(uploadedUrl);
      setUploadSuccess('Uploaded to Wix Media! Click Save below to update the CMS.');
    } catch (err) {
      setUploadError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div className="manager-image-fields">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              style={{ fontWeight: 600 }}
            >
              {uploading ? 'Uploading to Wix Media...' : '📁 Upload from Computer'}
            </button>
            <select
              className="form-select"
              style={{ flex: 1, minWidth: '180px' }}
              value=""
              disabled={uploading}
              onChange={(e) => {
                if (e.target.value) {
                  setUploadError('');
                  setUploadSuccess('');
                  onChange(e.target.value);
                }
              }}
            >
              <option value="">Or pick from existing site images...</option>
              {MEDIA_PRESETS.map((m) => (
                <option key={m.url} value={m.url}>{m.label}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            className="form-input"
            placeholder="https://static.wixstatic.com/media/... or /images/..."
            value={value || ''}
            onChange={(e) => {
              setUploadError('');
              setUploadSuccess('');
              onChange(e.target.value);
            }}
          />
          {uploadError && (
            <div style={{ fontSize: '0.82rem', color: '#dc2626', fontWeight: 500 }}>{uploadError}</div>
          )}
          {uploadSuccess && (
            <div style={{ fontSize: '0.82rem', color: '#15803d', fontWeight: 600 }}>{uploadSuccess}</div>
          )}
        </div>
        {previewSrc && (
          <div style={{ width: '96px', height: '72px', borderRadius: '8px', border: '1px solid var(--border)', overflow: 'hidden', background: '#f8fafc', flexShrink: 0 }}>
            <img src={previewSrc} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function HomeManagerPage() {
  const [session, setSession] = useState(() => wixClient.getMemberSession());
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginInfo, setLoginInfo] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('all'); // 'all' | sectionKey
  const [savingKey, setSavingKey] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);

  // PageContent section states
  const [sectionIds, setSectionIds] = useState({});
  const [heroForm, setHeroForm] = useState({
    badgeIcon: '🛡️',
    badge: 'Canadian Red Cross Training Partner',
    title: '',
    subtitle: '',
    imageUrl: '',
    buttonText: '',
    buttonLink: '/courses',
    secondaryButtonText: 'View Locations',
    secondaryButtonLink: '/locations'
  });
  const [trustItems, setTrustItems] = useState([]);
  const [aboutForm, setAboutForm] = useState({
    eyebrow: '',
    title: '',
    description: '',
    points: '',
    buttonText: '',
    buttonLink: '/courses',
    imageUrl: ''
  });
  const [coursesSecForm, setCoursesSecForm] = useState({
    eyebrow: '',
    title: '',
    subtitle: '',
    allTabLabel: 'All Categories',
    learnMoreLabel: 'Learn More →',
    comingSoonBadge: 'Coming Soon',
    buttonText: '',
    buttonLink: '/courses'
  });
  const [categoriesList, setCategoriesList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [courseFilterCat, setCourseFilterCat] = useState('all');
  const [highlightsSecForm, setHighlightsSecForm] = useState({
    eyebrow: '',
    title: '',
    subtitle: ''
  });
  const [highlightsList, setHighlightsList] = useState([]);
  const [newHighlight, setNewHighlight] = useState({ title: '', description: '', imageUrl: '', order: 7 });

  const [newsletterForm, setNewsletterForm] = useState({
    eyebrow: '',
    title: '',
    description: '',
    placeholder: 'Enter your email address...',
    buttonText: 'Subscribe →',
    privacyText: 'We respect your privacy. Unsubscribe anytime with one click.',
    successMessage: '🎉 Thank you for subscribing! You will receive our latest course updates and offers.'
  });
  const [corporateForm, setCorporateForm] = useState({
    eyebrow: '',
    title: '',
    description: '',
    buttonText: '',
    buttonLink: '/locations'
  });
  const [faqSecForm, setFaqSecForm] = useState({
    eyebrow: '',
    title: '',
    allTabLabel: 'All Questions'
  });
  const [faqCategoriesList, setFaqCategoriesList] = useState([]);
  const [faqsList, setFaqsList] = useState([]);
  const [newFaq, setNewFaq] = useState({ q: '', a: '', order: 13 });

  // Footer section states
  const [footerBrand, setFooterBrand] = useState({ id: null, title: 'Kanova Life', description: '', imageUrl: '/images/logo-light.png' });
  const [footerLocations, setFooterLocations] = useState({ id: null, title: 'Locations:', description: '' });
  const [footerQuickLinksHeadingId, setFooterQuickLinksHeadingId] = useState(null);
  const [footerQuickLinksHeading, setFooterQuickLinksHeading] = useState('Quick Links');
  const [footerQuickLinks, setFooterQuickLinks] = useState([]);
  const [newQuickLink, setNewQuickLink] = useState({ title: '', linkUrl: '/', order: 9 });
  const [footerCertsHeadingId, setFooterCertsHeadingId] = useState(null);
  const [footerCertsHeading, setFooterCertsHeading] = useState('Certifications');
  const [footerCerts, setFooterCerts] = useState([]);
  const [newCert, setNewCert] = useState({ title: '', linkUrl: '/courses', order: 5 });
  const [footerSocials, setFooterSocials] = useState([]);
  const [newSocial, setNewSocial] = useState({ title: '', linkUrl: 'https://', order: 5 });
  const [footerCopyrightId, setFooterCopyrightId] = useState(null);
  const [footerCopyright, setFooterCopyright] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const defaults = wixClient.getDefaultPageContent('home');
      const [pc, hl, fq, crs, ft] = await Promise.all([
        wixClient.getPageContent('home'),
        wixClient.getHomeHighlights(),
        wixClient.getFAQs(),
        wixClient.getCourses(),
        wixClient.getFooterContent()
      ]);

      const ids = {};
      Object.keys(pc || {}).forEach((k) => {
        if (pc[k]?.id) ids[k] = pc[k].id;
      });
      setSectionIds(ids);

      const h = { ...defaults.hero, ...(pc.hero || {}) };
      const hExtra = wixClient.parseSectionJson(h.points, {
        badgeIcon: '🛡️',
        secondaryButtonText: 'View Locations',
        secondaryButtonLink: '/locations'
      });
      const hasSavedBadgeIcon = Object.prototype.hasOwnProperty.call(hExtra, 'badgeIcon');
      const loadedBadgeIcon = hasSavedBadgeIcon ? String(hExtra.badgeIcon ?? '').trim() : '🛡️';
      const loadedBadgeText = stripLeadingBadgeIcon(
        h.badge !== undefined && h.badge !== null ? h.badge : 'Canadian Red Cross Training Partner',
        loadedBadgeIcon
      );
      setHeroForm({
        badgeIcon: loadedBadgeIcon,
        badge: loadedBadgeText,
        title: h.title || '',
        subtitle: h.subtitle || '',
        imageUrl: h.imageUrl || '',
        buttonText: h.buttonText || '',
        buttonLink: h.buttonLink || '/courses',
        secondaryButtonText: hExtra.secondaryButtonText || 'View Locations',
        secondaryButtonLink: hExtra.secondaryButtonLink || '/locations'
      });

      const tb = pc.trustbar || defaults.trustbar;
      const defaultTb = wixClient.parseSectionJson(defaults.trustbar.points, []);
      const parsedTb = wixClient.parseSectionJson(tb?.points, defaultTb);
      setTrustItems(Array.isArray(parsedTb) && parsedTb.length ? parsedTb : defaultTb);

      const ab = { ...defaults.about, ...(pc.about || {}) };
      setAboutForm({
        eyebrow: ab.eyebrow || '',
        title: ab.title || '',
        description: ab.description || '',
        points: ab.points || '',
        buttonText: ab.buttonText || '',
        buttonLink: ab.buttonLink || '/courses',
        imageUrl: ab.imageUrl || ''
      });

      const cs = { ...defaults.courses_section, ...(pc.courses_section || {}) };
      const csExtra = wixClient.parseSectionJson(cs.points, {
        allTabLabel: 'All Categories',
        learnMoreLabel: 'Learn More →',
        comingSoonBadge: 'Coming Soon'
      });
      setCoursesSecForm({
        eyebrow: cs.eyebrow || '',
        title: cs.title || '',
        subtitle: cs.subtitle || '',
        allTabLabel: csExtra.allTabLabel || 'All Categories',
        learnMoreLabel: csExtra.learnMoreLabel || 'Learn More →',
        comingSoonBadge: csExtra.comingSoonBadge || 'Coming Soon',
        buttonText: cs.buttonText || '',
        buttonLink: cs.buttonLink || '/courses'
      });

      const loadedCourses = crs && crs.length ? crs : wixClient.getDefaultCourses();
      setCoursesList(loadedCourses);
      setCategoriesList(wixClient.getCategories(loadedCourses, csExtra.categories));

      const hs = { ...defaults.highlights_section, ...(pc.highlights_section || {}) };
      setHighlightsSecForm({
        eyebrow: hs.eyebrow || '',
        title: hs.title || '',
        subtitle: hs.subtitle || ''
      });

      const hlArr = hl && hl.length ? hl : wixClient.getDefaultHomeHighlights();
      setHighlightsList(hlArr);
      setNewHighlight((prev) => ({ ...prev, order: hlArr.length + 1 }));

      const nl = { ...defaults.newsletter, ...(pc.newsletter || {}) };
      const nlExtra = wixClient.parseSectionJson(nl.points, {
        privacyText: 'We respect your privacy. Unsubscribe anytime with one click.',
        successMessage: '🎉 Thank you for subscribing! You will receive our latest course updates and offers.'
      });
      setNewsletterForm({
        eyebrow: nl.eyebrow || '',
        title: nl.title || '',
        description: nl.description || '',
        placeholder: nl.subtitle || 'Enter your email address...',
        buttonText: nl.buttonText || 'Subscribe →',
        privacyText: nlExtra.privacyText || '',
        successMessage: nlExtra.successMessage || ''
      });

      const cp = { ...defaults.corporate, ...(pc.corporate || {}) };
      setCorporateForm({
        eyebrow: cp.eyebrow || '',
        title: cp.title || '',
        description: cp.description || '',
        buttonText: cp.buttonText || '',
        buttonLink: cp.buttonLink || '/locations'
      });

      const fs = { ...defaults.faq_section, ...(pc.faq_section || {}) };
      const fsExtra = wixClient.parseSectionJson(fs.points, {
        allTabLabel: 'All Questions',
        categories: []
      });
      setFaqSecForm({
        eyebrow: fs.eyebrow || '',
        title: fs.title || '',
        allTabLabel: fsExtra.allTabLabel || 'All Questions'
      });

      const fqArr = fq && fq.length ? fq : wixClient.getDefaultFAQs();
      setFaqsList(fqArr);
      setFaqCategoriesList(wixClient.getFaqCategories(fqArr, fsExtra.categories));
      setNewFaq((prev) => ({ ...prev, order: fqArr.length + 1 }));

      const defaultFt = wixClient.getDefaultFooterContent();
      const ftData = ft || defaultFt;
      setFooterBrand({
        id: ftData.brand?.id || null,
        title: ftData.brand?.title || defaultFt.brand.title,
        description: ftData.brand?.description ?? defaultFt.brand.description,
        imageUrl: ftData.brand?.imageUrl || defaultFt.brand.imageUrl
      });
      setFooterLocations({
        id: ftData.locations?.id || null,
        title: ftData.locations?.title || defaultFt.locations.title,
        description: ftData.locations?.description ?? defaultFt.locations.description
      });
      setFooterQuickLinksHeadingId(ftData.quickLinksHeadingId || null);
      setFooterQuickLinksHeading(ftData.quickLinksHeading || defaultFt.quickLinksHeading);

      const rawQl = Array.isArray(ftData.quickLinks) && ftData.quickLinks.length
        ? [...ftData.quickLinks]
        : [...defaultFt.quickLinks];
      const requiredQl = [
        { id: 'ql-about', title: 'About Us', linkUrl: '/about', order: rawQl.length + 1 },
        { id: 'ql-contact', title: 'Contact Us', linkUrl: '/contact', order: rawQl.length + 2 },
        { id: 'ql-feedback', title: 'Feedback', linkUrl: '/feedback', order: rawQl.length + 3 },
        { id: 'ql-policy', title: 'Policy', linkUrl: '/policy', order: rawQl.length + 4 }
      ];
      requiredQl.forEach((req) => {
        const exists = rawQl.some(
          (q) => (q.linkUrl || '').toLowerCase().includes(req.linkUrl) || (q.title || '').toLowerCase() === req.title.toLowerCase()
        );
        if (!exists) rawQl.push(req);
      });
      setFooterQuickLinks(rawQl);
      setNewQuickLink((prev) => ({ ...prev, order: rawQl.length + 1 }));

      setFooterCertsHeadingId(ftData.certificationsHeadingId || null);
      setFooterCertsHeading(ftData.certificationsHeading || defaultFt.certificationsHeading);
      const rawCerts = Array.isArray(ftData.certifications) && ftData.certifications.length
        ? ftData.certifications
        : defaultFt.certifications;
      setFooterCerts(rawCerts);
      setNewCert((prev) => ({ ...prev, order: rawCerts.length + 1 }));

      const rawSocials = Array.isArray(ftData.socialLinks) && ftData.socialLinks.length
        ? ftData.socialLinks
        : (defaultFt.socialLinks || []);
      setFooterSocials(rawSocials);
      setNewSocial((prev) => ({ ...prev, order: rawSocials.length + 1 }));

      setFooterCopyrightId(ftData.copyrightId || null);
      setFooterCopyright(ftData.copyright || defaultFt.copyright);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadAll();
    }
  }, [session]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginInfo('');
    setLoggingIn(true);
    try {
      const mem = await wixClient.loginMember(loginEmail, loginPassword);
      setSession(mem);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoginError('');
    setLoginInfo('');
    if (!loginEmail.trim()) {
      setLoginError('Please enter your admin email above first, then click Forgot / Set Password.');
      return;
    }
    setSendingReset(true);
    try {
      await wixClient.sendPasswordResetEmail(loginEmail);
      setLoginInfo(`Password reset link sent to ${loginEmail.trim()}. Please check your inbox.`);
    } catch (err) {
      setLoginError(err?.message || 'Could not send password reset email.');
    } finally {
      setSendingReset(false);
    }
  };

  const handleLogout = () => {
    wixClient.logoutMember();
    setSession(null);
  };

  const saveSection = async (sectionKey, payload, label) => {
    setSavingKey(sectionKey);
    setStatusMsg(null);
    try {
      const saved = await wixClient.upsertPageContentSection('home', sectionKey, payload, sectionIds[sectionKey]);
      if (saved?.id) {
        setSectionIds((prev) => ({ ...prev, [sectionKey]: saved.id }));
      }
      setStatusMsg({ type: 'success', text: `Saved "${label}" to Wix CMS! Changes are live on the Home Page.` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || `Failed to save ${label}.` });
    } finally {
      setSavingKey('');
    }
  };

  const saveHero = () => {
    const cleanIcon = String(heroForm.badgeIcon ?? '').trim();
    const cleanBadge = stripLeadingBadgeIcon(heroForm.badge, cleanIcon);
    return saveSection('hero', {
      badge: cleanBadge,
      title: heroForm.title,
      subtitle: heroForm.subtitle,
      imageUrl: heroForm.imageUrl,
      buttonText: heroForm.buttonText,
      buttonLink: heroForm.buttonLink,
      points: JSON.stringify({
        badgeIcon: cleanIcon,
        secondaryButtonText: heroForm.secondaryButtonText,
        secondaryButtonLink: heroForm.secondaryButtonLink
      })
    }, 'Hero Section');
  };

  const saveTrustBar = () => saveSection('trustbar', {
    title: 'Trust Bar',
    points: JSON.stringify(trustItems)
  }, 'Trust Bar (4 Boxes)');

  const saveAbout = () => saveSection('about', {
    eyebrow: aboutForm.eyebrow,
    title: aboutForm.title,
    description: aboutForm.description,
    points: aboutForm.points,
    buttonText: aboutForm.buttonText,
    buttonLink: aboutForm.buttonLink,
    imageUrl: aboutForm.imageUrl
  }, 'About Kanova Life Section');

  const saveCoursesSec = () => saveSection('courses_section', {
    eyebrow: coursesSecForm.eyebrow,
    title: coursesSecForm.title,
    subtitle: coursesSecForm.subtitle,
    buttonText: coursesSecForm.buttonText,
    buttonLink: coursesSecForm.buttonLink,
    points: JSON.stringify({
      allTabLabel: coursesSecForm.allTabLabel,
      learnMoreLabel: coursesSecForm.learnMoreLabel,
      comingSoonBadge: coursesSecForm.comingSoonBadge,
      categories: categoriesList.map((cat, idx) => ({
        id: cat.id,
        name: (cat.name || '').trim(),
        shortName: (cat.shortName || '').trim(),
        isComingSoon: Boolean(cat.isComingSoon),
        note: (cat.note || '').trim(),
        order: idx + 1
      }))
    })
  }, 'Courses & Categories Section');

  const saveCourseItem = async (course) => {
    setSavingKey(`course-${course.id}`);
    setStatusMsg(null);
    try {
      await wixClient.saveCourse(course);
      const refreshed = await wixClient.getCourses();
      if (refreshed && refreshed.length) setCoursesList(refreshed);
      setStatusMsg({ type: 'success', text: `Saved course "${course.title}" to Wix CMS! Changes are live on Home & Courses pages.` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || `Failed to save course "${course.title}".` });
    } finally {
      setSavingKey('');
    }
  };

  const saveHighlightsSec = () => saveSection('highlights_section', {
    eyebrow: highlightsSecForm.eyebrow,
    title: highlightsSecForm.title,
    subtitle: highlightsSecForm.subtitle
  }, 'Course Highlights Header');

  const saveNewsletter = () => saveSection('newsletter', {
    eyebrow: newsletterForm.eyebrow,
    title: newsletterForm.title,
    description: newsletterForm.description,
    subtitle: newsletterForm.placeholder,
    buttonText: newsletterForm.buttonText,
    points: JSON.stringify({
      privacyText: newsletterForm.privacyText,
      successMessage: newsletterForm.successMessage
    })
  }, 'Newsletter Section');

  const saveCorporate = () => saveSection('corporate', {
    eyebrow: corporateForm.eyebrow,
    title: corporateForm.title,
    description: corporateForm.description,
    buttonText: corporateForm.buttonText,
    buttonLink: corporateForm.buttonLink
  }, 'Corporate / Group Training CTA');

  const moveFaqCategory = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= faqCategoriesList.length) return;
    const next = [...faqCategoriesList];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setFaqCategoriesList(next.map((c, i) => ({ ...c, order: i + 1 })));
  };

  const saveFaqSec = () => {
    const sortedCats = [...faqCategoriesList]
      .map((c, idx) => ({
        key: (c.key || c.label || '').trim(),
        label: (c.label || c.key || '').trim(),
        order: Number(c.order) || idx + 1
      }))
      .filter((c) => c.key && c.label)
      .sort((a, b) => a.order - b.order)
      .map((c, idx) => ({ ...c, order: idx + 1 }));
    setFaqCategoriesList(sortedCats);
    return saveSection('faq_section', {
      eyebrow: faqSecForm.eyebrow,
      title: faqSecForm.title,
      points: JSON.stringify({
        allTabLabel: (faqSecForm.allTabLabel || '').trim() || 'All Questions',
        categories: sortedCats
      })
    }, 'FAQ Header & Category Tabs');
  };

  const handleSaveHighlightItem = async (item) => {
    setSavingKey(`hl-${item.id}`);
    setStatusMsg(null);
    try {
      await wixClient.saveHomeHighlight(item);
      const refreshed = await wixClient.getHomeHighlights();
      setHighlightsList(refreshed);
      setStatusMsg({ type: 'success', text: `Saved highlight "${item.title}"!` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save highlight.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleAddHighlight = async (e) => {
    e.preventDefault();
    if (!newHighlight.title.trim()) return;
    setSavingKey('hl-new');
    setStatusMsg(null);
    try {
      await wixClient.saveHomeHighlight(newHighlight);
      const refreshed = await wixClient.getHomeHighlights();
      setHighlightsList(refreshed);
      setNewHighlight({ title: '', description: '', imageUrl: '', order: refreshed.length + 1 });
      setStatusMsg({ type: 'success', text: 'Added new highlight card!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to add highlight.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleDeleteHighlight = async (item) => {
    if (!window.confirm(`Delete highlight "${item.title}"?`)) return;
    setSavingKey(`hl-del-${item.id}`);
    setStatusMsg(null);
    try {
      await wixClient.deleteHomeHighlight(item.id);
      const refreshed = await wixClient.getHomeHighlights();
      setHighlightsList(refreshed);
      setStatusMsg({ type: 'success', text: `Deleted highlight "${item.title}".` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to delete highlight.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleSaveFaqItem = async (faq) => {
    setSavingKey(`faq-${faq.id}`);
    setStatusMsg(null);
    try {
      await wixClient.saveFAQ(faq);
      const refreshed = await wixClient.getFAQs();
      setFaqsList(refreshed);
      setFaqCategoriesList((prev) => wixClient.getFaqCategories(refreshed, prev));
      setStatusMsg({ type: 'success', text: 'Saved FAQ item!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save FAQ.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleAddFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.q.trim() || !newFaq.a.trim()) return;
    setSavingKey('faq-new');
    setStatusMsg(null);
    try {
      await wixClient.saveFAQ(newFaq);
      const refreshed = await wixClient.getFAQs();
      setFaqsList(refreshed);
      setFaqCategoriesList((prev) => wixClient.getFaqCategories(refreshed, prev));
      setNewFaq({ q: '', a: '', order: refreshed.length + 1 });
      setStatusMsg({ type: 'success', text: 'Added new FAQ!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to add FAQ.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleDeleteFaq = async (faq) => {
    if (!window.confirm(`Delete FAQ "${faq.q}"?`)) return;
    setSavingKey(`faq-del-${faq.id}`);
    setStatusMsg(null);
    try {
      await wixClient.deleteFAQ(faq.id);
      const refreshed = await wixClient.getFAQs();
      setFaqsList(refreshed);
      setFaqCategoriesList((prev) => wixClient.getFaqCategories(refreshed, prev));
      setStatusMsg({ type: 'success', text: 'Deleted FAQ item.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to delete FAQ.' });
    } finally {
      setSavingKey('');
    }
  };

  const refreshFooter = async () => {
    const ftData = await wixClient.getFooterContent();
    if (!ftData) return;
    if (ftData.brand) {
      setFooterBrand({
        id: ftData.brand.id || null,
        title: ftData.brand.title || 'Kanova Life',
        description: ftData.brand.description || '',
        imageUrl: ftData.brand.imageUrl || '/images/logo-light.png'
      });
    }
    if (ftData.locations) {
      setFooterLocations({
        id: ftData.locations.id || null,
        title: ftData.locations.title || 'Locations:',
        description: ftData.locations.description || ''
      });
    }
    setFooterQuickLinksHeadingId(ftData.quickLinksHeadingId || null);
    setFooterQuickLinksHeading(ftData.quickLinksHeading || 'Quick Links');
    const rawQl = Array.isArray(ftData.quickLinks) ? [...ftData.quickLinks] : [];
    const requiredQl = [
      { id: 'ql-about', title: 'About Us', linkUrl: '/about', order: rawQl.length + 1 },
      { id: 'ql-contact', title: 'Contact Us', linkUrl: '/contact', order: rawQl.length + 2 },
      { id: 'ql-feedback', title: 'Feedback', linkUrl: '/feedback', order: rawQl.length + 3 },
      { id: 'ql-policy', title: 'Policy', linkUrl: '/policy', order: rawQl.length + 4 }
    ];
    requiredQl.forEach((req) => {
      const exists = rawQl.some(
        (q) => (q.linkUrl || '').toLowerCase().includes(req.linkUrl) || (q.title || '').toLowerCase() === req.title.toLowerCase()
      );
      if (!exists) rawQl.push(req);
    });
    setFooterQuickLinks(rawQl);
    setFooterCertsHeadingId(ftData.certificationsHeadingId || null);
    setFooterCertsHeading(ftData.certificationsHeading || 'Certifications');
    setFooterCerts(Array.isArray(ftData.certifications) ? ftData.certifications : []);
    setFooterSocials(Array.isArray(ftData.socialLinks) ? ftData.socialLinks : []);
    setFooterCopyrightId(ftData.copyrightId || null);
    if (ftData.copyright !== undefined) setFooterCopyright(ftData.copyright || '');
  };

  const handleSaveFooterBrand = async () => {
    setSavingKey('ft-brand');
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        id: footerBrand.id,
        section: 'brand',
        title: footerBrand.title,
        description: footerBrand.description,
        imageUrl: footerBrand.imageUrl,
        order: 1
      });
      await refreshFooter();
      setStatusMsg({ type: 'success', text: 'Saved Footer Brand & Logo!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save Footer Brand.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleSaveFooterLocations = async () => {
    setSavingKey('ft-locations');
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        id: footerLocations.id,
        section: 'locations',
        title: footerLocations.title,
        description: footerLocations.description,
        order: 1
      });
      await refreshFooter();
      setStatusMsg({ type: 'success', text: 'Saved Footer Locations line!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save Footer Locations.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleSaveFooterHeading = async (kind) => {
    const isQl = kind === 'quick_links';
    setSavingKey(isQl ? 'ft-ql-head' : 'ft-cert-head');
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        id: isQl ? footerQuickLinksHeadingId : footerCertsHeadingId,
        section: isQl ? 'heading_quick_links' : 'heading_certifications',
        title: isQl ? footerQuickLinksHeading : footerCertsHeading,
        order: 1
      });
      await refreshFooter();
      setStatusMsg({ type: 'success', text: `Saved ${isQl ? 'Quick Links' : 'Certifications'} heading!` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save footer heading.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleSaveFooterLink = async (section, item) => {
    setSavingKey(`ft-link-${item.id || item.title}`);
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        id: item.id,
        section,
        title: item.title,
        linkUrl: item.linkUrl,
        order: Number(item.order) || 1
      });
      await refreshFooter();
      setStatusMsg({ type: 'success', text: `Saved "${item.title}"!` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save footer link.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleAddFooterLink = async (e, section) => {
    e.preventDefault();
    const draft = section === 'quick_link' ? newQuickLink : newCert;
    if (!draft.title.trim()) return;
    setSavingKey(`ft-add-${section}`);
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        section,
        title: draft.title,
        linkUrl: draft.linkUrl || '/',
        order: Number(draft.order) || 1
      });
      await refreshFooter();
      if (section === 'quick_link') {
        setNewQuickLink({ title: '', linkUrl: '/', order: footerQuickLinks.length + 2 });
      } else {
        setNewCert({ title: '', linkUrl: '/courses', order: footerCerts.length + 2 });
      }
      setStatusMsg({ type: 'success', text: `Added "${draft.title}" to Footer!` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to add footer link.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleDeleteFooterLink = async (item) => {
    if (!window.confirm(`Delete footer link "${item.title}"?`)) return;
    setSavingKey(`ft-del-${item.id}`);
    setStatusMsg(null);
    try {
      await wixClient.deleteFooterItem(item.id);
      await refreshFooter();
      setStatusMsg({ type: 'success', text: `Deleted "${item.title}".` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to delete footer link.' });
    } finally {
      setSavingKey('');
    }
  };

  const handleSaveFooterCopyright = async () => {
    setSavingKey('ft-copyright');
    setStatusMsg(null);
    try {
      await wixClient.saveFooterItem({
        id: footerCopyrightId,
        section: 'copyright',
        title: footerCopyright,
        order: 1
      });
      await refreshFooter();
      setStatusMsg({ type: 'success', text: 'Saved Footer Copyright text!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Failed to save Footer Copyright.' });
    } finally {
      setSavingKey('');
    }
  };

  if (!session) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0b1329' }} />}>
        <ManagerLoginCard
          title="Home Page Manager"
          description="Protected admin area. Sign in with your authorized Wix account to edit every heading, text, button, image, highlight, FAQ, and footer element on your Home Page."
          switchHref="/schedule-manager"
          switchLabel="📅 Schedule Manager →"
          loginEmail={loginEmail}
          setLoginEmail={setLoginEmail}
          loginPassword={loginPassword}
          setLoginPassword={setLoginPassword}
          loginError={loginError}
          loginInfo={loginInfo}
          loggingIn={loggingIn}
          sendingReset={sendingReset}
          onSubmit={handleLogin}
          onForgotPassword={handleForgotPassword}
        />
      </Suspense>
    );
  }

  const navSections = [
    { key: 'all', label: 'All Sections' },
    { key: 'hero', label: '1. Hero' },
    { key: 'trustbar', label: '2. Trust Bar' },
    { key: 'about', label: '3. About' },
    { key: 'courses', label: '4. Courses & Categories' },
    { key: 'highlights', label: '5. Highlights' },
    { key: 'newsletter', label: '6. Newsletter' },
    { key: 'corporate', label: '7. Group CTA' },
    { key: 'faqs', label: '8. FAQs' },
    { key: 'footer', label: '9. Footer' }
  ];

  const show = (k) => activeSection === 'all' || activeSection === k;

  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="manager-topbar">
        <div className="manager-topbar-left">
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} title="Go to Kanova Life Home">
            <img src="/images/logo-light.png" alt="Kanova Life" style={{ height: '36px', width: 'auto', display: 'block' }} />
          </a>
          <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>Home Page Manager</span>
          <span style={{ background: '#16a34a', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
            Protected ({session.email})
          </span>
        </div>
        <div className="manager-topbar-actions">
          <a
            href="/schedule-manager"
            style={{
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #475569',
              padding: '7px 14px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              textDecoration: 'none',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📅 Schedule Manager
          </a>
          <a href="/" style={{ color: '#94a3b8', fontSize: '0.9rem', textDecoration: 'none', fontWeight: 600 }}>
            &larr; View Home Page
          </a>
          <button
            type="button"
            onClick={handleLogout}
            style={{ background: '#334155', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="container manager-main">
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {navSections.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`btn btn-sm ${activeSection === s.key ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSection(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div style={{
            background: statusMsg.type === 'success' ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${statusMsg.type === 'success' ? '#86efac' : '#fca5a5'}`,
            color: statusMsg.type === 'success' ? '#166534' : '#b91c1c',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '0.92rem',
            fontWeight: 600,
            marginBottom: '20px'
          }}>
            {statusMsg.text}
          </div>
        )}

        {loading ? (
          <div className="booking-card"><p>Loading Home Page content from Wix CMS...</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* 1. HERO SECTION */}
            {show('hero') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>1. Hero Section (Top Banner)</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Top pill badge, main headline, subtitle, background photo, and both hero buttons.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'hero'} onClick={saveHero}>
                    {savingKey === 'hero' ? 'Saving...' : 'Save Hero Section'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '14px' }}>
                  <div className="manager-grid-hero-badge">
                    <div>
                      <label className="form-label">Badge Icon (Optional)</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Empty = no icon"
                          style={{ fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', inherit" }}
                          value={heroForm.badgeIcon}
                          onChange={(e) => setHeroForm({ ...heroForm, badgeIcon: e.target.value })}
                        />
                        {heroForm.badgeIcon.trim() && (
                          <span title="Icon Preview" style={{ width: '36px', height: '36px', borderRadius: '8px', border: '1px solid var(--border)', background: '#f8fafc', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <EmojiIcon value={heroForm.badgeIcon} size="20px" />
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="form-label">Top Pill Badge Text</label>
                      <input type="text" className="form-input" value={heroForm.badge} onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Main Hero Heading (H1)</label>
                    <input type="text" className="form-input" value={heroForm.title} onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Hero Subtitle</label>
                    <textarea rows={3} className="form-textarea" value={heroForm.subtitle} onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })} />
                  </div>
                  <ImageField label="Hero Background Image URL" value={heroForm.imageUrl} onChange={(val) => setHeroForm({ ...heroForm, imageUrl: val })} />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Primary Button Text</label>
                      <input type="text" className="form-input" value={heroForm.buttonText} onChange={(e) => setHeroForm({ ...heroForm, buttonText: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Primary Button Link</label>
                      <input type="text" className="form-input" value={heroForm.buttonLink} onChange={(e) => setHeroForm({ ...heroForm, buttonLink: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Secondary Button Text</label>
                      <input type="text" className="form-input" value={heroForm.secondaryButtonText} onChange={(e) => setHeroForm({ ...heroForm, secondaryButtonText: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Secondary Button Link</label>
                      <input type="text" className="form-input" value={heroForm.secondaryButtonLink} onChange={(e) => setHeroForm({ ...heroForm, secondaryButtonLink: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. TRUST BAR */}
            {show('trustbar') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>2. Trust Stats Bar (4 Info Boxes)</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Edit the icon, title, and subtitle of each of the 4 trust boxes below the hero.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'trustbar'} onClick={saveTrustBar}>
                    {savingKey === 'trustbar' ? 'Saving...' : 'Save Trust Bar'}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
                  {trustItems.map((item, idx) => (
                    <div key={idx} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '10px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--secondary)' }}>Box #{idx + 1}</div>
                      <div>
                        <label className="form-label">Icon / Emoji (Optional)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Empty = no icon"
                            style={{ fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', inherit" }}
                            value={item.icon || ''}
                            onChange={(e) => {
                              const next = [...trustItems];
                              next[idx] = { ...next[idx], icon: e.target.value };
                              setTrustItems(next);
                            }}
                          />
                          {(item.icon || '').trim() && (
                            <span title="Icon Preview" style={{ width: '36px', height: '36px', borderRadius: '8px', border: '1px solid var(--border)', background: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <EmojiIcon value={item.icon} size="20px" />
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="form-label">Label</label>
                        <input
                          type="text"
                          className="form-input"
                          value={item.label || ''}
                          onChange={(e) => {
                            const next = [...trustItems];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setTrustItems(next);
                          }}
                        />
                      </div>
                      <div>
                        <label className="form-label">Subtext</label>
                        <input
                          type="text"
                          className="form-input"
                          value={item.sub || ''}
                          onChange={(e) => {
                            const next = [...trustItems];
                            next[idx] = { ...next[idx], sub: e.target.value };
                            setTrustItems(next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. ABOUT SECTION */}
            {show('about') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>3. About Kanova Life Section</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Eyebrow, heading, paragraph, bullet points, button, and right-side photo.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'about'} onClick={saveAbout}>
                    {savingKey === 'about' ? 'Saving...' : 'Save About Section'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Small Eyebrow Label</label>
                      <input type="text" className="form-input" value={aboutForm.eyebrow} onChange={(e) => setAboutForm({ ...aboutForm, eyebrow: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Section Heading</label>
                      <input type="text" className="form-input" value={aboutForm.title} onChange={(e) => setAboutForm({ ...aboutForm, title: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Description Paragraph</label>
                    <textarea rows={3} className="form-textarea" value={aboutForm.description} onChange={(e) => setAboutForm({ ...aboutForm, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Checkmark Bullet Points (one per line)</label>
                    <textarea rows={3} className="form-textarea" value={aboutForm.points} onChange={(e) => setAboutForm({ ...aboutForm, points: e.target.value })} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Button Text</label>
                      <input type="text" className="form-input" value={aboutForm.buttonText} onChange={(e) => setAboutForm({ ...aboutForm, buttonText: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Button Link</label>
                      <input type="text" className="form-input" value={aboutForm.buttonLink} onChange={(e) => setAboutForm({ ...aboutForm, buttonLink: e.target.value })} />
                    </div>
                  </div>
                  <ImageField label="About Section Image URL" value={aboutForm.imageUrl} onChange={(val) => setAboutForm({ ...aboutForm, imageUrl: val })} />
                </div>
              </div>
            )}

            {/* 4. COURSES SECTION HEADER, CATEGORIES & COURSE CARDS */}
            {show('courses') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>4. Courses &amp; Programs (Labels, Categories &amp; Cards)</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Edit section headings, the 7 category tabs &amp; headings, and individual course cards.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'courses_section'} onClick={saveCoursesSec}>
                    {savingKey === 'courses_section' ? 'Saving...' : 'Save Labels & Categories'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Small Eyebrow Label</label>
                      <input type="text" className="form-input" value={coursesSecForm.eyebrow} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, eyebrow: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Section Heading</label>
                      <input type="text" className="form-input" value={coursesSecForm.title} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, title: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Section Subtitle</label>
                    <input type="text" className="form-input" value={coursesSecForm.subtitle} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, subtitle: e.target.value })} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">&quot;All Categories&quot; Tab Text</label>
                      <input type="text" className="form-input" value={coursesSecForm.allTabLabel} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, allTabLabel: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Course Card Link Text</label>
                      <input type="text" className="form-input" value={coursesSecForm.learnMoreLabel} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, learnMoreLabel: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">&quot;Coming Soon&quot; Badge Text</label>
                      <input type="text" className="form-input" value={coursesSecForm.comingSoonBadge} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, comingSoonBadge: e.target.value })} />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Bottom CTA Button Text</label>
                      <input type="text" className="form-input" value={coursesSecForm.buttonText} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, buttonText: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Bottom CTA Button Link</label>
                      <input type="text" className="form-input" value={coursesSecForm.buttonLink} onChange={(e) => setCoursesSecForm({ ...coursesSecForm, buttonLink: e.target.value })} />
                    </div>
                  </div>
                </div>

                {/* CATEGORY TABS & HEADINGS EDITOR */}
                <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>Category Tabs &amp; Section Headings ({categoriesList.length})</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '2px 0 0' }}>Edit the pill tab names and category headings shown on the Home &amp; Courses pages.</p>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'courses_section'} onClick={saveCoursesSec}>
                      {savingKey === 'courses_section' ? 'Saving...' : 'Save Categories'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                    {categoriesList.map((cat, idx) => (
                      <div key={cat.id} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--secondary)' }}>Category #{idx + 1}</span>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(cat.isComingSoon)}
                              onChange={(e) => {
                                const next = [...categoriesList];
                                next[idx] = { ...next[idx], isComingSoon: e.target.checked };
                                setCategoriesList(next);
                              }}
                            />
                            Coming Soon
                          </label>
                        </div>
                        <div>
                          <label className="form-label">Tab Pill Label</label>
                          <input
                            type="text"
                            className="form-input"
                            value={cat.shortName || ''}
                            onChange={(e) => {
                              const next = [...categoriesList];
                              next[idx] = { ...next[idx], shortName: e.target.value };
                              setCategoriesList(next);
                            }}
                          />
                        </div>
                        <div>
                          <label className="form-label">Category Section Heading</label>
                          <input
                            type="text"
                            className="form-input"
                            value={cat.name || ''}
                            onChange={(e) => {
                              const next = [...categoriesList];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setCategoriesList(next);
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* INDIVIDUAL COURSE CARDS EDITOR */}
                <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>Course Cards ({coursesList.length})</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '2px 0 0' }}>
                        Course <strong>Name</strong>, <strong>Price</strong>, and <strong>Image</strong> (when set in Store) sync automatically from <strong>Wix Dashboard → Catalog → Store Products</strong>. Edit badges, categories, descriptions, and fallback images below.
                      </p>
                    </div>
                    <select
                      className="form-select manager-filter-select"
                      value={courseFilterCat}
                      onChange={(e) => setCourseFilterCat(e.target.value)}
                    >
                      <option value="all">Filter: All Categories ({coursesList.length})</option>
                      {categoriesList.map((c) => (
                        <option key={c.id} value={c.id}>{c.shortName || c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'grid', gap: '14px' }}>
                    {coursesList
                      .map((course, idx) => ({ course, idx }))
                      .filter(({ course }) => {
                        if (courseFilterCat === 'all') return true;
                        let catId = (course.categoryId || '').trim().toLowerCase();
                        if (!catId && course.category) {
                          catId = 'cat-' + course.category.replace(/\s*\(\s*coming\s*soon\s*\)/i, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
                        }
                        return catId === courseFilterCat.toLowerCase();
                      })
                      .map(({ course, idx }) => (
                        <div key={course.id || idx} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              <strong>{course.title || `Course #${idx + 1}`}</strong>
                              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', background: '#fee2e2', padding: '2px 8px', borderRadius: '999px' }}>
                                ${Number(course.price || 0).toFixed(2)} CAD (Wix Store)
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={Boolean(course.isComingSoon)}
                                  onChange={(e) => {
                                    const next = [...coursesList];
                                    next[idx] = { ...next[idx], isComingSoon: e.target.checked };
                                    setCoursesList(next);
                                  }}
                                />
                                Coming Soon
                              </label>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={savingKey === `course-${course.id}`}
                                onClick={() => saveCourseItem(course)}
                              >
                                {savingKey === `course-${course.id}` ? 'Saving...' : 'Save Course'}
                              </button>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                            <div>
                              <label className="form-label">
                                Course Title{' '}
                                {course.storeSyncedName && (
                                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#15803d', background: '#dcfce7', padding: '1px 6px', borderRadius: '4px', marginLeft: '4px' }}>
                                    Synced from Wix Store
                                  </span>
                                )}
                              </label>
                              <input
                                type="text"
                                className="form-input"
                                readOnly={Boolean(course.storeSyncedName)}
                                style={course.storeSyncedName ? { background: '#e2e8f0', color: '#334155', cursor: 'not-allowed' } : undefined}
                                title={course.storeSyncedName ? 'Update this course name in Wix Dashboard → Catalog → Store Products' : undefined}
                                value={course.title || ''}
                                onChange={(e) => {
                                  if (course.storeSyncedName) return;
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                            <div>
                              <label className="form-label">Badge Label (e.g. Blended, Recertification)</label>
                              <input
                                type="text"
                                className="form-input"
                                value={course.badge || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], badge: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                            <div>
                              <label className="form-label">Category</label>
                              <select
                                className="form-select"
                                value={course.categoryId || ''}
                                onChange={(e) => {
                                  const selectedCat = categoriesList.find((c) => c.id === e.target.value);
                                  const next = [...coursesList];
                                  next[idx] = {
                                    ...next[idx],
                                    categoryId: e.target.value,
                                    category: selectedCat ? selectedCat.name : next[idx].category
                                  };
                                  setCoursesList(next);
                                }}
                              >
                                {categoriesList.map((c) => (
                                  <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                            <div>
                              <label className="form-label">Duration</label>
                              <input
                                type="text"
                                className="form-input"
                                value={course.duration || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], duration: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                            <div>
                              <label className="form-label">Format</label>
                              <input
                                type="text"
                                className="form-input"
                                value={course.format || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], format: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                            <div>
                              <label className="form-label">Certification</label>
                              <input
                                type="text"
                                className="form-input"
                                value={course.certification || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], certification: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                            <div>
                              <label className="form-label">Online Hours (Training Hours Breakdown)</label>
                              <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. 2 hours or 0 hours (In-Person Only)"
                                value={course.onlineHours || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], onlineHours: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                            <div>
                              <label className="form-label">In-Class Hours (Training Hours Breakdown)</label>
                              <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. 3 hours (In-Class)"
                                value={course.inPersonHours || ''}
                                onChange={(e) => {
                                  const next = [...coursesList];
                                  next[idx] = { ...next[idx], inPersonHours: e.target.value };
                                  setCoursesList(next);
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Description</label>
                            <textarea
                              rows={2}
                              className="form-textarea"
                              value={course.description || ''}
                              onChange={(e) => {
                                const next = [...coursesList];
                                next[idx] = { ...next[idx], description: e.target.value };
                                setCoursesList(next);
                              }}
                            />
                          </div>
                          <div>
                            <label className="form-label">Prerequisites</label>
                            <input
                              type="text"
                              className="form-input"
                              value={course.prerequisites || ''}
                              onChange={(e) => {
                                const next = [...coursesList];
                                next[idx] = { ...next[idx], prerequisites: e.target.value };
                                setCoursesList(next);
                              }}
                            />
                          </div>
                          <ImageField
                            label={course.storeSyncedImage ? 'Course Card Image (Synced from Wix Store)' : 'Course Card Image (Fallback — or add in Wix Store Products)'}
                            value={course.imageUrl || ''}
                            onChange={(val) => {
                              const next = [...coursesList];
                              next[idx] = { ...next[idx], imageUrl: val };
                              setCoursesList(next);
                            }}
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. COURSE HIGHLIGHTS */}
            {show('highlights') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>5. Course Highlights Section &amp; Cards</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Edit section heading and each highlight card&apos;s title, description, and image.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'highlights_section'} onClick={saveHighlightsSec}>
                    {savingKey === 'highlights_section' ? 'Saving...' : 'Save Section Header'}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <label className="form-label">Eyebrow</label>
                    <input type="text" className="form-input" value={highlightsSecForm.eyebrow} onChange={(e) => setHighlightsSecForm({ ...highlightsSecForm, eyebrow: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Heading</label>
                    <input type="text" className="form-input" value={highlightsSecForm.title} onChange={(e) => setHighlightsSecForm({ ...highlightsSecForm, title: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Subtitle</label>
                    <input type="text" className="form-input" value={highlightsSecForm.subtitle} onChange={(e) => setHighlightsSecForm({ ...highlightsSecForm, subtitle: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '14px', marginBottom: '20px' }}>
                  {highlightsList.map((hl, idx) => (
                    <div key={hl.id || idx} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <strong>Highlight Card #{idx + 1}</strong>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === `hl-${hl.id}`} onClick={() => handleSaveHighlightItem(hl)}>
                            {savingKey === `hl-${hl.id}` ? 'Saving...' : 'Save Card'}
                          </button>
                          {!String(hl.id).startsWith('hh-') && (
                            <button type="button" className="btn btn-secondary btn-sm" disabled={savingKey === `hl-del-${hl.id}`} onClick={() => handleDeleteHighlight(hl)} style={{ color: '#dc2626' }}>
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="manager-grid-title-order">
                        <div>
                          <label className="form-label">Card Title</label>
                          <input
                            type="text"
                            className="form-input"
                            value={hl.title || ''}
                            onChange={(e) => {
                              const next = [...highlightsList];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setHighlightsList(next);
                            }}
                          />
                        </div>
                        <div>
                          <label className="form-label">Order</label>
                          <input
                            type="number"
                            className="form-input"
                            value={hl.order ?? idx + 1}
                            onChange={(e) => {
                              const next = [...highlightsList];
                              next[idx] = { ...next[idx], order: Number(e.target.value) };
                              setHighlightsList(next);
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="form-label">Description</label>
                        <textarea
                          rows={2}
                          className="form-textarea"
                          value={hl.description || ''}
                          onChange={(e) => {
                            const next = [...highlightsList];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setHighlightsList(next);
                          }}
                        />
                      </div>
                      <ImageField
                        label="Card Image URL"
                        value={hl.imageUrl || ''}
                        onChange={(val) => {
                          const next = [...highlightsList];
                          next[idx] = { ...next[idx], imageUrl: val };
                          setHighlightsList(next);
                        }}
                      />
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddHighlight} style={{ padding: '16px', border: '1px dashed #94a3b8', borderRadius: '10px', display: 'grid', gap: '10px' }}>
                  <strong>+ Add New Highlight Card</strong>
                  <div className="manager-grid-title-order">
                    <input type="text" required className="form-input" placeholder="Card Title" value={newHighlight.title} onChange={(e) => setNewHighlight({ ...newHighlight, title: e.target.value })} />
                    <input type="number" className="form-input" placeholder="Order" value={newHighlight.order} onChange={(e) => setNewHighlight({ ...newHighlight, order: Number(e.target.value) })} />
                  </div>
                  <textarea rows={2} className="form-textarea" placeholder="Description" value={newHighlight.description} onChange={(e) => setNewHighlight({ ...newHighlight, description: e.target.value })} />
                  <ImageField label="Image URL" value={newHighlight.imageUrl} onChange={(val) => setNewHighlight({ ...newHighlight, imageUrl: val })} />
                  <div>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingKey === 'hl-new'}>
                      {savingKey === 'hl-new' ? 'Adding...' : '+ Add Highlight Card'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 6. NEWSLETTER SECTION */}
            {show('newsletter') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>6. Newsletter Section</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Eyebrow, heading, description, input placeholder, subscribe button text, and privacy note.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'newsletter'} onClick={saveNewsletter}>
                    {savingKey === 'newsletter' ? 'Saving...' : 'Save Newsletter Section'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Eyebrow</label>
                      <input type="text" className="form-input" value={newsletterForm.eyebrow} onChange={(e) => setNewsletterForm({ ...newsletterForm, eyebrow: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Heading</label>
                      <input type="text" className="form-input" value={newsletterForm.title} onChange={(e) => setNewsletterForm({ ...newsletterForm, title: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea rows={2} className="form-textarea" value={newsletterForm.description} onChange={(e) => setNewsletterForm({ ...newsletterForm, description: e.target.value })} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Email Input Placeholder</label>
                      <input type="text" className="form-input" value={newsletterForm.placeholder} onChange={(e) => setNewsletterForm({ ...newsletterForm, placeholder: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Subscribe Button Text</label>
                      <input type="text" className="form-input" value={newsletterForm.buttonText} onChange={(e) => setNewsletterForm({ ...newsletterForm, buttonText: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Privacy Note Text</label>
                    <input type="text" className="form-input" value={newsletterForm.privacyText} onChange={(e) => setNewsletterForm({ ...newsletterForm, privacyText: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Subscription Confirmation Message</label>
                    <input type="text" className="form-input" value={newsletterForm.successMessage} onChange={(e) => setNewsletterForm({ ...newsletterForm, successMessage: e.target.value })} />
                  </div>
                </div>
              </div>
            )}

            {/* 7. CORPORATE CTA */}
            {show('corporate') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>7. Private &amp; Corporate Group Training CTA</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Dark banner card above FAQs.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'corporate'} onClick={saveCorporate}>
                    {savingKey === 'corporate' ? 'Saving...' : 'Save Corporate CTA'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Eyebrow</label>
                      <input type="text" className="form-input" value={corporateForm.eyebrow} onChange={(e) => setCorporateForm({ ...corporateForm, eyebrow: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Heading</label>
                      <input type="text" className="form-input" value={corporateForm.title} onChange={(e) => setCorporateForm({ ...corporateForm, title: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea rows={2} className="form-textarea" value={corporateForm.description} onChange={(e) => setCorporateForm({ ...corporateForm, description: e.target.value })} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="form-label">Button Text</label>
                      <input type="text" className="form-input" value={corporateForm.buttonText} onChange={(e) => setCorporateForm({ ...corporateForm, buttonText: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Button Link</label>
                      <input type="text" className="form-input" value={corporateForm.buttonLink} onChange={(e) => setCorporateForm({ ...corporateForm, buttonLink: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 8. FAQS SECTION */}
            {show('faqs') && (
              <div className="booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>8. Frequently Asked Questions (FAQs)</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>Edit section heading, FAQ category tabs &amp; order, and add, edit, or remove FAQ questions &amp; answers.</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'faq_section'} onClick={saveFaqSec}>
                    {savingKey === 'faq_section' ? 'Saving...' : 'Save Header & Categories'}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <label className="form-label">Eyebrow</label>
                    <input type="text" className="form-input" value={faqSecForm.eyebrow} onChange={(e) => setFaqSecForm({ ...faqSecForm, eyebrow: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Heading</label>
                    <input type="text" className="form-input" value={faqSecForm.title} onChange={(e) => setFaqSecForm({ ...faqSecForm, title: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">&quot;All Questions&quot; Tab Label</label>
                    <input type="text" className="form-input" value={faqSecForm.allTabLabel} onChange={(e) => setFaqSecForm({ ...faqSecForm, allTabLabel: e.target.value })} />
                  </div>
                </div>

                {/* FAQ Category Tabs & Ordering */}
                {faqCategoriesList.length > 0 && (
                  <div style={{ marginBottom: '22px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>FAQ Category Tabs &amp; Order ({faqCategoriesList.length})</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '2px 0 0' }}>
                          Rename category tabs and use Up/Down arrows or Order numbers to rearrange how tabs appear on your Home Page.
                        </p>
                      </div>
                      <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'faq_section'} onClick={saveFaqSec}>
                        {savingKey === 'faq_section' ? 'Saving...' : 'Save Category Tabs'}
                      </button>
                    </div>
                    <div style={{ display: 'grid', gap: '10px' }}>
                      {faqCategoriesList.map((cat, idx) => (
                        <div key={cat.key} className="manager-grid-faq-cat" style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc' }}>
                          <div>
                            <label className="form-label" style={{ marginBottom: '4px' }}>
                              Tab Label {cat.label !== cat.key ? <span style={{ fontWeight: 500, color: '#64748b', fontSize: '0.76rem' }}>(CMS category: {cat.key})</span> : null}
                            </label>
                            <input
                              type="text"
                              className="form-input"
                              value={cat.label}
                              onChange={(e) => {
                                const next = [...faqCategoriesList];
                                next[idx] = { ...next[idx], label: e.target.value };
                                setFaqCategoriesList(next);
                              }}
                            />
                          </div>
                          <div>
                            <label className="form-label" style={{ marginBottom: '4px' }}>Order</label>
                            <input
                              type="number"
                              min="1"
                              className="form-input"
                              value={cat.order ?? idx + 1}
                              onChange={(e) => {
                                const next = [...faqCategoriesList];
                                next[idx] = { ...next[idx], order: Number(e.target.value) };
                                setFaqCategoriesList(next);
                              }}
                            />
                          </div>
                          <div style={{ display: 'flex', gap: '6px', alignSelf: 'end' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={idx === 0}
                              onClick={() => moveFaqCategory(idx, -1)}
                              title="Move Up"
                            >
                              ↑ Up
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={idx === faqCategoriesList.length - 1}
                              onClick={() => moveFaqCategory(idx, 1)}
                              title="Move Down"
                            >
                              ↓ Down
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <datalist id="faq-cat-options">
                  {faqCategoriesList.map((cat) => (
                    <option key={cat.key} value={cat.key} />
                  ))}
                </datalist>

                <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                  {faqsList.map((faq, idx) => (
                    <div key={faq.id || idx} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <strong>FAQ #{idx + 1}</strong>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === `faq-${faq.id}`} onClick={() => handleSaveFaqItem(faq)}>
                            {savingKey === `faq-${faq.id}` ? 'Saving...' : 'Save FAQ'}
                          </button>
                          {!String(faq.id).startsWith('faq-') && (
                            <button type="button" className="btn btn-secondary btn-sm" disabled={savingKey === `faq-del-${faq.id}`} onClick={() => handleDeleteFaq(faq)} style={{ color: '#dc2626' }}>
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="manager-grid-faq">
                        <input
                          type="text"
                          className="form-input"
                          value={faq.q || ''}
                          onChange={(e) => {
                            const next = [...faqsList];
                            next[idx] = { ...next[idx], q: e.target.value };
                            setFaqsList(next);
                          }}
                        />
                        <input
                          type="text"
                          list="faq-cat-options"
                          className="form-input"
                          placeholder="Category"
                          value={faq.category || ''}
                          onChange={(e) => {
                            const next = [...faqsList];
                            next[idx] = { ...next[idx], category: e.target.value };
                            setFaqsList(next);
                          }}
                        />
                        <input
                          type="number"
                          className="form-input"
                          value={faq.order ?? idx + 1}
                          onChange={(e) => {
                            const next = [...faqsList];
                            next[idx] = { ...next[idx], order: Number(e.target.value) };
                            setFaqsList(next);
                          }}
                        />
                      </div>
                      <textarea
                        rows={2}
                        className="form-textarea"
                        value={faq.a || ''}
                        onChange={(e) => {
                          const next = [...faqsList];
                          next[idx] = { ...next[idx], a: e.target.value };
                          setFaqsList(next);
                        }}
                      />
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddFaq} style={{ padding: '16px', border: '1px dashed #94a3b8', borderRadius: '10px', display: 'grid', gap: '10px' }}>
                  <strong>+ Add New FAQ</strong>
                  <div className="manager-grid-faq">
                    <input type="text" required className="form-input" placeholder="Question" value={newFaq.q} onChange={(e) => setNewFaq({ ...newFaq, q: e.target.value })} />
                    <input type="text" list="faq-cat-options" className="form-input" placeholder="Category (optional)" value={newFaq.category || ''} onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })} />
                    <input type="number" className="form-input" placeholder="Order" value={newFaq.order} onChange={(e) => setNewFaq({ ...newFaq, order: Number(e.target.value) })} />
                  </div>
                  <textarea rows={2} required className="form-textarea" placeholder="Answer" value={newFaq.a} onChange={(e) => setNewFaq({ ...newFaq, a: e.target.value })} />
                  <div>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingKey === 'faq-new'}>
                      {savingKey === 'faq-new' ? 'Adding...' : '+ Add FAQ'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 9. FOOTER SECTION */}
            {show('footer') && (
              <div className="booking-card">
                <div style={{ marginBottom: '18px' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>9. Footer Section (Site-Wide)</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0' }}>
                    Edit every element in the footer: logo, brand description, locations line, Quick Links, Certifications links, and copyright text.
                  </p>
                </div>

                {/* 9A. Brand & Logo */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', marginBottom: '16px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Brand Logo &amp; Description</strong>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-brand'} onClick={handleSaveFooterBrand}>
                      {savingKey === 'ft-brand' ? 'Saving...' : 'Save Brand & Logo'}
                    </button>
                  </div>
                  <ImageField
                    label="Footer Logo Image"
                    value={footerBrand.imageUrl}
                    onChange={(val) => setFooterBrand({ ...footerBrand, imageUrl: val })}
                  />
                  <div>
                    <label className="form-label">Logo Alt / Brand Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={footerBrand.title}
                      onChange={(e) => setFooterBrand({ ...footerBrand, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Brand Description</label>
                    <textarea
                      rows={2}
                      className="form-textarea"
                      value={footerBrand.description}
                      onChange={(e) => setFooterBrand({ ...footerBrand, description: e.target.value })}
                    />
                  </div>
                </div>

                {/* 9B. Locations Line */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', marginBottom: '16px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Locations Line</strong>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-locations'} onClick={handleSaveFooterLocations}>
                      {savingKey === 'ft-locations' ? 'Saving...' : 'Save Locations Line'}
                    </button>
                  </div>
                  <div className="manager-grid-locations">
                    <div>
                      <label className="form-label">Label</label>
                      <input
                        type="text"
                        className="form-input"
                        value={footerLocations.title}
                        onChange={(e) => setFooterLocations({ ...footerLocations, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label">Locations Text</label>
                      <input
                        type="text"
                        className="form-input"
                        value={footerLocations.description}
                        onChange={(e) => setFooterLocations({ ...footerLocations, description: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* 9B-2. Social Media Links */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', marginBottom: '16px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Social Media Icons (Facebook, Instagram, LinkedIn, Google)</strong>
                  </div>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {footerSocials.map((item, idx) => (
                      <div key={item.id || idx} className="manager-grid-footer-link" style={{ padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', background: '#fff' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Platform (e.g. Facebook)"
                          value={item.title || ''}
                          onChange={(e) => {
                            const updated = [...footerSocials];
                            updated[idx] = { ...updated[idx], title: e.target.value };
                            setFooterSocials(updated);
                          }}
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="https://..."
                          value={item.linkUrl || ''}
                          onChange={(e) => {
                            const updated = [...footerSocials];
                            updated[idx] = { ...updated[idx], linkUrl: e.target.value };
                            setFooterSocials(updated);
                          }}
                        />
                        <input
                          type="number"
                          className="form-input"
                          placeholder="Order"
                          value={item.order ?? idx + 1}
                          onChange={(e) => {
                            const updated = [...footerSocials];
                            updated[idx] = { ...updated[idx], order: Number(e.target.value) };
                            setFooterSocials(updated);
                          }}
                        />
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={savingKey === `ft-link-${item.id || item.title}`}
                            onClick={() => handleSaveFooterLink('social_link', item)}
                          >
                            {savingKey === `ft-link-${item.id || item.title}` ? '...' : 'Save'}
                          </button>
                          {!String(item.id || '').startsWith('soc-') && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={savingKey === `ft-del-${item.id}`}
                              onClick={() => handleDeleteFooterLink(item)}
                              style={{ color: '#dc2626' }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 9C. Quick Links Column */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', marginBottom: '16px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Quick Links Column</strong>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-ql-head'} onClick={() => handleSaveFooterHeading('quick_links')}>
                      {savingKey === 'ft-ql-head' ? 'Saving...' : 'Save Column Heading'}
                    </button>
                  </div>
                  <div>
                    <label className="form-label">Column Heading</label>
                    <input
                      type="text"
                      className="form-input"
                      value={footerQuickLinksHeading}
                      onChange={(e) => setFooterQuickLinksHeading(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {footerQuickLinks.map((ql, idx) => (
                      <div key={ql.id || idx} className="manager-grid-footer-link" style={{ padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', background: '#fff' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Link Title"
                          value={ql.title || ''}
                          onChange={(e) => {
                            const next = [...footerQuickLinks];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFooterQuickLinks(next);
                          }}
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="/path"
                          value={ql.linkUrl || ''}
                          onChange={(e) => {
                            const next = [...footerQuickLinks];
                            next[idx] = { ...next[idx], linkUrl: e.target.value };
                            setFooterQuickLinks(next);
                          }}
                        />
                        <input
                          type="number"
                          className="form-input"
                          placeholder="Order"
                          value={ql.order ?? idx + 1}
                          onChange={(e) => {
                            const next = [...footerQuickLinks];
                            next[idx] = { ...next[idx], order: Number(e.target.value) };
                            setFooterQuickLinks(next);
                          }}
                        />
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={savingKey === `ft-link-${ql.id || ql.title}`}
                            onClick={() => handleSaveFooterLink('quick_link', ql)}
                          >
                            {savingKey === `ft-link-${ql.id || ql.title}` ? '...' : 'Save'}
                          </button>
                          {!String(ql.id || '').startsWith('ql-') && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={savingKey === `ft-del-${ql.id}`}
                              onClick={() => handleDeleteFooterLink(ql)}
                              style={{ color: '#dc2626' }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={(e) => handleAddFooterLink(e, 'quick_link')} className="manager-grid-footer-link" style={{ paddingTop: '8px', borderTop: '1px dashed #cbd5e1' }}>
                    <input type="text" required className="form-input" placeholder="New Link Title" value={newQuickLink.title} onChange={(e) => setNewQuickLink({ ...newQuickLink, title: e.target.value })} />
                    <input type="text" required className="form-input" placeholder="/page-url" value={newQuickLink.linkUrl} onChange={(e) => setNewQuickLink({ ...newQuickLink, linkUrl: e.target.value })} />
                    <input type="number" className="form-input" placeholder="Order" value={newQuickLink.order} onChange={(e) => setNewQuickLink({ ...newQuickLink, order: Number(e.target.value) })} />
                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-add-quick_link'}>
                      {savingKey === 'ft-add-quick_link' ? 'Adding...' : '+ Add Link'}
                    </button>
                  </form>
                </div>

                {/* 9D. Certifications Column */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', marginBottom: '16px', display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Certifications Column</strong>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-cert-head'} onClick={() => handleSaveFooterHeading('certifications')}>
                      {savingKey === 'ft-cert-head' ? 'Saving...' : 'Save Column Heading'}
                    </button>
                  </div>
                  <div>
                    <label className="form-label">Column Heading</label>
                    <input
                      type="text"
                      className="form-input"
                      value={footerCertsHeading}
                      onChange={(e) => setFooterCertsHeading(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {footerCerts.map((cert, idx) => (
                      <div key={cert.id || idx} className="manager-grid-footer-link" style={{ padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', background: '#fff' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Certification Title"
                          value={cert.title || ''}
                          onChange={(e) => {
                            const next = [...footerCerts];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFooterCerts(next);
                          }}
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="/course-detail?course=..."
                          value={cert.linkUrl || ''}
                          onChange={(e) => {
                            const next = [...footerCerts];
                            next[idx] = { ...next[idx], linkUrl: e.target.value };
                            setFooterCerts(next);
                          }}
                        />
                        <input
                          type="number"
                          className="form-input"
                          placeholder="Order"
                          value={cert.order ?? idx + 1}
                          onChange={(e) => {
                            const next = [...footerCerts];
                            next[idx] = { ...next[idx], order: Number(e.target.value) };
                            setFooterCerts(next);
                          }}
                        />
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={savingKey === `ft-link-${cert.id || cert.title}`}
                            onClick={() => handleSaveFooterLink('certification', cert)}
                          >
                            {savingKey === `ft-link-${cert.id || cert.title}` ? '...' : 'Save'}
                          </button>
                          {!String(cert.id || '').startsWith('cert-') && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={savingKey === `ft-del-${cert.id}`}
                              onClick={() => handleDeleteFooterLink(cert)}
                              style={{ color: '#dc2626' }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={(e) => handleAddFooterLink(e, 'certification')} className="manager-grid-footer-link" style={{ paddingTop: '8px', borderTop: '1px dashed #cbd5e1' }}>
                    <input type="text" required className="form-input" placeholder="New Certification Title" value={newCert.title} onChange={(e) => setNewCert({ ...newCert, title: e.target.value })} />
                    <input type="text" required className="form-input" placeholder="/course-detail?course=..." value={newCert.linkUrl} onChange={(e) => setNewCert({ ...newCert, linkUrl: e.target.value })} />
                    <input type="number" className="form-input" placeholder="Order" value={newCert.order} onChange={(e) => setNewCert({ ...newCert, order: Number(e.target.value) })} />
                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-add-certification'}>
                      {savingKey === 'ft-add-certification' ? 'Adding...' : '+ Add Link'}
                    </button>
                  </form>
                </div>

                {/* 9E. Copyright Bar */}
                <div style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: '#f8fafc', display: 'grid', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong>Bottom Copyright Text</strong>
                    <button type="button" className="btn btn-primary btn-sm" disabled={savingKey === 'ft-copyright'} onClick={handleSaveFooterCopyright}>
                      {savingKey === 'ft-copyright' ? 'Saving...' : 'Save Copyright'}
                    </button>
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    value={footerCopyright}
                    onChange={(e) => setFooterCopyright(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
