import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function AdminLoginPage() {
  const { admin, loginAdmin } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const emailId = useId();
  const passId = useId();

  useEffect(() => {
    document.title = 'Platform Admin Login | StagePress';
    if (admin) {
      navigate('/admin', { replace: true });
    }
  }, [admin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await loginAdmin({ email, password });
      notify('Platform admin session started.', 'success');
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="bg-architect-grid" style={{ paddingBlock: '3.5rem', minBlockSize: 'calc(100dvh - 70px)' }}>
      <div className="sp-container-narrow" style={{ maxInlineSize: '500px' }}>
        <div className="press-card" style={{ padding: '2rem', background: 'var(--bg-ink)', color: 'var(--bg-paper)' }}>
          <span className="eyebrow" style={{ color: 'var(--accent-lime)', marginBottom: '0.5rem' }}>
            <ShieldCheck size={15} aria-hidden="true" /> PLATFORM OWNER CONSOLE
          </span>
          <h1 className="font-display" style={{ margin: '0 0 0.5rem', fontSize: '1.9rem' }}>
            Admin Authentication
          </h1>
          <p style={{ margin: '0 0 1.4rem', color: '#C8C2B6', fontSize: '0.92rem' }}>
            Moderate organizations, inspect global registrations, and enforce platform safety.
          </p>

          <div
            style={{
              padding: '0.8rem',
              border: '1px dashed #666',
              background: '#1B1D22',
              marginBottom: '1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <code className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
              admin@stagepress.io
            </code>
            <button
              type="button"
              className="btn btn-sm btn-lime"
              onClick={() => {
                setEmail('admin@stagepress.io');
                setPassword('Admin@Stage2026!');
              }}
            >
              <Sparkles size={13} aria-hidden="true" /> Fill Demo Admin
            </button>
          </div>

          {error && (
            <div role="alert" style={{ padding: '0.75rem', background: '#4A1815', border: '1px solid #FF6B57', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="sp-field">
              <label className="sp-label" htmlFor={emailId} style={{ color: 'var(--bg-paper)' }}>
                Admin Email
              </label>
              <input
                id={emailId}
                type="email"
                className="sp-input"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="sp-field">
              <label className="sp-label" htmlFor={passId} style={{ color: 'var(--bg-paper)' }}>
                Admin Password
              </label>
              <input
                id={passId}
                type="password"
                className="sp-input"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-lime" style={{ inlineSize: '100%' }} disabled={busy}>
              {busy ? 'Authenticating...' : 'Enter Admin Console'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
