import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function OrgLoginPage() {
  const { loginOrg, organization } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const emailId = useId();
  const passwordId = useId();

  useEffect(() => {
    document.title = 'Organization Sign In | StagePress';
    if (organization) {
      navigate('/dashboard', { replace: true });
    }
  }, [organization, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginOrg({ email, password });
      notify('Welcome back to your studio dashboard.', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@addonshareware.com');
    setPassword('Demo@2026!');
    setError('');
  };

  return (
    <main id="main-content" tabIndex={-1} className="bg-architect-grid" style={{ paddingBlock: '3rem', minBlockSize: 'calc(100dvh - 70px)' }}>
      <div className="sp-container-narrow" style={{ maxInlineSize: '520px' }}>
        <div className="press-card" style={{ padding: '2rem', background: 'var(--bg-pure)' }}>
          <span className="eyebrow" style={{ color: 'var(--accent-vermilion)', marginBlockEnd: '0.5rem' }}>
            <KeyRound size={14} aria-hidden="true" /> ORGANIZATION ACCESS
          </span>
          <h1 className="font-display" style={{ margin: '0 0 0.5rem', fontSize: '2rem' }}>
            Sign in to Studio
          </h1>
          <p style={{ margin: '0 0 1.5rem', color: 'var(--ink-muted)' }}>
            Manage your events, customize landing pages, and review participant registrations.
          </p>

          <div
            style={{
              padding: '0.85rem 1rem',
              border: '1.5px dashed var(--border-ink)',
              background: 'var(--bg-sheet)',
              marginBlockEnd: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: '0.84rem' }}>
              <strong>Demo Account:</strong>{' '}
              <code className="font-mono">demo@addonshareware.com</code>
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
                Organization Email <span className="sp-required-mark" aria-hidden="true">*</span>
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
                placeholder="org@company.com"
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
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p style={{ marginBlockStart: '1.35rem', marginBlockEnd: 0, textAlign: 'center', fontSize: '0.92rem' }}>
            New organization?{' '}
            <Link to="/register" style={{ fontWeight: 700, color: 'var(--accent-cobalt)' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
