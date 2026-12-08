import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Calendar, Layers, MapPin, QrCode, Sparkles, Users } from 'lucide-react';
import { apiRequest, formatEventDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export function HomePage() {
  const { organization } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lookupCode, setLookupCode] = useState('');

  useEffect(() => {
    document.title = 'StagePress — Editorial Event Architecture & Registration Studio';
    apiRequest('/api/public/events')
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main id="main-content" tabIndex={-1}>
      {/* Hero Broadsheet */}
      <section
        className="bg-architect-grid"
        style={{
          borderBlockEnd: '2px solid var(--border-ink)',
          paddingBlock: 'clamp(2.5rem, 6vw, 4.75rem)',
        }}
      >
        <div className="sp-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
              gap: '2.25rem',
              alignItems: 'center',
            }}
          >
            <div>
              <span className="stamp stamp-published" style={{ marginBlockEnd: '1.1rem' }}>
                <Sparkles size={13} aria-hidden="true" />
                ZERO-FEE EVENT STUDIO · SWISS EDITION
              </span>
              <h1
                className="font-display"
                style={{
                  fontSize: 'clamp(2.35rem, 5.2vw, 4.25rem)',
                  lineHeight: 0.98,
                  margin: '0 0 1.2rem',
                  fontWeight: 800,
                }}
              >
                Design events that{' '}
                <span className="font-serif-editorial" style={{ fontStyle: 'italic', fontWeight: 400, color: 'var(--accent-vermilion)' }}>
                  refuse
                </span>{' '}
                boring templates.
              </h1>
              <p
                style={{
                  fontSize: '1.12rem',
                  color: 'var(--ink-muted)',
                  maxInlineSize: '58ch',
                  margin: '0 0 1.75rem',
                }}
              >
                StagePress lets organizations architect bespoke event landing pages, build dynamic registration forms, manage free ticket capacity atomically, and issue QR press passes — all from one editorial studio.
              </p>

              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                {organization ? (
                  <>
                    <Link to="/dashboard" className="btn btn-primary">
                      Open Org Dashboard
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                    <Link to="/studio/new" className="btn btn-ink">
                      Create New Event
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary">
                      Register Organization
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                    <Link to="/login" className="btn">
                      Sign In (Demo Available)
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Press Spec Sheet */}
            <aside className="press-card" style={{ padding: '1.5rem', background: 'var(--bg-pure)' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBlockEnd: '1.5px solid var(--border-ink)',
                  paddingBlockEnd: '0.75rem',
                  marginBlockEnd: '1rem',
                }}
              >
                <span className="eyebrow">STUDIO CAPABILITIES // SPEC 01</span>
                <span className="stamp">MERN STACK</span>
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'grid',
                  gap: '0.85rem',
                }}
              >
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span className="stamp stamp-published" style={{ flexShrink: 0 }}>01</span>
                  <div>
                    <strong>3-Theme Landing Page Architect</strong>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                      Drag-and-drop 7 sections, customize typography &amp; palette, preview across Desktop, Tablet &amp; Mobile.
                    </div>
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span className="stamp" style={{ flexShrink: 0 }}>02</span>
                  <div>
                    <strong>10-Type Dynamic Form Lab</strong>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                      Build custom fields with min/max validation rules, radio/dropdown options, and participant file uploads.
                    </div>
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span className="stamp" style={{ flexShrink: 0 }}>03</span>
                  <div>
                    <strong>Atomic Free Passes &amp; QR Check-In</strong>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                      Race-safe seat counters, automated confirmation emails, CSV exports, and scannable QR tickets.
                    </div>
                  </div>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* Live Public Events Directory */}
      <section style={{ paddingBlock: '3.25rem' }}>
        <div className="sp-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBlockEnd: '1.75rem',
              borderBlockEnd: '1.5px solid var(--border-ink)',
              paddingBlockEnd: '0.9rem',
            }}
          >
            <div>
              <span className="eyebrow" style={{ color: 'var(--accent-vermilion)' }}>
                <Layers size={14} aria-hidden="true" /> PUBLIC EXHIBITION BOARD
              </span>
              <h2 className="font-display" style={{ margin: '0.35rem 0 0', fontSize: '1.85rem' }}>
                Live Published Events
              </h2>
            </div>
            <span className="mono-num" style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
              {events.length} {events.length === 1 ? 'EVENT' : 'EVENTS'} OPEN FOR FREE REGISTRATION
            </span>
          </div>

          {loading ? (
            <div className="sp-grid-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="sp-skeleton" style={{ blockSize: '290px' }} />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="press-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <h3 className="font-display" style={{ marginTop: 0 }}>No published events yet</h3>
              <p style={{ color: 'var(--ink-muted)' }}>
                Register an organization to craft and publish the very first event page.
              </p>
              <Link to="/register" className="btn btn-primary">
                Create Organization Account
              </Link>
            </div>
          ) : (
            <div className="sp-grid-3">
              {events.map((ev) => (
                <article
                  key={ev._id}
                  className="press-card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: 'var(--bg-pure)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        padding: '0.75rem 1rem',
                        borderBlockEnd: '1.5px solid var(--border-ink)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background:
                          ev.landingPage?.template === 'obsidian-stage'
                            ? '#121316'
                            : 'var(--bg-sheet)',
                        color:
                          ev.landingPage?.template === 'obsidian-stage'
                            ? '#F4F1EA'
                            : 'var(--ink)',
                      }}
                    >
                      <span className="font-mono" style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        {ev.category} · {ev.mode}
                      </span>
                      <span className="stamp stamp-published mono-num">
                        {ev.availability?.totalSeatsRemaining ?? 0} SEATS LEFT
                      </span>
                    </div>

                    {ev.media?.bannerUrl && (
                      <img
                        src={ev.media.bannerUrl}
                        alt={ev.name}
                        style={{
                          inlineSize: '100%',
                          blockSize: '150px',
                          objectFit: 'cover',
                          borderBlockEnd: '1.5px solid var(--border-ink)',
                        }}
                      />
                    )}

                    <div style={{ padding: '1.15rem' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBlockEnd: '0.4rem', fontWeight: 600 }}>
                        Hosted by {ev.organization?.name || 'Organizer'}
                      </div>
                      <h3 className="font-display" style={{ margin: '0 0 0.6rem', fontSize: '1.22rem', lineHeight: 1.2 }}>
                        {ev.name}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 1rem',
                          color: 'var(--ink-muted)',
                          fontSize: '0.9rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {ev.description}
                      </p>

                      <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Calendar size={14} aria-hidden="true" />
                          <span>
                            {formatEventDate(ev.date, ev.endDate)} · {ev.startTime}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <MapPin size={14} aria-hidden="true" />
                          <span>
                            {ev.mode === 'online'
                              ? ev.venue?.onlinePlatform || 'Online Event'
                              : [ev.venue?.name, ev.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '0.85rem 1.15rem',
                      borderBlockStart: '1.5px solid var(--border-ink)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      background: 'var(--bg-sheet)',
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      <Users size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginInlineEnd: '4px' }} />
                      FREE ENTRY
                    </span>
                    <Link to={`/event/${ev.slug}`} className="btn btn-sm btn-primary">
                      View &amp; Register
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Verify Ticket Quick Strip */}
          <div
            className="press-card"
            style={{
              marginTop: '2.5rem',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              background: 'var(--bg-ink)',
              color: 'var(--bg-paper)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <QrCode size={28} style={{ color: 'var(--accent-lime)' }} aria-hidden="true" />
              <div>
                <div className="font-display" style={{ fontWeight: 700, fontSize: '1.08rem' }}>
                  Already registered for an event?
                </div>
                <div style={{ fontSize: '0.88rem', color: '#CBC6BB' }}>
                  Every visitor receives a unique STG Registration ID &amp; downloadable QR pass immediately after submitting.
                </div>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = lookupCode.trim().toUpperCase();
                if (clean) navigate(`/pass/${encodeURIComponent(clean)}`);
              }}
              style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}
            >
              <label htmlFor="home-pass-lookup" className="visually-hidden">
                Registration ID
              </label>
              <input
                id="home-pass-lookup"
                type="text"
                className="sp-input font-mono"
                style={{
                  inlineSize: '210px',
                  minBlockSize: '38px',
                  background: '#1E2027',
                  color: '#F4F1EA',
                  borderColor: '#4A4E5A',
                }}
                placeholder="STG-2026-DEMO01"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
              <button type="submit" className="btn btn-lime btn-sm">
                Open QR Pass
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
