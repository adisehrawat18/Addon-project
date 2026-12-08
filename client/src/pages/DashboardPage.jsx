import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  Ticket,
  Users,
} from 'lucide-react';
import { apiRequest, formatEventDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function DashboardPage() {
  const { organization, loadingOrg } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/org/dashboard');
      setDashboard(data);
    } catch (err) {
      notify(err.message || 'Could not load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    document.title = 'Organization Dashboard | StagePress';
    if (!loadingOrg && !organization) {
      navigate('/login', { replace: true });
      return;
    }
    if (organization) {
      fetchDashboard();
    }
  }, [loadingOrg, organization, navigate, fetchDashboard]);

  const copyPublicUrl = async (slug) => {
    const url = `${window.location.origin}/event/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      notify('Public event link copied to clipboard.', 'success');
    } catch {
      notify(`Public URL: ${url}`, 'info');
    }
  };

  if (loadingOrg || loading) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container" style={{ paddingBlock: '2.5rem' }}>
        <div className="sp-grid-4" style={{ marginBlockEnd: '1.5rem' }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="sp-skeleton" style={{ blockSize: '120px' }} />
          ))}
        </div>
        <div className="sp-skeleton" style={{ blockSize: '340px' }} />
      </main>
    );
  }

  if (!dashboard) return null;

  const { stats, upcomingEvents, pastEvents, recentRegistrations } = dashboard;
  const displayedEvents = tab === 'upcoming' ? upcomingEvents : pastEvents;

  return (
    <main id="main-content" tabIndex={-1} style={{ paddingBlock: '2.25rem 4rem' }}>
      <div className="sp-container">
        {/* Header Bar */}
        <div
          className="press-card"
          style={{
            padding: '1.5rem',
            marginBlockEnd: '1.75rem',
            background: 'var(--bg-pure)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1.25rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {organization.logoUrl ? (
              <img
                src={organization.logoUrl}
                alt={organization.name}
                style={{
                  inlineSize: '60px',
                  blockSize: '60px',
                  objectFit: 'cover',
                  border: '1.5px solid var(--border-ink)',
                }}
              />
            ) : (
              <div
                style={{
                  inlineSize: '60px',
                  blockSize: '60px',
                  background: 'var(--bg-ink)',
                  color: 'var(--accent-lime)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: '1.4rem',
                  border: '1.5px solid var(--border-ink)',
                }}
              >
                {organization.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <span className="eyebrow" style={{ color: 'var(--accent-vermilion)' }}>
                ORGANIZATION STUDIO
              </span>
              <h1 className="font-display" style={{ margin: '0.15rem 0 0.2rem', fontSize: '1.85rem' }}>
                {organization.name}
              </h1>
              <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.92rem', maxInlineSize: '62ch' }}>
                {organization.description || organization.email}
              </p>
            </div>
          </div>

          <Link to="/studio/new" className="btn btn-primary">
            <Plus size={18} aria-hidden="true" />
            Create New Event
          </Link>
        </div>

        {/* Metrics Row */}
        <div className="sp-grid-4" style={{ marginBlockEnd: '2rem' }}>
          <div className="press-card" style={{ padding: '1.2rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>TOTAL EVENTS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.35rem', fontWeight: 800, marginTop: '0.35rem' }}>
              {stats.totalEvents}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.2rem', background: 'var(--accent-lime)' }}>
            <div className="eyebrow">ACTIVE PUBLISHED</div>
            <div className="font-display mono-num" style={{ fontSize: '2.35rem', fontWeight: 800, marginTop: '0.35rem' }}>
              {stats.activeEvents}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.2rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>TOTAL REGISTRATIONS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.35rem', fontWeight: 800, marginTop: '0.35rem' }}>
              {stats.totalRegistrations}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.2rem', background: 'var(--bg-ink)', color: 'var(--bg-paper)' }}>
            <div className="eyebrow" style={{ color: 'var(--accent-lime)' }}>TOTAL SEAT CAPACITY</div>
            <div className="font-display mono-num" style={{ fontSize: '2.35rem', fontWeight: 800, marginTop: '0.35rem' }}>
              {stats.totalCapacity}
            </div>
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="sp-dashboard-split">
          {/* Events List */}
          <section className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-pure)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginBlockEnd: '1.1rem',
                borderBlockEnd: '1.5px solid var(--border-ink)',
                paddingBlockEnd: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem' }} role="tablist" aria-label="Event timelines">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'upcoming'}
                  className={`btn btn-sm ${tab === 'upcoming' ? 'btn-ink' : ''}`}
                  onClick={() => setTab('upcoming')}
                >
                  Upcoming Events ({upcomingEvents.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'past'}
                  className={`btn btn-sm ${tab === 'past' ? 'btn-ink' : ''}`}
                  onClick={() => setTab('past')}
                >
                  Past Events ({pastEvents.length})
                </button>
              </div>
            </div>

            {displayedEvents.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', border: '1.5px dashed var(--border-soft)' }}>
                <p style={{ margin: '0 0 1rem', color: 'var(--ink-muted)' }}>
                  {tab === 'upcoming'
                    ? 'You have no upcoming events scheduled.'
                    : 'No past events recorded yet.'}
                </p>
                {tab === 'upcoming' && (
                  <Link to="/studio/new" className="btn btn-sm btn-primary">
                    <Plus size={15} aria-hidden="true" /> Launch First Event
                  </Link>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {displayedEvents.map((ev) => {
                  const remaining = Math.max(0, (ev.maxRegistrations || 0) - (ev.totalRegistrations || 0));
                  return (
                    <article
                      key={ev._id}
                      style={{
                        border: '1.5px solid var(--border-ink)',
                        padding: '1rem',
                        background: 'var(--bg-sheet)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBlockEnd: '0.35rem' }}>
                            <span className={`stamp stamp-${ev.status}`}>{ev.status.replace('_', ' ')}</span>
                            <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                              {ev.category} · {ev.mode.toUpperCase()}
                            </span>
                          </div>
                          <h2 className="font-display" style={{ margin: '0 0 0.25rem', fontSize: '1.22rem' }}>
                            {ev.name}
                          </h2>
                          <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <span>
                              <Calendar size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginInlineEnd: '4px' }} />
                              {formatEventDate(ev.date, ev.endDate)} · {ev.startTime}
                            </span>
                            <span className="mono-num">
                              <Users size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginInlineEnd: '4px' }} />
                              {ev.totalRegistrations}/{ev.maxRegistrations} registered ({remaining} left)
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <Link to={`/studio/${ev._id}`} className="btn btn-sm">
                            <Edit3 size={14} aria-hidden="true" />
                            Studio Builder
                          </Link>
                          <Link to={`/events/${ev._id}/manage`} className="btn btn-sm btn-ink">
                            <BarChart3 size={14} aria-hidden="true" />
                            Manage
                          </Link>
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: '0.85rem',
                          paddingTop: '0.75rem',
                          borderBlockStart: '1px solid var(--border-soft)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <code className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                          /event/{ev.slug}
                        </code>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => copyPublicUrl(ev.slug)}
                          >
                            <Copy size={13} aria-hidden="true" />
                            Copy Link
                          </button>
                          <Link to={`/event/${ev.slug}`} className="btn btn-sm btn-lime">
                            <ExternalLink size={13} aria-hidden="true" />
                            {ev.status === 'draft' ? 'Preview Page' : 'Public Page'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Registrations Feed */}
          <aside className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-pure)' }}>
            <span className="eyebrow" style={{ color: 'var(--accent-vermilion)' }}>
              <Ticket size={14} aria-hidden="true" /> LIVE STREAM
            </span>
            <h2 className="font-display" style={{ margin: '0.25rem 0 1rem', fontSize: '1.25rem' }}>
              Recent Registrations
            </h2>

            {recentRegistrations.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: 0 }}>
                No participants have registered across your events yet.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'grid',
                  gap: '0.75rem',
                }}
              >
                {recentRegistrations.map((reg) => (
                  <li
                    key={reg._id}
                    style={{
                      padding: '0.75rem',
                      border: '1px solid var(--border-soft)',
                      background: 'var(--bg-sheet)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'baseline' }}>
                      <strong style={{ fontSize: '0.93rem' }}>{reg.participantName}</strong>
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-cobalt)' }}>
                        {reg.registrationId}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{reg.participantEmail}</div>
                    <div
                      style={{
                        marginTop: '0.4rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.78rem',
                      }}
                    >
                      <span className="stamp">{reg.ticketCategoryName}</span>
                      {reg.eventId && (
                        <Link
                          to={`/events/${reg.eventId._id}/manage`}
                          style={{ color: 'var(--ink)', fontWeight: 700, textDecoration: 'underline' }}
                        >
                          {reg.eventId.name}
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
