import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Plus, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function Navbar() {
  const { organization, logoutOrg } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutOrg();
      notify('Signed out cleanly.', 'success');
      navigate('/');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <header className="sp-topbar no-print">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div
        className="sp-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          paddingBlock: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <BrandMark />
        </Link>

        <nav aria-label="Primary" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link
            to="/"
            className={`btn btn-sm ${location.pathname === '/' ? 'btn-ink' : 'btn-ghost'}`}
          >
            Explore Events
          </Link>

          {organization ? (
            <>
              <Link
                to="/dashboard"
                className={`btn btn-sm ${location.pathname === '/dashboard' ? 'btn-ink' : 'btn-ghost'}`}
              >
                <LayoutDashboard size={15} aria-hidden="true" />
                Dashboard
              </Link>
              <Link to="/studio/new" className="btn btn-sm btn-primary">
                <Plus size={15} aria-hidden="true" />
                New Event
              </Link>
              <button type="button" className="btn btn-sm" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/admin/login"
                className="btn btn-sm btn-ghost"
                title="Platform Owner Admin Console"
              >
                <ShieldCheck size={15} aria-hidden="true" />
                Admin
              </Link>
              <Link to="/login" className="btn btn-sm">
                Org Sign In
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Launch Your Org
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
