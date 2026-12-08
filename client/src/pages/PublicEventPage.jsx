import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Eye } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { LandingPageRenderer } from '../components/builder/LandingPageRenderer.jsx';
import { DynamicRegistrationForm } from '../components/public/DynamicRegistrationForm.jsx';

export function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/api/public/events/${slug}`)
      .then((data) => {
        setPayload(data);
        document.title = `${data.event?.name || 'Event'} | StagePress`;
      })
      .catch((err) => {
        setError(err.message || 'This event page is unavailable.');
        document.title = 'Event Unavailable | StagePress';
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container" style={{ paddingBlock: '3rem' }}>
        <div className="sp-skeleton" style={{ blockSize: '460px' }} />
      </main>
    );
  }

  if (error || !payload) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container-narrow" style={{ paddingBlock: '4rem' }}>
        <div className="press-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-pure)' }}>
          <AlertTriangle size={36} style={{ color: 'var(--accent-vermilion)', marginInline: 'auto', marginBottom: '0.75rem' }} aria-hidden="true" />
          <h1 className="font-display" style={{ marginTop: 0 }}>Event Not Available</h1>
          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary">
            Back to Live Events
          </Link>
        </div>
      </main>
    );
  }

  const { event, organization, availability, isOwnerPreview } = payload;

  return (
    <main id="main-content" tabIndex={-1}>
      {isOwnerPreview && (
        <div
          role="status"
          style={{
            background: 'var(--accent-lime)',
            color: '#111111',
            borderBlockEnd: '1.5px solid #111111',
            padding: '0.6rem 1rem',
            textAlign: 'center',
            fontWeight: 700,
            fontSize: '0.88rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.65rem',
            flexWrap: 'wrap',
          }}
        >
          <Eye size={16} aria-hidden="true" />
          <span>OWNER DRAFT PREVIEW — Only your logged-in organization can see this page before publishing.</span>
          <Link to={`/studio/${event._id}`} className="btn btn-sm btn-ink">
            Return to Studio
          </Link>
        </div>
      )}

      <LandingPageRenderer
        event={event}
        organization={organization}
        availability={availability}
        registrationSlot={
          <DynamicRegistrationForm
            event={event}
            availability={availability}
            onSubmitSuccess={(result) => {
              navigate(`/event/${slug}/confirmation/${result.registration.registrationId}`, {
                state: {
                  registration: result.registration,
                  event,
                  qrDataUrl: result.qrDataUrl,
                  emailStatus: result.emailStatus,
                },
              });
            }}
          />
        }
      />
    </main>
  );
}
