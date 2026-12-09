import React, { useState, useEffect, useMemo } from 'react';
import wixClient from '../wixClient';

function formatDisplayDate(dateKey) {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function isActiveSeatBooking(b, now = Date.now()) {
  if (!b) return false;
  const st = (b.status || '').toLowerCase().trim();
  const pst = (b.paymentStatus || '').toLowerCase().trim();
  if (st === 'cancelled') return false;
  const isConfirmed = st === 'confirmed' || pst === 'paid' || pst === 'completed';
  if (!isConfirmed) {
    const createdMs = Date.parse(b.createdAt || b._createdDate?.$date || b._createdDate || '');
    if (!createdMs || (now - createdMs) > 20 * 60 * 1000) return false;
  }
  return true;
}

function matchesBookingDate(b, displayDate, dateKey) {
  const bDate = (b?.sessionDate || '').trim().toLowerCase();
  if (!bDate) return false;
  const d1 = (displayDate || '').trim().toLowerCase();
  const d2 = (dateKey || '').trim().toLowerCase();
  return (d1 && bDate === d1) || (d2 && bDate === d2);
}

function countBookedForSession(bookingsList, course, displayDate, dateKey) {
  const now = Date.now();
  return bookingsList.filter(b => {
    if (!isActiveSeatBooking(b, now)) return false;
    if (!matchesBookingDate(b, displayDate, dateKey)) return false;
    return (
      String(b.courseId || '').toLowerCase() === String(course?._id || course?.id || '').toLowerCase() ||
      (b.courseTitle || '').trim().toLowerCase() === (course?.title || '').trim().toLowerCase()
    );
  }).length;
}

function countBookedForDay(bookingsList, displayDate, dateKey) {
  const now = Date.now();
  return bookingsList.filter(b => isActiveSeatBooking(b, now) && matchesBookingDate(b, displayDate, dateKey)).length;
}

function downloadExcelCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map(row => row.map(escapeCell).join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ScheduleManagerPage() {
  const [session, setSession] = useState(() => wixClient.getMemberSession());
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginInfo, setLoginInfo] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const [activeTab, setActiveTab] = useState('schedules'); // 'schedules' | 'emails'
  const [courses, setCourses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [scheduledDates, setScheduledDates] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [courseSchedules, setCourseSchedules] = useState([]);

  // Add schedule form
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [dateKey, setDateKey] = useState('');
  const [sessionTime, setSessionTime] = useState('9:00 AM – 5:00 PM (Full Day)');
  const [maxParticipants, setMaxParticipants] = useState('18');
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleMsg, setScheduleMsg] = useState(null);

  // Email template editor state
  const [emailDrafts, setEmailDrafts] = useState({});
  const [savingLocId, setSavingLocId] = useState(null);
  const [emailMsg, setEmailMsg] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cList, lList, sDates, bList] = await Promise.all([
        wixClient.getCourses(),
        wixClient.getLocations(),
        wixClient.getScheduledDates(),
        wixClient.getBookings()
      ]);
      const validCourses = (cList && cList.length) ? cList : wixClient.getDefaultCourses();
      const validLocs = (lList && lList.length) ? lList : wixClient.getDefaultLocations();
      setCourses(validCourses);
      setLocations(validLocs);
      setScheduledDates(sDates || []);
      setBookings(bList || []);

      if (!selectedCourseId && validCourses[0]) {
        setSelectedCourseId(validCourses[0]._id || validCourses[0].id);
      }

      const drafts = {};
      validLocs.forEach(loc => {
        drafts[loc.id] = {
          address: loc.address || '',
          emailSubject: loc.emailSubject || '',
          emailBody: loc.emailBody || ''
        };
      });
      setEmailDrafts(drafts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session]);

  const selectedCourse = useMemo(
    () => courses.find(c => (c._id || c.id) === selectedCourseId) || courses[0] || null,
    [courses, selectedCourseId]
  );

  useEffect(() => {
    if (!session || !selectedCourse) return;
    let active = true;
    wixClient.getCourseSchedules(selectedCourse).then(items => {
      if (active) setCourseSchedules(items || []);
    });
    return () => { active = false; };
  }, [session, selectedCourse]);

  const citiesMap = useMemo(() => {
    const grouped = {};
    locations.forEach(loc => {
      const c = (loc.city || '').trim();
      const v = (loc.venue || '').replace(/\s+/g, ' ').trim();
      if (!c || !v) return;
      if (!grouped[c]) grouped[c] = [];
      if (!grouped[c].includes(v)) grouped[c].push(v);
    });
    return grouped;
  }, [locations]);

  useEffect(() => {
    const cityKeys = Object.keys(citiesMap);
    if (!cityKeys.length) return;
    if (!citiesMap[city]) {
      setCity(cityKeys[0]);
      setVenue(citiesMap[cityKeys[0]][0] || '');
    } else if (!citiesMap[city].includes(venue)) {
      setVenue(citiesMap[city][0] || '');
    }
  }, [citiesMap, city, venue]);

  const dayScheduleInfo = useMemo(() => {
    if (!dateKey) {
      return { sameDateItems: [], duplicateCourse: null, venueConflict: null, sharedCap: Number(maxParticipants) || 18, hasConflict: false };
    }
    const norm = (v) => (v || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const sameDateItems = scheduledDates.filter(d => (d.dateKey || '').trim() === dateKey.trim());
    const colId = selectedCourse ? wixClient.getCourseCollectionId(selectedCourse) : null;
    const selectedId = String(selectedCourse?._id || selectedCourse?.id || '').toLowerCase();

    const duplicateCourse = sameDateItems.find(d =>
      (colId && d.courseCollectionId === colId) ||
      (selectedId && String(d.courseId || '').toLowerCase() === selectedId)
    ) || null;

    const venueConflict = sameDateItems.find(d =>
      norm(d.venue) !== norm(venue) || norm(d.city) !== norm(city)
    ) || null;

    const sharedCap = sameDateItems.length > 0
      ? (Number(sameDateItems[0].maxParticipants) || 18)
      : (Number(maxParticipants) || 18);

    return {
      sameDateItems,
      duplicateCourse,
      venueConflict,
      sharedCap,
      hasConflict: Boolean(duplicateCourse || venueConflict)
    };
  }, [dateKey, scheduledDates, selectedCourse, city, venue, maxParticipants]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginInfo('');
    setLoggingIn(true);
    try {
      const res = await wixClient.loginMember(loginEmail, loginPassword);
      setSession(res);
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
      setLoginInfo(`Password reset link sent to ${loginEmail.trim()}. Please check your inbox (and spam folder).`);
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

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!selectedCourse || !city || !venue || !dateKey || savingSchedule || dayScheduleInfo.hasConflict) return;
    setScheduleMsg(null);
    setSavingSchedule(true);
    try {
      const displayDate = formatDisplayDate(dateKey);
      const res = await wixClient.addCourseSchedule({
        course: selectedCourse,
        dateKey,
        displayDate,
        sessionTime: sessionTime.trim() || '9:00 AM – 5:00 PM (Full Day)',
        city,
        venue,
        maxParticipants: dayScheduleInfo.sharedCap
      });
      setScheduleMsg({
        type: 'success',
        text: `Scheduled "${selectedCourse.title}" on ${displayDate} at ${venue} (${city}). Combined daily capacity across all courses on this date: ${res.dailyCapacity} participants.`
      });
      setDateKey('');
      const [updatedCourseScheds, updatedAllLocks] = await Promise.all([
        wixClient.getCourseSchedules(selectedCourse),
        wixClient.getScheduledDates()
      ]);
      setCourseSchedules(updatedCourseScheds || []);
      setScheduledDates(updatedAllLocks || []);
    } catch (err) {
      setScheduleMsg({ type: 'error', text: err?.message || 'Could not save schedule.' });
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleDeleteSchedule = async (item, fromAllTable = false) => {
    const courseLabel = item.courseTitle || selectedCourse?.title || 'this course';
    if (!window.confirm(`Remove "${courseLabel}" on "${item.displayDate || item.dateKey}" at ${item.venue}?`)) return;
    if (deletingId) return;
    setScheduleMsg(null);
    setDeletingId(item.id);
    try {
      const targetCol = fromAllTable
        ? (item.courseCollectionId || wixClient.getCourseCollectionId(item.courseId))
        : (item.collectionId || wixClient.getCourseCollectionId(selectedCourse));
      await wixClient.deleteCourseSchedule({
        collectionId: targetCol,
        courseItemId: fromAllTable ? null : item.id,
        lockId: fromAllTable ? item.id : null,
        courseId: fromAllTable ? item.courseId : (selectedCourse?._id || selectedCourse?.id),
        dateKey: item.dateKey
      });
      const [updatedCourseScheds, updatedAllLocks] = await Promise.all([
        selectedCourse ? wixClient.getCourseSchedules(selectedCourse) : Promise.resolve([]),
        wixClient.getScheduledDates()
      ]);
      setCourseSchedules(updatedCourseScheds || []);
      setScheduledDates(updatedAllLocks || []);
      setScheduleMsg({ type: 'success', text: `Removed "${courseLabel}" from ${item.displayDate || item.dateKey}. Other courses on this date remain active.` });
    } catch (err) {
      setScheduleMsg({ type: 'error', text: err?.message || 'Delete failed.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveLocationEmail = async (locId) => {
    const draft = emailDrafts[locId];
    if (!draft) return;
    setSavingLocId(locId);
    setEmailMsg(null);
    try {
      await wixClient.updateLocationEmail(locId, draft);
      setEmailMsg({ type: 'success', text: 'Location email template and address saved to Wix CMS!' });
      const refreshed = await wixClient.getLocations();
      if (refreshed?.length) setLocations(refreshed);
    } catch (err) {
      setEmailMsg({ type: 'error', text: err?.message || 'Failed to save email template.' });
    } finally {
      setSavingLocId(null);
    }
  };

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', background: '#0b1329', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ background: '#fff', borderRadius: '16px', padding: '36px', maxWidth: '420px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
          <div style={{ marginBottom: '18px' }}>
            <a href="/" style={{ display: 'inline-block', marginBottom: '12px', textDecoration: 'none' }} title="Go to Kanova Life Home">
              <img src="/images/logo.png" alt="Kanova Life" style={{ height: '40px', width: 'auto', display: 'block' }} />
            </a>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Course Schedule Manager
            </h1>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '24px', lineHeight: 1.5 }}>
            Protected admin area. Sign in with your authorized Wix account to manage course dates, venues, capacities, and location emails.
          </p>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Admin Email *</label>
              <input
                type="email"
                required
                className="form-input"
                placeholder="admin@example.com"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Password *</label>
              <input
                type="password"
                required
                className="form-input"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
              />
            </div>
            {loginError && (
              <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '16px' }}>
                {loginError}
              </div>
            )}
            {loginInfo && (
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#166534', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '16px' }}>
                {loginInfo}
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-block" disabled={loggingIn || sendingReset} style={{ padding: '12px', fontWeight: 700 }}>
              {loggingIn ? 'Verifying with Wix...' : 'Sign In Securely'}
            </button>
            <div style={{ marginTop: '12px', textAlign: 'center' }}>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={sendingReset || loggingIn}
                style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.86rem', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', padding: '4px 8px' }}
              >
                {sendingReset ? 'Sending reset link...' : 'Forgot / Set Password?'}
              </button>
            </div>
          </form>
          <div style={{ marginTop: '18px', textAlign: 'center' }}>
            <a href="/" style={{ fontSize: '0.85rem', color: '#64748b', textDecoration: 'none', fontWeight: 600 }}>← Back to Website</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: '#0b1329', color: '#fff', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} title="Go to Kanova Life Home">
            <img src="/images/logo-light.png" alt="Kanova Life" style={{ height: '36px', width: 'auto', display: 'block' }} />
          </a>
          <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>Schedule Manager</span>
          <span style={{ background: '#16a34a', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
            Protected ({session.email})
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a href="/" style={{ color: '#94a3b8', fontSize: '0.9rem', textDecoration: 'none', fontWeight: 600 }}>← View Live Website</a>
          <button type="button" onClick={handleLogout} style={{ background: '#334155', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="container" style={{ padding: '28px 20px', flex: 1, maxWidth: '1120px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'schedules' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('schedules')}
          >
            📅 Course Dates, Cities &amp; Capacity
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'emails' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('emails')}
          >
            ✉️ Location Confirmation Emails ({locations.length})
          </button>
        </div>

        {loading ? (
          <div className="booking-card"><p>Loading Wix CMS collections...</p></div>
        ) : activeTab === 'schedules' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
            <div className="booking-card">
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>Add Training Date to Course Collection</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Rule enforced: Multiple courses can share the <strong>same date and same venue</strong>, with a <strong>combined daily capacity</strong> (default <strong>18 participants total</strong> across all courses on that day).
              </p>

              <form onSubmit={handleAddSchedule}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label className="form-label">1. Select Course *</label>
                    <select
                      className="form-select"
                      value={selectedCourseId}
                      onChange={e => { setSelectedCourseId(e.target.value); setScheduleMsg(null); }}
                    >
                      {courses.map(c => (
                        <option key={c._id || c.id} value={c._id || c.id}>
                          {c.title || c.name}
                        </option>
                      ))}
                    </select>
                    {selectedCourse && (
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '4px' }}>
                        CMS Collection: <code>{wixClient.getCourseCollectionId(selectedCourse)}</code>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="form-label">2. Select City *</label>
                    <select
                      className="form-select"
                      value={city}
                      onChange={e => {
                        const newCity = e.target.value;
                        setCity(newCity);
                        setVenue((citiesMap[newCity] && citiesMap[newCity][0]) || '');
                      }}
                    >
                      {Object.keys(citiesMap).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label">3. Select Venue in {city || 'City'} *</label>
                    <select className="form-select" value={venue} onChange={e => setVenue(e.target.value)}>
                      {(citiesMap[city] || []).map(v => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label">4. Training Date *</label>
                    <input
                      type="date"
                      required
                      className="form-input"
                      value={dateKey}
                      onChange={e => { setDateKey(e.target.value); setScheduleMsg(null); }}
                    />
                  </div>

                  <div>
                    <label className="form-label">5. Session Time *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={sessionTime}
                      onChange={e => setSessionTime(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label">6. Combined Daily Capacity (All Courses) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      className="form-input"
                      readOnly={dayScheduleInfo.sameDateItems.length > 0}
                      value={dayScheduleInfo.sameDateItems.length > 0 ? String(dayScheduleInfo.sharedCap) : maxParticipants}
                      onChange={e => setMaxParticipants(e.target.value)}
                    />
                    {dayScheduleInfo.sameDateItems.length > 0 && (
                      <div style={{ fontSize: '0.75rem', color: '#0369a1', marginTop: '4px', fontWeight: 600 }}>
                        Shared daily cap for {dateKey}: {dayScheduleInfo.sharedCap} seats total across all courses
                      </div>
                    )}
                  </div>
                </div>

                {dayScheduleInfo.duplicateCourse && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '12px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>
                    Already Scheduled: <strong>{selectedCourse?.title}</strong> is already scheduled on <strong>{dayScheduleInfo.duplicateCourse.displayDate || dateKey}</strong> at <strong>{dayScheduleInfo.duplicateCourse.venue} ({dayScheduleInfo.duplicateCourse.city})</strong>.
                  </div>
                )}

                {!dayScheduleInfo.duplicateCourse && dayScheduleInfo.venueConflict && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '12px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <span>
                      Venue Conflict: <strong>{dayScheduleInfo.venueConflict.courseTitle}</strong> is already scheduled on <strong>{dayScheduleInfo.venueConflict.displayDate || dateKey}</strong> at <strong>{dayScheduleInfo.venueConflict.venue} ({dayScheduleInfo.venueConflict.city})</strong>. To conduct multiple courses on the same day, select the same venue.
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setCity(dayScheduleInfo.venueConflict.city);
                        setVenue(dayScheduleInfo.venueConflict.venue);
                      }}
                    >
                      Use {dayScheduleInfo.venueConflict.venue}
                    </button>
                  </div>
                )}

                {!dayScheduleInfo.hasConflict && dayScheduleInfo.sameDateItems.length > 0 && (
                  <div style={{ background: '#eff6ff', border: '1px solid #93c5fd', color: '#1e40af', padding: '12px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>
                    Shared Day & Venue ({venue}, {city}): Already scheduled on this date — {dayScheduleInfo.sameDateItems.map(d => d.courseTitle).join(' · ')}. Adding <strong>{selectedCourse?.title}</strong> will share the combined daily limit of <strong>{dayScheduleInfo.sharedCap} participants</strong> across all courses on this day.
                  </div>
                )}

                {scheduleMsg && (
                  <div style={{ background: scheduleMsg.type === 'success' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${scheduleMsg.type === 'success' ? '#86efac' : '#fca5a5'}`, color: scheduleMsg.type === 'success' ? '#166534' : '#b91c1c', padding: '12px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>
                    {scheduleMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingSchedule || dayScheduleInfo.hasConflict || !dateKey}
                >
                  {savingSchedule ? 'Saving to Wix CMS...' : '+ Add Schedule Date'}
                </button>
              </form>
            </div>

            <div className="booking-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  Scheduled Dates for: {selectedCourse?.title}
                </h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={courseSchedules.length === 0}
                  onClick={() => {
                    const slug = (selectedCourse?.slug || selectedCourse?.title || 'course')
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');
                    const rows = courseSchedules.map(item => {
                      const dayLocks = scheduledDates.filter(d => (d.dateKey || '').trim() === (item.dateKey || '').trim());
                      const cap = dayLocks.length > 0 ? (Number(dayLocks[0].maxParticipants) || 18) : (Number(item.maxParticipants) || 18);
                      const courseBooked = countBookedForSession(bookings, selectedCourse, item.displayDate, item.dateKey);
                      const dayBooked = countBookedForDay(bookings, item.displayDate, item.dateKey);
                      return [
                        selectedCourse?.title || '',
                        item.displayDate || item.dateKey,
                        item.sessionTime || '',
                        item.city || '',
                        item.venue || '',
                        cap,
                        courseBooked,
                        dayBooked,
                        Math.max(0, cap - dayBooked)
                      ];
                    });
                    downloadExcelCsv(
                      `scheduled-dates-${slug}.csv`,
                      ['Course', 'Date', 'Time', 'City', 'Venue', 'Combined Daily Cap', 'This Course Booked', 'Day Total Booked', 'Daily Seats Left'],
                      rows
                    );
                  }}
                >
                  📥 Download Excel
                </button>
              </div>
              {courseSchedules.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No dates scheduled in <code>{wixClient.getCourseCollectionId(selectedCourse)}</code> yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>City</th>
                        <th>Venue</th>
                        <th>This Course</th>
                        <th>Day Combined</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courseSchedules.map(item => {
                        const dayLocks = scheduledDates.filter(d => (d.dateKey || '').trim() === (item.dateKey || '').trim());
                        const dailyCap = dayLocks.length > 0 ? (Number(dayLocks[0].maxParticipants) || 18) : (Number(item.maxParticipants) || 18);
                        const bookedCount = countBookedForSession(bookings, selectedCourse, item.displayDate, item.dateKey);
                        const dayTotalBooked = countBookedForDay(bookings, item.displayDate, item.dateKey);
                        const sharedCount = dayLocks.length;
                        return (
                          <tr key={item.id}>
                            <td style={{ fontWeight: 700 }}>
                              {item.displayDate || item.dateKey}
                              {sharedCount > 1 && (
                                <span style={{ display: 'inline-block', marginLeft: '6px', background: '#dbeafe', color: '#1e40af', fontSize: '0.72rem', fontWeight: 700, padding: '2px 7px', borderRadius: '999px' }}>
                                  {sharedCount} courses shared
                                </span>
                              )}
                            </td>
                            <td>{item.sessionTime}</td>
                            <td>{item.city}</td>
                            <td>{item.venue}</td>
                            <td><strong>{bookedCount}</strong></td>
                            <td><strong>{dayTotalBooked} / {dailyCap}</strong></td>
                            <td>
                              <button
                                type="button"
                                disabled={deletingId === item.id}
                                onClick={() => handleDeleteSchedule(item, false)}
                                style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 700, fontSize: '0.8rem', cursor: deletingId === item.id ? 'not-allowed' : 'pointer', opacity: deletingId === item.id ? 0.6 : 1 }}
                              >
                                {deletingId === item.id ? 'Removing...' : 'Remove'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="booking-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  All Scheduled Sessions Across All Courses ({scheduledDates.length})
                </h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={scheduledDates.length === 0}
                  onClick={() => {
                    const rows = scheduledDates.map(d => {
                      const courseObj = { _id: d.courseId, id: d.courseId, title: d.courseTitle };
                      const courseBooked = countBookedForSession(bookings, courseObj, d.displayDate, d.dateKey);
                      const dayBooked = countBookedForDay(bookings, d.displayDate, d.dateKey);
                      const dailyCap = Number(d.maxParticipants) || 18;
                      return [
                        d.displayDate || d.dateKey || '',
                        d.dateKey || '',
                        d.sessionTime || '',
                        d.courseTitle || '',
                        d.city || '',
                        d.venue || '',
                        courseBooked,
                        dayBooked,
                        dailyCap,
                        Math.max(0, dailyCap - dayBooked)
                      ];
                    });
                    downloadExcelCsv(
                      'all-scheduled-sessions.csv',
                      ['Date', 'Date Key', 'Time', 'Course', 'City', 'Venue', 'Course Booked', 'Day Total Booked', 'Combined Daily Cap', 'Daily Seats Left'],
                      rows
                    );
                  }}
                >
                  📥 Download Excel
                </button>
              </div>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Course</th>
                      <th>City</th>
                      <th>Venue</th>
                      <th>Course Booked</th>
                      <th>Day Total / Cap</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduledDates.map(d => {
                      const courseObj = { _id: d.courseId, id: d.courseId, title: d.courseTitle };
                      const courseBooked = countBookedForSession(bookings, courseObj, d.displayDate, d.dateKey);
                      const dayBooked = countBookedForDay(bookings, d.displayDate, d.dateKey);
                      const dailyCap = Number(d.maxParticipants) || 18;
                      return (
                        <tr key={d.id}>
                          <td style={{ fontWeight: 700 }}>{d.displayDate || d.dateKey}</td>
                          <td>{d.courseTitle}</td>
                          <td>{d.city}</td>
                          <td>{d.venue}</td>
                          <td><strong>{courseBooked}</strong></td>
                          <td><strong>{dayBooked} / {dailyCap}</strong></td>
                          <td>
                            <button
                              type="button"
                              disabled={deletingId === d.id}
                              onClick={() => handleDeleteSchedule(d, true)}
                              style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 700, fontSize: '0.8rem', cursor: deletingId === d.id ? 'not-allowed' : 'pointer', opacity: deletingId === d.id ? 0.6 : 1 }}
                            >
                              {deletingId === d.id ? 'Removing...' : 'Remove'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="booking-card">
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>Editable Confirmation Emails per Location</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '10px' }}>
                When a student completes payment, their confirmation email automatically includes the tailored message and full street address of their chosen training location.
              </p>
              <div style={{ fontSize: '0.82rem', color: '#475569', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                Available placeholders: <code>{'{{studentName}}'}</code>, <code>{'{{courseTitle}}'}</code>, <code>{'{{sessionDate}}'}</code>, <code>{'{{sessionTime}}'}</code>, <code>{'{{venue}}'}</code>, <code>{'{{city}}'}</code>, <code>{'{{address}}'}</code>
              </div>
              {emailMsg && (
                <div style={{ marginTop: '14px', background: emailMsg.type === 'success' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${emailMsg.type === 'success' ? '#86efac' : '#fca5a5'}`, color: emailMsg.type === 'success' ? '#166534' : '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600 }}>
                  {emailMsg.text}
                </div>
              )}
            </div>

            {locations.map(loc => {
              const draft = emailDrafts[loc.id] || { address: loc.address || '', emailSubject: loc.emailSubject || '', emailBody: loc.emailBody || '' };
              return (
                <div key={loc.id} className="booking-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{(loc.venue || '').replace(/\s+/g, ' ').trim()}</h3>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{loc.city}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={savingLocId === loc.id}
                      onClick={() => handleSaveLocationEmail(loc.id)}
                    >
                      {savingLocId === loc.id ? 'Saving...' : 'Save Email Template'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '12px' }}>
                    <div>
                      <label className="form-label">Location Full Address</label>
                      <input
                        type="text"
                        className="form-input"
                        value={draft.address}
                        onChange={e => setEmailDrafts(prev => ({ ...prev, [loc.id]: { ...draft, address: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className="form-label">Email Subject (Reference / Booking CMS — Automation email uses fixed subject)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={draft.emailSubject}
                        onChange={e => setEmailDrafts(prev => ({ ...prev, [loc.id]: { ...draft, emailSubject: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className="form-label">Email Body</label>
                      <textarea
                        rows={7}
                        className="form-textarea"
                        value={draft.emailBody}
                        onChange={e => setEmailDrafts(prev => ({ ...prev, [loc.id]: { ...draft, emailBody: e.target.value } }))}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
