import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, CheckCircle2, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiRequest, formatEventDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';

export function AdminDashboardPage() {
  const { admin, loadingAdmin, logoutAdmin } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/overview');
      setOverview(data);
    } catch (err) {
      notify(err.message || 'Unable to load admin overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    document.title = 'Platform Admin Panel | StagePress';
    if (!loadingAdmin && !admin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (admin) {
      loadOverview();
    }
  }, [admin, loadingAdmin, navigate, loadOverview]);

  const executePending = async () => {
    if (!pendingAction) return;
    setBusy(true);
    try {
      if (pendingAction.kind === 'org') {
        await apiRequest(`/api/admin/organizations/${pendingAction.id}/status`, {
          method: 'PATCH',
          body: { isActive: pendingAction.nextActive, reason: pendingAction.reason },
        });
        notify(
          pendingAction.nextActive ? 'Organization activated.' : 'Organization deactivated.',
          'success'
        );
      } else {
        await apiRequest(`/api/admin/events/${pendingAction.id}/takedown`, {
          method: 'PATCH',
          body: { takeDown: pendingAction.takeDown, reason: pendingAction.reason },
        });
        notify(
          pendingAction.takeDown ? 'Event taken down.' : 'Event restored to draft.',
          'success'
        );
      }
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
      setPendingAction(null);
    }
  };

  if (loadingAdmin || loading || !overview) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container" style={{ paddingBlock: '2.5rem' }}>
        <div className="sp-skeleton" style={{ blockSize: '360px' }} />
      </main>
    );
  }

  const { stats, organizations, events } = overview;

  return (
    <main id="main-content" tabIndex={-1} style={{ paddingBlock: '2rem 4rem' }}>
      <div className="sp-container">
        <div
          className="press-card"
          style={{
            padding: '1.35rem',
            marginBlockEnd: '1.5rem',
            background: 'var(--bg-ink)',
            color: 'var(--bg-paper)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="eyebrow" style={{ color: 'var(--accent-lime)' }}>
              <ShieldCheck size={14} aria-hidden="true" /> PLATFORM GOVERNANCE
            </span>
            <h1 className="font-display" style={{ margin: '0.25rem 0 0', fontSize: '1.85rem' }}>
              StagePress Admin Panel
            </h1>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-lime"
            onClick={async () => {
              await logoutAdmin();
              navigate('/');
            }}
          >
            <LogOut size={14} aria-hidden="true" /> Sign Out Admin
          </button>
        </div>

        {/* Platform KPIs */}
        <div className="sp-grid-4" style={{ marginBlockEnd: '2rem' }}>
          <div className="press-card" style={{ padding: '1.1rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>ORGANIZATIONS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.1rem', fontWeight: 800 }}>
              {stats.totalOrganizations}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {stats.activeOrganizations} active
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.1rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>PLATFORM EVENTS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.1rem', fontWeight: 800 }}>
              {stats.totalEvents}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {stats.publishedEvents} published · {stats.takenDownEvents} taken down
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.1rem', background: 'var(--accent-lime)' }}>
            <div className="eyebrow">GLOBAL REGISTRATIONS</div>
            <div className="font-display mono-num" style={{ fontSize: '2.1rem', fontWeight: 800 }}>
              {stats.totalRegistrations}
            </div>
          </div>
          <div className="press-card" style={{ padding: '1.1rem', background: 'var(--bg-pure)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>ADMIN SESSION</div>
            <div style={{ fontWeight: 700, marginTop: '0.45rem' }}>{admin.email}</div>
          </div>
        </div>

        {/* Organizations Table */}
        <section className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-pure)', marginBlockEnd: '1.75rem' }}>
          <h2 className="font-display" style={{ margin: '0 0 1rem', fontSize: '1.35rem' }}>
            All Registered Organizations ({organizations.length})
          </h2>
          <div className="sp-table-wrap" tabIndex={0} role="region" aria-labelledby="admin-orgs-cap">
            <table className="sp-table">
              <caption id="admin-orgs-cap">Registered platform organizations</caption>
              <thead>
                <tr>
                  <th scope="col">Organization</th>
                  <th scope="col">Email</th>
                  <th scope="col">Events</th>
                  <th scope="col">Registrations</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {organizations.map((org) => (
                  <tr key={org._id}>
                    <th scope="row">{org.name}</th>
                    <td data-label="Email">{org.email}</td>
                    <td data-label="Events" className="mono-num">{org.eventCount}</td>
                    <td data-label="Registrations" className="mono-num">{org.registrationCount}</td>
                    <td data-label="Status">
                      <span className={`stamp ${org.isActive ? 'stamp-published' : 'stamp-closed'}`}>
                        {org.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                      </span>
                    </td>
                    <td data-label="Action">
                      <button
                        type="button"
                        className={`btn btn-sm ${org.isActive ? 'btn-danger' : 'btn-lime'}`}
                        onClick={() =>
                          setPendingAction({
                            kind: 'org',
                            id: org._id,
                            nextActive: !org.isActive,
                            reason: org.isActive ? 'Suspended by platform admin' : '',
                            title: org.isActive ? `Deactivate ${org.name}?` : `Activate ${org.name}?`,
                            message: org.isActive
                              ? 'This prevents the organization from logging in or editing events, and hides its events publicly.'
                              : 'Restores organization login and dashboard access.',
                            destructive: org.isActive,
                          })
                        }
                      >
                        {org.isActive ? (
                          <>
                            <Ban size={13} aria-hidden="true" /> Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={13} aria-hidden="true" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Global Events Table */}
        <section className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-pure)' }}>
          <h2 className="font-display" style={{ margin: '0 0 1rem', fontSize: '1.35rem' }}>
            All Platform Events ({events.length})
          </h2>
          <div className="sp-table-wrap" tabIndex={0} role="region" aria-labelledby="admin-events-cap">
            <table className="sp-table">
              <caption id="admin-events-cap">Platform events across all organizations</caption>
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">Organization</th>
                  <th scope="col">Date</th>
                  <th scope="col">Registrations</th>
                  <th scope="col">Status</th>
                  <th scope="col">Moderation</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev._id}>
                    <th scope="row">{ev.name}</th>
                    <td data-label="Organization">{ev.organizationId?.name || 'Unknown'}</td>
                    <td data-label="Date">{formatEventDate(ev.date)}</td>
                    <td data-label="Registrations" className="mono-num">
                      {ev.totalRegistrations} / {ev.maxRegistrations}
                    </td>
                    <td data-label="Status">
                      <span className={`stamp stamp-${ev.status}`}>{ev.status.replace('_', ' ')}</span>
                    </td>
                    <td data-label="Moderation">
                      <button
                        type="button"
                        className={`btn btn-sm ${ev.status === 'taken_down' ? 'btn-lime' : 'btn-danger'}`}
                        onClick={() =>
                          setPendingAction({
                            kind: 'event',
                            id: ev._id,
                            takeDown: ev.status !== 'taken_down',
                            reason: ev.status !== 'taken_down' ? 'Removed by platform moderation' : '',
                            title:
                              ev.status === 'taken_down'
                                ? `Restore "${ev.name}"?`
                                : `Take down "${ev.name}"?`,
                            message:
                              ev.status === 'taken_down'
                                ? 'Restores event to draft status so the organizer can review it.'
                                : 'Immediately removes the event public page and blocks new registrations.',
                            destructive: ev.status !== 'taken_down',
                          })
                        }
                      >
                        <ShieldAlert size={13} aria-hidden="true" />
                        {ev.status === 'taken_down' ? 'Restore Event' : 'Take Down'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onCancel={() => setPendingAction(null)}
        title={pendingAction?.title || ''}
        message={pendingAction?.message || ''}
        confirmLabel={pendingAction?.destructive ? 'Proceed' : 'Confirm'}
        destructive={Boolean(pendingAction?.destructive)}
        busy={busy}
        onConfirm={executePending}
      />
    </main>
  );
}
