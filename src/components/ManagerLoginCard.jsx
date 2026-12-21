import React from 'react';

export default function ManagerLoginCard({
  title,
  description,
  switchHref,
  switchLabel,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginError,
  loginInfo,
  loggingIn,
  sendingReset,
  onSubmit,
  onForgotPassword
}) {
  return (
    <div style={{ minHeight: '100vh', background: '#0b1329', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '36px', maxWidth: '420px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
        <div style={{ marginBottom: '18px' }}>
          <a href="/" style={{ display: 'inline-block', marginBottom: '12px', textDecoration: 'none' }} title="Go to Kanova Life Home">
            <img src="/images/logo.png" alt="Kanova Life" style={{ height: '40px', width: 'auto', display: 'block' }} />
          </a>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>{title}</h1>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '24px', lineHeight: 1.5 }}>
          {description}
        </p>
        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Admin Email *</label>
            <input
              type="email"
              required
              className="form-input"
              placeholder="admin@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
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
              onChange={(e) => setLoginPassword(e.target.value)}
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
              onClick={onForgotPassword}
              disabled={sendingReset || loggingIn}
              style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.86rem', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', padding: '4px 8px' }}
            >
              {sendingReset ? 'Sending reset link...' : 'Forgot / Set Password?'}
            </button>
          </div>
        </form>
        <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <a href="/" style={{ fontSize: '0.85rem', color: '#64748b', textDecoration: 'none', fontWeight: 600 }}>← Back to Website</a>
          <a href={switchHref} style={{ fontSize: '0.85rem', color: '#dc2626', textDecoration: 'none', fontWeight: 700 }}>{switchLabel}</a>
        </div>
      </div>
    </div>
  );
}
