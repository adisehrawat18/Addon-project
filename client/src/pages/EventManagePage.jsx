import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { apiRequest, formatEventDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { ModalDialog } from '../components/ModalDialog.jsx';
import { RegistrationsChart } from '../components/RegistrationsChart.jsx';

export function EventManagePage() {
  const { eventId } = useParams();
  const { organization, loadingOrg } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter states
  const [search, setSearch] = useState('');
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [quickCheckinCode, setQuickCheckinCode] = useState('');

  // Dialog states
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadRegistrations = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (ticketCategoryId) params.set('ticketCategoryId', ticketCategoryId);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    const regRes = await apiRequest(`/api/events/${eventId}/registrations?${params.toString()}`);
    setRegistrations(regRes.registrations || []);
  }, [eventId, search, ticketCategoryId, fromDate, toDate]);

  const loadAll = useCallback(async () => {
    try {
      const [evRes, anRes] = await Promise.all([
        apiRequest(`/api/events/${eventId}`),
        apiRequest(`/api/events/${eventId}/analytics`),
      ]);
      setEvent(evRes.event);
      setAnalytics(anRes);
      await loadRegistrations();
    } catch (err) {
      notify(err.message || 'Unable to load event management data.', 'error');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [eventId, loadRegistrations, navigate, notify]);

  useEffect(() => {
    document.title = 'Manage Event & Participants | StagePress';
    if (!loadingOrg && !organization) {
      navigate('/login', { replace: true });
      return;
    }
    if (organization) {
      loadAll();
    }
  }, [loadingOrg, organization, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (organization && !loading) {
      loadRegistrations().catch(() => {});
    }
  }, [organization, loading, loadRegistrations]);

  const handleStatusChange = async (action) => {
    setActionBusy(true);
    try {
      const res = await apiRequest(`/api/events/${eventId}/status`, {
        method: 'PATCH',
        body: { action },
      });
      setEvent(res.event);
      notify(`Event updated: ${res.event.status}`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setActionBusy(false);
      setConfirmAction(null);
    }
  };

  const handleDeleteEvent = async () => {
    setActionBusy(true);
    try {
      await apiRequest(`/api/events/${eventId}`, { method: 'DELETE' });
      notify('Event deleted permanently.', 'success');
      navigate('/dashboard');
    } catch (err) {
      notify(err.message, 'error');
      setActionBusy(false);
      setConfirmAction(null);
    }
  };

  const toggleCheckIn = async (regId, nextState) => {
    try {
      await apiRequest(`/api/events/${eventId}/registrations/${regId}/checkin`, {
        method: 'PATCH',
        body: { checkedIn: nextState },
      });
      notify(nextState ? 'Participant checked in!' : 'Check-in reverted.', 'success');
      loadAll();
    } catch (err) {
      notify(err.message || 'Check-in update failed.', 'error');
    }
  };

  const handleQuickVerify = async (e) => {
    e.preventDefault();
    if (!quickCheckinCode.trim()) return;
    await toggleCheckIn(quickCheckinCode.trim(), true);
    setQuickCheckinCode('');
  };

  const exportCsvUrl = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (ticketCategoryId) params.set('ticketCategoryId', ticketCategoryId);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    return `/api/events/${eventId}/registrations/export?${params.toString()}`;
  };

  if (loadingOrg || loading || !event || !analytics) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container" style={{ paddingBlock: '2.5rem' }}>
        <div className="sp-skeleton" style={{ blockSize: '420px' }} />
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} style={{ paddingBlock: '2rem 4rem' }}>
      <div className="sp-container">
        {/* Header & Event Actions */}
        <div
          className="press-card"
          style={{
            padding: '1.35rem',
            background: 'var(--bg-pure)',
            marginBlockEnd: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <Link to="/dashboard" className="btn btn-sm">
                <ArrowLeft size={14} aria-hidden="true" /> Dashboard
              </Link>
              <span className={`stamp stamp-${event.status}`}>{event.status.replace('_', ' ')}</span>
              <code className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                /event/{event.slug}
              </code>
            </div>
            <h1 className="font-display" style={{ margin: '0 0 0.25rem', fontSize: '1.85rem' }}>
              {event.name}
            </h1>
            <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
              {formatEventDate(event.date, event.endDate)} · {event.startTime} – {event.endTime}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to={`/studio/${event._id}`} className="btn btn-sm">
              <Edit3 size={14} aria-hidden="true" /> Edit Event &amp; Builder
            </Link>
            <Link to={`/event/${event.slug}`} className="btn btn-sm btn-lime">
              <ExternalLink size={14} aria-hidden="true" /> Public Page
            </Link>
            {event.status === 'draft' || event.status === 'closed' ? (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => handleStatusChange('publish')}
              >
                {event.status === 'closed' ? 'Reopen Registrations' : 'Publish'}
              </button>
            ) : event.status === 'published' ? (
              <>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleStatusChange('unpublish')}
                >
                  Unpublish
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    setConfirmAction({
                      type: 'close',
                      title: 'Close Registrations?',
                      message: 'Visitors will still see your event page, but new registrations will stop immediately.',
                      confirmLabel: 'Close Registrations',
                    })
                  }
                >
                  Close Registrations
                </button>
              </>
            ) : null}

            {event.status !== 'cancelled' && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() =>
                  setConfirmAction({
                    type: 'cancel',
                    title: 'Cancel This Event?',
                    message: 'Cancelling marks the event cancelled on the public page and halts registrations.',
                    confirmLabel: 'Cancel Event',
                    destructive: true,
                  })
                }
              >
                Cancel Event
              </button>
            )}

            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() =>
                setConfirmAction({
                  type: 'delete',
                  title: 'Delete Event Permanently?',
                  message: 'This permanently deletes the event and all participant registration records. This cannot be undone.',
                  confirmLabel: 'Delete Permanently',
                  destructive: true,
                })
              }
            >
              <Trash2 size={14} aria-hidden="true" /> Delete
            </button>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="sp-grid-4" style={{ marginBlockEnd: '1.5rem' }}>
          <div className="press-card" style={{ padding: '1.15rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>TOTAL REGISTRATIONS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {analytics.stats.totalRegistrations}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.15rem', background: 'var(--accent-lime)' }}>
            <div className="eyebrow">SEATS REMAINING</div>
            <div className="font-display mono-num" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {analytics.stats.seatsRemaining}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.15rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>FILL RATE</div>
            <div className="font-display mono-num" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {analytics.stats.fillRate}%
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.15rem', background: 'var(--bg-ink)', color: 'var(--bg-paper)' }}>
            <div className="eyebrow" style={{ color: 'var(--accent-lime)' }}>CHECKED IN</div>
            <div className="font-display mono-num" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {analytics.stats.checkedInCount}
            </div>
          </div>
        </div>

        {/* Ticket Breakdown + Trend Chart */}
        <div className="sp-grid-2" style={{ marginBlockEnd: '1.75rem' }}>
          <section className="press-card" style={{ padding: '1.25rem', background: 'var(--bg-pure)' }}>
            <h2 className="font-display" style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>
              Registrations by Ticket Category
            </h2>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {analytics.categoryBreakdown.map((cat) => {
                const pct = Math.min(100, Math.round((cat.registeredCount / Math.max(1, cat.quantity)) * 100));
                return (
                  <div key={cat._id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                      <strong>{cat.name}</strong>
                      <span className="mono-num">
                        {cat.registeredCount} / {cat.quantity} ({cat.remainingSeats} left)
                      </span>
                    </div>
                    <div style={{ blockSize: '10px', border: '1px solid var(--border-ink)', background: 'var(--bg-paper)' }}>
                      <div style={{ inlineSize: `${pct}%`, blockSize: '100%', background: 'var(--accent-vermilion)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="press-card" style={{ padding: '1.25rem', background: 'var(--bg-pure)' }}>
            <h2 className="font-display" style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>
              Registrations Over Time (Daily)
            </h2>
            <RegistrationsChart data={analytics.registrationsOverTime} />
          </section>
        </div>

        {/* Participant Management Table */}
        <section className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-pure)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h2 className="font-display" style={{ margin: 0, fontSize: '1.35rem' }}>
                Participant Roster ({registrations.length})
              </h2>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Search, filter by ticket tier or date, check-in passes, and export CSV.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <form onSubmit={handleQuickVerify} style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  type="text"
                  className="sp-input font-mono"
                  style={{ minBlockSize: '38px', inlineSize: '190px' }}
                  placeholder="STG-2026-..."
                  aria-label="Check-in by Registration ID"
                  value={quickCheckinCode}
                  onChange={(e) => setQuickCheckinCode(e.target.value)}
                />
                <button type="submit" className="btn btn-sm btn-ink">
                  <QrCode size={14} aria-hidden="true" /> Check In ID
                </button>
              </form>

              <a href={exportCsvUrl()} className="btn btn-sm btn-primary" download>
                <Download size={14} aria-hidden="true" />
                Export CSV
              </a>
            </div>
          </div>

          {/* Search & Filters */}
          <search>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.75rem',
                marginBlockEnd: '1.1rem',
                padding: '0.9rem',
                border: '1.5px solid var(--border-ink)',
                background: 'var(--bg-sheet)',
              }}
            >
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor="filter-search">
                  <Search size={13} aria-hidden="true" /> Search Name / Email / Phone
                </label>
                <input
                  id="filter-search"
                  type="search"
                  className="sp-input"
                  placeholder="Type to search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor="filter-tier">Ticket Category</label>
                <select
                  id="filter-tier"
                  className="sp-select"
                  value={ticketCategoryId}
                  onChange={(e) => setTicketCategoryId(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {(event.ticketCategories || []).map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor="filter-from">Registered From</label>
                <input
                  id="filter-from"
                  type="date"
                  className="sp-input"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>

              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor="filter-to">Registered To</label>
                <input
                  id="filter-to"
                  type="date"
                  className="sp-input"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>
          </search>

          {registrations.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', border: '1.5px dashed var(--border-soft)' }}>
              No participants match your current filters.
            </div>
          ) : (
            <div className="sp-table-wrap" tabIndex={0} role="region" aria-labelledby="participants-caption">
              <table className="sp-table">
                <caption id="participants-caption">
                  Registered participants for {event.name}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Participant</th>
                    <th scope="col">Registration ID</th>
                    <th scope="col">Email</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Ticket Tier</th>
                    <th scope="col">Registered On</th>
                    <th scope="col">Check-In</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((reg) => (
                    <tr key={reg._id}>
                      <th scope="row">{reg.participantName}</th>
                      <td data-label="Pass ID">
                        <code className="font-mono" style={{ fontWeight: 700 }}>{reg.registrationId}</code>
                      </td>
                      <td data-label="Email">{reg.participantEmail}</td>
                      <td data-label="Phone">{reg.participantPhone || '—'}</td>
                      <td data-label="Ticket">
                        <span className="stamp">{reg.ticketCategoryName}</span>
                      </td>
                      <td data-label="Registered" className="mono-num">
                        {new Date(reg.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td data-label="Check-In">
                        <button
                          type="button"
                          className={`btn btn-sm ${reg.checkedIn ? 'btn-lime' : ''}`}
                          onClick={() => toggleCheckIn(reg._id, !reg.checkedIn)}
                        >
                          <CheckCircle2 size={13} aria-hidden="true" />
                          {reg.checkedIn ? 'Checked In' : 'Mark Entry'}
                        </button>
                      </td>
                      <td data-label="Details">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setSelectedParticipant(reg)}
                        >
                          <Eye size={13} aria-hidden="true" /> Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Participant Full Detail Modal */}
      <ModalDialog
        open={Boolean(selectedParticipant)}
        onClose={() => setSelectedParticipant(null)}
        title={`Participant Details — ${selectedParticipant?.registrationId || ''}`}
      >
        {selectedParticipant && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div style={{ padding: '0.85rem', border: '1.5px solid var(--border-ink)', background: 'var(--bg-pure)' }}>
              <strong>{selectedParticipant.participantName}</strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                {selectedParticipant.participantEmail} · {selectedParticipant.participantPhone || 'No phone'}
              </div>
              <div style={{ marginTop: '0.4rem' }}>
                <span className="stamp stamp-published">{selectedParticipant.ticketCategoryName}</span>
              </div>
            </div>

            <div>
              <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>SUBMITTED FORM RESPONSES</div>
              <dl style={{ margin: 0, display: 'grid', gap: '0.5rem' }}>
                {(selectedParticipant.responses || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.65rem 0.85rem',
                      border: '1px solid var(--border-soft)',
                      background: 'var(--bg-pure)',
                    }}
                  >
                    <dt style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                      {item.label}
                    </dt>
                    <dd style={{ margin: '0.2rem 0 0', fontWeight: 600 }}>
                      {Array.isArray(item.value)
                        ? item.value.join(', ')
                        : typeof item.value === 'boolean'
                        ? item.value
                          ? 'Yes'
                          : 'No'
                        : item.value || '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {selectedParticipant.uploadedFiles?.length > 0 && (
              <div>
                <div className="eyebrow" style={{ marginBottom: '0.4rem' }}>UPLOADED FILES</div>
                {selectedParticipant.uploadedFiles.map((f, i) => (
                  <a
                    key={i}
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm"
                  >
                    <Download size={14} aria-hidden="true" /> {f.fieldLabel}: {f.originalName}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </ModalDialog>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmAction)}
        onCancel={() => setConfirmAction(null)}
        title={confirmAction?.title || ''}
        message={confirmAction?.message || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Confirm'}
        destructive={Boolean(confirmAction?.destructive)}
        busy={actionBusy}
        onConfirm={() => {
          if (confirmAction?.type === 'delete') handleDeleteEvent();
          else if (confirmAction?.type) handleStatusChange(confirmAction.type);
        }}
      />
    </main>
  );
}
