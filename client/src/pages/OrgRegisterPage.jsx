import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ImageUploadField } from '../components/ImageUploadField.jsx';

export function OrgRegisterPage() {
  const { registerOrg, organization } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    logoUrl: '',
    description: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passId = useId();
  const passHintId = useId();
  const descId = useId();

  useEffect(() => {
    document.title = 'Register Organization | StagePress';
    if (organization) {
      navigate('/dashboard', { replace: true });
    }
  }, [organization, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await registerOrg(form);
      notify('Organization account created! Welcome to StagePress.', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="bg-architect-grid" style={{ paddingBlock: '3rem' }}>
      <div className="sp-container-narrow" style={{ maxInlineSize: '640px' }}>
        <div className="press-card" style={{ padding: '2rem', background: 'var(--bg-pure)' }}>
          <span className="eyebrow" style={{ color: 'var(--accent-vermilion)', marginBlockEnd: '0.5rem' }}>
            <Building2 size={14} aria-hidden="true" /> ORGANIZATION ONBOARDING
          </span>
          <h1 className="font-display" style={{ margin: '0 0 0.5rem', fontSize: '2rem' }}>
            Create Organization Account
          </h1>
          <p style={{ margin: '0 0 1.5rem', color: 'var(--ink-muted)' }}>
            Get your private workspace to launch custom event pages and collect free registrations.
          </p>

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
              <label className="sp-label" htmlFor={nameId}>
                Organization Name <span className="sp-required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id={nameId}
                name="organization"
                type="text"
                className="sp-input"
                autoComplete="organization"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Addon Design Collective"
              />
            </div>

            <div className="sp-grid-2">
              <div className="sp-field">
                <label className="sp-label" htmlFor={emailId}>
                  Official Email <span className="sp-required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  className="sp-input"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="team@organization.com"
                />
              </div>

              <div className="sp-field">
                <label className="sp-label" htmlFor={phoneId}>
                  Phone Number <span className="sp-required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  className="sp-input"
                  autoComplete="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="sp-field">
              <label className="sp-label" htmlFor={passId}>
                Password <span className="sp-required-mark" aria-hidden="true">*</span>
              </label>
              <p id={passHintId} className="sp-hint">
                Minimum 8 characters. Password pasting is enabled.
              </p>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  id={passId}
                  name="new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="sp-input"
                  autoComplete="new-password"
                  aria-describedby={passHintId}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="btn"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <ImageUploadField
              label="Organization Logo (Optional)"
              value={form.logoUrl}
              endpoint="/api/uploads/logo"
              onChange={(logoUrl) => setForm((prev) => ({ ...prev, logoUrl }))}
            />

            <div className="sp-field">
              <label className="sp-label" htmlFor={descId}>
                Organization Description
              </label>
              <textarea
                id={descId}
                name="description"
                className="sp-textarea"
                maxLength={1000}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell participants who you are and what kind of events you host..."
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ inlineSize: '100%' }} disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Organization Account'}
            </button>
          </form>

          <p style={{ marginBlockStart: '1.35rem', marginBlockEnd: 0, textAlign: 'center', fontSize: '0.92rem' }}>
            Already registered?{' '}
            <Link to="/login" style={{ fontWeight: 700, color: 'var(--accent-cobalt)' }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
