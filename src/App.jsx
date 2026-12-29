import React, { useState, useEffect, Suspense, lazy } from 'react';
import './styles.css';

const HomePage = lazy(() => import('./pages/HomePage'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const LocationsPage = lazy(() => import('./pages/LocationsPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));
const ScheduleManagerPage = lazy(() => import('./pages/ScheduleManagerPage'));
const HomeManagerPage = lazy(() => import('./pages/HomeManagerPage'));

function parseRoute() {
  const pathname = window.location.pathname.replace(/^\/|\/$/g, '').replace(/\.html$/i, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\.html$/i, '').toLowerCase();
  const r = (pathname && pathname !== 'index') ? pathname : (hash || '');

  if (!r || r === 'home' || r === 'index') return 'home';
  if (r.startsWith('courses')) return 'courses';
  if (r.startsWith('course-detail')) return 'course-detail';
  if (r.startsWith('book')) return 'book';
  if (r.startsWith('locations')) return 'locations';
  if (r.startsWith('blog-detail') || r.startsWith('blog/')) return 'blog-detail';
  if (r.startsWith('blog')) return 'blog';
  if (r.startsWith('about')) return 'about';
  if (r.startsWith('contact')) return 'contact';
  if (r.startsWith('feedback')) return 'feedback';
  if (r.startsWith('policy')) return 'policy';
  if (r.startsWith('schedule-manager')) return 'schedule-manager';
  if (r.startsWith('home-manager')) return 'home-manager';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [routeKey, setRouteKey] = useState(() => `${window.location.pathname}${window.location.search}`);

  const syncRoute = () => {
    setRoute(parseRoute());
    setRouteKey(`${window.location.pathname}${window.location.search}`);
  };

  useEffect(() => {
    // Normalize any legacy #/ or .html URL to a clean / path
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      const rawHash = window.location.hash.substring(1); // e.g. /book?courseId=...
      const [hPath, hQuery] = rawHash.split('?');
      let cleanPath = (hPath || '/').replace(/\.html$/i, '').replace(/\/index$/i, '').replace(/\/+$/, '') || '/';
      if (cleanPath.toLowerCase() === '/home') cleanPath = '/';
      const mergedQuery = hQuery ? `?${hQuery}` : (window.location.search || '');
      window.history.replaceState({}, '', `${cleanPath}${mergedQuery}`);
      syncRoute();
    } else if (/\.html$/i.test(window.location.pathname) || /\/index$/i.test(window.location.pathname) || window.location.pathname.toLowerCase() === '/home' || (window.location.pathname.length > 1 && window.location.pathname.endsWith('/'))) {
      let cleanPath = window.location.pathname.replace(/\.html$/i, '').replace(/\/index$/i, '').replace(/\/+$/, '') || '/';
      if (cleanPath.toLowerCase() === '/home') cleanPath = '/';
      window.history.replaceState({}, '', `${cleanPath}${window.location.search || ''}${window.location.hash || ''}`);
    }

    const handlePop = () => {
      if (window.location.hash && window.location.hash.startsWith('#/')) {
        const rawHash = window.location.hash.substring(1);
        const [hPath, hQuery] = rawHash.split('?');
        let cleanPath = (hPath || '/').replace(/\.html$/i, '').replace(/\/index$/i, '').replace(/\/+$/, '') || '/';
        if (cleanPath.toLowerCase() === '/home') cleanPath = '/';
        const mergedQuery = hQuery ? `?${hQuery}` : (window.location.search || '');
        window.history.replaceState({}, '', `${cleanPath}${mergedQuery}`);
      }
      syncRoute();
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePop);
    window.addEventListener('hashchange', handlePop);

    const handleClick = (e) => {
      const a = e.target.closest('a');
      if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return;
      try {
        const rawHref = a.getAttribute('href') || '';
        const url = new URL(a.href, window.location.origin);
        if (url.origin === window.location.origin) {
          // Allow normal in-page anchor links like #section (not #/)
          if (rawHref.startsWith('#') && !rawHref.startsWith('#/')) return;
          e.preventDefault();
          let targetPath = '/';
          let targetSearch = '';
          if (rawHref.startsWith('#/') || rawHref.startsWith('/#/')) {
            const stripped = rawHref.startsWith('/#/') ? rawHref.substring(2) : rawHref.substring(1);
            const [p, q] = stripped.split('?');
            const cleanHashPath = (p || '').replace(/^\/|\/$/g, '').replace(/\.html$/i, '');
            targetPath = (cleanHashPath && cleanHashPath !== 'home' && cleanHashPath !== 'index') ? `/${cleanHashPath}` : '/';
            targetSearch = q ? `?${q}` : '';
          } else {
            const cleanPath = url.pathname.replace(/^\/|\/$/g, '').replace(/\.html$/i, '');
            targetPath = (cleanPath && cleanPath !== 'home' && cleanPath !== 'index') ? `/${cleanPath}` : '/';
            targetSearch = url.search || '';
          }
          const nextUrl = `${targetPath}${targetSearch}`;
          if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
            window.history.pushState({}, '', nextUrl);
          }
          syncRoute();
          window.scrollTo(0, 0);
        }
      } catch (err) {}
    };

    document.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('popstate', handlePop);
      window.removeEventListener('hashchange', handlePop);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  const renderRoute = () => {
    switch (route) {
      case 'courses':
        return <CoursesPage />;
      case 'course-detail':
        return <CourseDetailPage key={routeKey} />;
      case 'book':
        return <BookingPage key={routeKey} />;
      case 'locations':
        return <LocationsPage />;
      case 'blog':
        return <BlogPage />;
      case 'blog-detail':
        return <BlogDetailPage key={routeKey} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'feedback':
        return <FeedbackPage />;
      case 'policy':
        return <PolicyPage />;
      case 'schedule-manager':
        return <ScheduleManagerPage />;
      case 'home-manager':
        return <HomeManagerPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
      {renderRoute()}
    </Suspense>
  );
}
