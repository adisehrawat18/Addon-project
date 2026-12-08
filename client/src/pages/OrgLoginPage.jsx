import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function OrgLoginPage() {
  const { loginOrg, loginAdmin, organization, admin } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('org'); // 'org' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const emailId = useId();
  const passwordId = useId();

  useEffect(() => {
    document.title = mode === 'admin' ? 'Admin Sign In | StagePress' : 'Sign In | StagePress';
    if (mode === 'org' && organization) {
      navigate('/dashboard', { replace: true });
    } else if (mode === 'admin' && admin) {
      navigate('/admin', { replace: true });
    }
  }, [mode, organization, admin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'admin') {
        await loginAdmin({ email, password });
        notify('Signed in to Platform Admin Console.', 'success');
        navigate('/admin');
      } else {
        await loginOrg({ email, password });
        notify('Welcome back to your studio dashboard.', 'success');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setError('');
    if (mode === 'admin') {
      setEmail('admin@stagepress.io');
      setPassword('Admin@Stage2026!');
    } else {
      setEmail('demo@addonshareware.com');
      setPassword('Demo@2026!');
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="bg-architect-grid" style={{ paddingBlock: '3rem', minBlockSize: 'calc(100dvh - 70px)' }}>
      <div className="sp-container-narrow" style={{ maxInlineSize: '540px' }}>
        <div className="press-card" style={{ padding: '2rem', background: 'var(--bg-pure)' }}>
          {/* Unified Role Switcher */}
          <div
            role="tablist"
            aria-label="Account sign-in mode"
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBlockEnd: '1.35rem' }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'org'}
              className={`btn btn-sm ${mode === 'org' ? 'btn-ink' : ''}`}
              onClick={() => {
                setMode('org');
                setError('');
              }}
            >
              <Building2 size={15} aria-hidden="true" />
              Organization
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              className={`btn btn-sm ${mode === 'admin' ? 'btn-ink' : ''}`}
              onClick={() => {
                setMode('admin');
                setError('');
              }}
            >
              <ShieldCheck size={15} aria-hidden="true" />
              Platform Admin
            </button>
          </div>

          <span className="eyebrow" style={{ color: 'var(--accent-vermilion)', marginBlockEnd: '0.5rem' }}>
            <KeyRound size={14} aria-hidden="true" />
            {mode === 'admin' ? 'PLATFORM GOVERNANCE ACCESS' : 'ORGANIZATION STUDIO ACCESS'}
          </span>
          <h1 className="font-display" style={{ margin: '0 0 0.5rem', fontSize: '2rem' }}>
            {mode === 'admin' ? 'Admin Console Sign In' : 'Sign in to Studio'}
          </h1>
          <p style={{ margin: '0 0 1.35rem', color: 'var(--ink-muted)' }}>
            {mode === 'admin'
              ? 'Moderate organizations, monitor global registrations, and manage platform events.'
              : 'Manage your events, customize landing pages, and review participant registrations.'}
          </p>

          <div
            style={{
              padding: '0.85rem 1rem',
              border: '1.5px dashed var(--border-ink)',
              background: 'var(--bg-sheet)',
              marginBlockEnd: '1.35rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: '0.84rem' }}>
              <strong>{mode === 'admin' ? 'Demo Admin:' : 'Demo Account:'}</strong>{' '}
              <code className="font-mono">
                {mode === 'admin' ? 'admin@stagepress.io' : 'demo@addonshareware.com'}
              </code>
            </div>
            <button type="button" className="btn btn-sm btn-lime" onClick={fillDemo}>
              <Sparkles size={14} aria-hidden="true" />
              Fill Demo Credentials
            </button>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: '0.8rem 1rem',
                border: '1.5px solid var(--accent-danger)',
                background: '#fff1f0',
                color: 'var(--accent-danger)',
                fontWeight: 600,
                marginBlockEnd: '1.25rem',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="sp-field">
              <label className="sp-label" htmlFor={emailId}>
                {mode === 'admin' ? 'Admin Email' : 'Organization Email'}{' '}
                <span className="sp-required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                className="sp-input"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'admin' ? 'admin@stagepress.io' : 'org@company.com'}
              />
            </div>

            <div className="sp-field">
              <label className="sp-label" htmlFor={passwordId}>
                Password <span className="sp-required-mark" aria-hidden="true">*</span>
              </label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="sp-input"
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{ flexShrink: 0 }}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ inlineSize: '100%' }} disabled={submitting}>
              {submitting
                ? 'Signing in...'
                : mode === 'admin'
                ? 'Enter Admin Console'
                : 'Sign In to Dashboard'}
            </button>
          </form>

          {mode === 'org' && (
            <p style={{ marginBlockStart: '1.35rem', marginBlockEnd: 0, textAlign: 'center', fontSize: '0.92rem' }}>
              New organization?{' '}
              <Link to="/register" style={{ fontWeight: 700, color: 'var(--accent-cobalt)' }}>
                Create an account
              </Link>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
