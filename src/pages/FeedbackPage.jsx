import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import wixClient from '../wixClient';

export default function FeedbackPage() {
  const [content, setContent] = useState(() => wixClient.getDefaultPageContent('feedback'));
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [courseTaken, setCourseTaken] = useState('');
  const [rating, setRating] = useState(5);
  const [experience, setExperience] = useState('Excellent');
  const [wouldRecommend, setWouldRecommend] = useState('Yes');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      wixClient.getPageContent('feedback'),
      wixClient.getCourses()
    ]).then(([pc, courseList]) => {
      if (!isMounted) return;
      if (pc && Object.keys(pc).length > 0) {
        setContent(prev => ({ ...prev, ...pc }));
      }
      if (Array.isArray(courseList) && courseList.length > 0) {
        setCourses(courseList);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  const hero = content.hero || {};
  const formContent = content.form || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await wixClient.submitFeedbackForm({
        name,
        email,
        courseTaken,
        rating,
        experience,
        wouldRecommend,
        comments
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setCourseTaken('');
      setRating(5);
      setExperience('Excellent');
      setWouldRecommend('Yes');
      setComments('');
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to submit feedback right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activePage="feedback" />

      <div style={{ flex: 1 }}>
        <section className="detail-hero" style={{ paddingBottom: '40px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            <p className="section-eyebrow" style={{ marginBottom: '10px' }}>
              {hero.eyebrow || 'YOUR VOICE MATTERS'}
            </p>
            <h1 className="detail-title" style={{ fontWeight: 800, color: 'var(--secondary)', marginBottom: '12px' }}>
              {hero.title || 'Share Your Training Feedback'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.65, margin: 0 }}>
              {hero.subtitle}
            </p>
          </div>
        </section>

        <section className="section" style={{ background: '#f8fafc', paddingTop: '44px', paddingBottom: '64px' }}>
          <div className="container" style={{ maxWidth: '1280px' }}>
            <div className="booking-card" style={{ padding: '28px', borderTop: '4px solid var(--primary)' }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '20px 8px' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🙏</div>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#166534', marginBottom: '10px' }}>
                    Thank You for Your Feedback!
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: 1.7, maxWidth: '580px', margin: '0 auto 24px' }}>
                    {formContent.description || 'Thank you for your feedback! Your response has been received by our team at feedback@kanovalife.ca.'}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a href="/" className="btn btn-primary">Return Home</a>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSubmitted(false)}
                    >
                      Submit Another Response
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '6px' }}>
                    {formContent.title || 'Course & Service Feedback Form'}
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', marginBottom: '22px', lineHeight: 1.6 }}>
                    {formContent.subtitle}
                  </p>

                  <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                      <label className="form-label">Overall Rating *</label>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            style={{
                              padding: '10px 16px',
                              borderRadius: '10px',
                              border: rating === star ? '2px solid var(--primary)' : '1px solid var(--border)',
                              background: rating === star ? '#fef2f2' : '#fff',
                              color: rating === star ? 'var(--primary)' : 'var(--secondary)',
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontSize: '0.95rem'
                            }}
                          >
                            {'★'.repeat(star)} ({star}/5)
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label className="form-label" htmlFor="fb-name">Your Name</label>
                        <input
                          id="fb-name"
                          type="text"
                          className="form-input"
                          placeholder="Optional"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="form-label" htmlFor="fb-email">Email Address</label>
                        <input
                          id="fb-email"
                          type="email"
                          className="form-input"
                          placeholder="Optional (if you'd like a follow-up)"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label className="form-label" htmlFor="fb-course">Course / Service</label>
                        <select
                          id="fb-course"
                          className="form-select"
                          value={courseTaken}
                          onChange={(e) => setCourseTaken(e.target.value)}
                        >
                          <option value="">General Experience / Not Specified</option>
                          {courses.map(c => (
                            <option key={c.id} value={c.title || c.name}>
                              {c.title || c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="form-label" htmlFor="fb-exp">Overall Experience *</label>
                        <select
                          id="fb-exp"
                          className="form-select"
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                        >
                          <option value="Excellent">Excellent</option>
                          <option value="Good">Good</option>
                          <option value="Satisfactory">Satisfactory</option>
                          <option value="Needs Improvement">Needs Improvement</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label className="form-label" htmlFor="fb-rec">Would you recommend Kanova Life to others? *</label>
                      <select
                        id="fb-rec"
                        className="form-select"
                        value={wouldRecommend}
                        onChange={(e) => setWouldRecommend(e.target.value)}
                      >
                        <option value="Yes">Yes, definitely</option>
                        <option value="Maybe">Maybe</option>
                        <option value="No">No</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label className="form-label" htmlFor="fb-comments">Your Feedback &amp; Suggestions *</label>
                      <textarea
                        id="fb-comments"
                        rows={5}
                        required
                        className="form-textarea"
                        placeholder="Tell us about your instructor, course materials, booking experience, or anything we can improve..."
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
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
                      {submitting ? 'Submitting...' : (formContent.buttonText || 'Submit Feedback →')}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
