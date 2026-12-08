import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { TicketPassCard } from '../components/TicketPassCard.jsx';
import { ModalDialog } from '../components/ModalDialog.jsx';

export function RegistrationSuccessPage() {
  const { slug, registrationId } = useParams();
  const location = useLocation();
  const navState = location.state;

  const [data, setData] = useState(
    navState
      ? {
          registration: navState.registration,
          event: navState.event,
          qrDataUrl: navState.qrDataUrl,
          emailPreview: null,
        }
      : null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  useEffect(() => {
    document.title = `Pass Confirmed — ${registrationId} | StagePress`;
    apiRequest(`/api/public/registrations/${registrationId}`)
      .then((res) => setData(res))
      .catch((err) => {
        if (!navState) setError(err.message || 'Pass not found.');
      })
      .finally(() => setLoading(false));
  }, [registrationId, navState]);

  if (loading && !data) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container-narrow" style={{ paddingBlock: '3rem' }}>
        <div className="sp-skeleton" style={{ blockSize: '320px' }} />
      </main>
    );
  }

  if (error && !data) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container-narrow" style={{ paddingBlock: '4rem' }}>
        <div className="press-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h1 className="font-display">Ticket Not Found</h1>
          <p style={{ color: 'var(--ink-muted)' }}>{error}</p>
          <Link to="/" className="btn btn-primary">Back Home</Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-architect-grid" style={{ paddingBlock: '2.5rem 4rem', minBlockSize: 'calc(100dvh - 70px)' }}>
      <div className="sp-container-narrow">
        <div
          className="press-card no-print"
          style={{
            padding: '1.25rem 1.5rem',
            marginBlockEnd: '1.5rem',
            background: 'var(--accent-lime)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <CheckCircle2 size={28} aria-hidden="true" />
            <div>
              <h1 className="font-display" style={{ margin: 0, fontSize: '1.5rem' }}>
                You&apos;re Registered!
              </h1>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                Confirmation dispatched to <strong>{data.registration.participantEmail}</strong> ({data.registration.emailStatus === 'smtp' ? 'SMTP Delivered' : 'Sandbox Outbox Logged'})
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {data.emailPreview && (
              <button
                type="button"
                className="btn btn-sm btn-ink"
                onClick={() => setEmailModalOpen(true)}
              >
                <Mail size={14} aria-hidden="true" />
                Inspect Confirmation Email
              </button>
            )}
            <Link to={`/event/${slug || data.event?.slug || ''}`} className="btn btn-sm">
              <ArrowLeft size={14} aria-hidden="true" /> Event Page
            </Link>
          </div>
        </div>

        <TicketPassCard
          registration={data.registration}
          event={data.event}
          qrDataUrl={data.qrDataUrl}
        />

        {/* Submitted details summary */}
        <section className="press-card no-print" style={{ marginTop: '1.75rem', padding: '1.35rem', background: 'var(--bg-pure)' }}>
          <h2 className="font-display" style={{ margin: '0 0 0.85rem', fontSize: '1.18rem' }}>
            Submitted Registration Details
          </h2>
          <dl
            style={{
              margin: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {(data.registration.responses || []).map((item, idx) => (
              <div key={idx} style={{ padding: '0.65rem', border: '1px solid var(--border-soft)', background: 'var(--bg-sheet)' }}>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 700 }}>{item.label}</dt>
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
        </section>
      </div>

      {/* Built-in Sandbox Email Preview Modal */}
      <ModalDialog
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        title={`Email Preview — ${data.emailPreview?.subject || ''}`}
        wide
      >
        {data.emailPreview && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="font-mono" style={{ fontSize: '0.8rem', padding: '0.6rem', background: 'var(--bg-pure)', border: '1px solid var(--border-soft)' }}>
              <strong>To:</strong> {data.emailPreview.to} · <strong>Mode:</strong> {data.emailPreview.mode.toUpperCase()}
            </div>
            <iframe
              title="Confirmation email preview"
              srcDoc={data.emailPreview.html}
              sandbox=""
              style={{
                inlineSize: '100%',
                blockSize: '500px',
                border: '1.5px solid var(--border-ink)',
                background: '#ffffff',
              }}
            />
          </div>
        )}
      </ModalDialog>
    </main>
  );
}
