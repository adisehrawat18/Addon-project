import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  ExternalLink,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ImageUploadField } from '../components/ImageUploadField.jsx';
import { ModalDialog } from '../components/ModalDialog.jsx';
import { ThemeCustomizer } from '../components/builder/ThemeCustomizer.jsx';
import { SectionListEditor } from '../components/builder/SectionListEditor.jsx';
import { FormBuilderEditor } from '../components/builder/FormBuilderEditor.jsx';
import { TicketTierEditor } from '../components/builder/TicketTierEditor.jsx';
import { LandingPageRenderer } from '../components/builder/LandingPageRenderer.jsx';

const STEPS = [
  { id: 'details', label: '1. Details & Media' },
  { id: 'builder', label: '2. Landing Page' },
  { id: 'form', label: '3. Form Lab' },
  { id: 'tickets', label: '4. Tickets & Capacity' },
  { id: 'publish', label: '5. Preview & Publish' },
];

function createEmptyEventDraft(org) {
  const defaultDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  return {
    name: '',
    slug: '',
    description: '',
    category: 'Conference',
    date: defaultDate,
    endDate: defaultDate,
    startTime: '10:00',
    endTime: '17:00',
    mode: 'offline',
    venue: {
      name: '',
      address: '',
      city: '',
      mapUrl: '',
      directions: '',
      onlinePlatform: '',
      onlineLink: '',
    },
    organizerDetails: {
      displayName: org?.name || '',
      tagline: '',
      bio: org?.description || '',
    },
    contactInfo: {
      email: org?.email || '',
      phone: org?.phone || '',
      website: '',
    },
    media: {
      bannerUrl: '',
      logoUrl: org?.logoUrl || '',
      galleryUrls: [],
      promoVideoUrl: '',
    },
    landingPage: {
      template: 'swiss-grid',
      theme: {
        primaryColor: '#FF3B1D',
        accentColor: '#D4F534',
        backgroundColor: '#F4F1EA',
        surfaceColor: '#FAF8F3',
        textColor: '#111111',
        fontPairing: 'editorial-sans',
        heroLayout: 'split',
      },
      hero: {
        eyebrow: 'FREE COMMUNITY EDITION',
        heading: '',
        subheading: '',
        ctaText: 'Claim Free Pass',
        highlights: [
          { label: 'Format', value: 'Live Event' },
          { label: 'Pass Cost', value: '100% Free' },
        ],
      },
      sections: [
        {
          id: 'sec-about',
          type: 'about',
          title: 'About the Event',
          subtitle: 'What to expect',
          enabled: true,
          data: { body: '', highlights: ['Free registration with QR pass'], showGallery: true, showVideo: true },
        },
        {
          id: 'sec-schedule',
          type: 'schedule',
          title: 'Event Schedule',
          subtitle: 'Session timetable',
          enabled: true,
          data: {
            items: [
              { id: 'sch-1', time: '10:00 AM', title: 'Opening Session', track: 'Main Hall', speaker: 'Host Team', description: '' },
            ],
          },
        },
        {
          id: 'sec-speakers',
          type: 'speakers',
          title: 'Speakers & Guests',
          subtitle: 'Featured voices',
          enabled: true,
          data: { items: [] },
        },
        {
          id: 'sec-sponsors',
          type: 'sponsors',
          title: 'Sponsors',
          subtitle: 'Community partners',
          enabled: true,
          data: { items: [] },
        },
        {
          id: 'sec-venue',
          type: 'venue',
          title: 'Venue Details',
          subtitle: 'Location & arrival info',
          enabled: true,
          data: { notes: '', landmarks: '', accessibilityInfo: '' },
        },
        {
          id: 'sec-faqs',
          type: 'faqs',
          title: 'FAQs',
          subtitle: 'Frequently asked questions',
          enabled: true,
          data: {
            items: [
              { id: 'faq-1', question: 'Is entry free?', answer: 'Yes, all pass categories are free.' },
            ],
          },
        },
        {
          id: 'sec-contact',
          type: 'contact',
          title: 'Contact Information',
          subtitle: 'Reach out to organizers',
          enabled: true,
          data: { note: '', supportHours: '10:00 AM – 6:00 PM IST' },
        },
      ],
    },
    formFields: [
      { id: 'fld-full-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true, placeholder: 'Your full name', helperText: '', options: [], validation: {} },
      { id: 'fld-email', label: 'Email Address', name: 'email', type: 'email', required: true, placeholder: 'you@example.com', helperText: 'Pass confirmation sent here.', options: [], validation: {} },
      { id: 'fld-phone', label: 'Phone Number', name: 'phone', type: 'phone', required: true, placeholder: '+91 98765 43210', helperText: '', options: [], validation: {} },
    ],
    ticketCategories: [
      { name: 'General Admission', description: 'Standard free attendee pass', badge: 'FREE PASS', quantity: 100, registeredCount: 0, perks: ['Full event access', 'QR pass'] },
      { name: 'Student Pass', description: 'For college & university students', badge: 'STUDENT', quantity: 50, registeredCount: 0, perks: ['Full event access'] },
    ],
    maxRegistrations: 150,
    registrationStartDate: new Date().toISOString(),
    registrationEndDate: defaultDate,
    status: 'draft',
  };
}

export function EventStudioPage() {
  const { eventId } = useParams();
  const isNew = !eventId || eventId === 'new';

  const { organization, loadingOrg } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('details');
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [splitPreview, setSplitPreview] = useState(true);
  const [previewDevice, setPreviewDevice] = useState('desktop');

  useEffect(() => {
    document.title = isNew ? 'Create Event | StagePress Studio' : 'Event Studio | StagePress';
    if (!loadingOrg && !organization) {
      navigate('/login', { replace: true });
      return;
    }
    if (!organization) return;

    if (isNew) {
      setEventData(createEmptyEventDraft(organization));
      setLoading(false);
    } else {
      setLoading(true);
      apiRequest(`/api/events/${eventId}`)
        .then((res) => setEventData(res.event))
        .catch((err) => {
          notify(err.message || 'Unable to load event.', 'error');
          navigate('/dashboard');
        })
        .finally(() => setLoading(false));
    }
  }, [eventId, isNew, organization, loadingOrg, navigate, notify]);

  const handleSave = async (silent = false) => {
    if (!eventData) return null;
    if (!eventData.name?.trim()) {
      notify('Please enter an Event Name in Step 1 before saving.', 'error');
      setStep('details');
      return null;
    }
    if (!eventData.description?.trim()) {
      notify('Please enter an Event Description in Step 1 before saving.', 'error');
      setStep('details');
      return null;
    }

    setSaving(true);
    try {
      let saved;
      if (isNew) {
        const res = await apiRequest('/api/events', { method: 'POST', body: eventData });
        saved = res.event;
        setEventData(saved);
        if (!silent) notify('Event draft created! Continue customizing or publish.', 'success');
        navigate(`/studio/${saved._id}`, { replace: true });
      } else {
        const res = await apiRequest(`/api/events/${eventData._id}`, {
          method: 'PUT',
          body: eventData,
        });
        saved = res.event;
        setEventData(saved);
        if (!silent) notify('Event changes saved.', 'success');
      }
      return saved;
    } catch (err) {
      notify(err.message || 'Failed to save event.', 'error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (action) => {
    const saved = await handleSave(true);
    const targetId = saved?._id || eventData?._id;
    if (!targetId) return;

    try {
      const res = await apiRequest(`/api/events/${targetId}/status`, {
        method: 'PATCH',
        body: { action },
      });
      setEventData(res.event);
      notify(
        res.event.status === 'published'
          ? 'Event is now LIVE! Public link is active.'
          : `Event status updated to ${res.event.status}.`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'Failed to update status.', 'error');
    }
  };

  const toDateInput = (d) => {
    if (!d) return '';
    try {
      return new Date(d).toISOString().slice(0, 10);
    } catch {
      return '';
    }
  };

  if (loadingOrg || loading || !eventData) {
    return (
      <main id="main-content" tabIndex={-1} className="sp-container" style={{ paddingBlock: '2.5rem' }}>
        <div className="sp-skeleton" style={{ blockSize: '420px' }} />
      </main>
    );
  }

  const previewMaxWidth =
    previewDevice === 'mobile' ? '390px' : previewDevice === 'tablet' ? '768px' : '100%';

  return (
    <main id="main-content" tabIndex={-1} style={{ paddingBlock: '1.5rem 4rem' }}>
      <div className="sp-container">
        {/* Studio Top Control Bar */}
        <div
          className="press-card"
          style={{
            padding: '1rem 1.25rem',
            marginBlockEnd: '1.25rem',
            background: 'var(--bg-pure)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.85rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <Link to="/dashboard" className="btn btn-sm">
              <ArrowLeft size={14} aria-hidden="true" />
              Dashboard
            </Link>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className={`stamp stamp-${eventData.status || 'draft'}`}>
                  {(eventData.status || 'draft').replace('_', ' ')}
                </span>
                {eventData.slug && (
                  <code className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    /event/{eventData.slug}
                  </code>
                )}
              </div>
              <h1 className="font-display" style={{ margin: '0.15rem 0 0', fontSize: '1.35rem' }}>
                {eventData.name || 'Untitled New Event'}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSplitPreview((v) => !v)}
            >
              <Eye size={14} aria-hidden="true" />
              {splitPreview ? 'Hide Live Pane' : 'Show Live Pane'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setPreviewOpen(true)}
            >
              Full Preview
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ink"
              disabled={saving}
              onClick={() => handleSave(false)}
            >
              <Save size={14} aria-hidden="true" />
              {saving ? 'Saving...' : isNew ? 'Save Draft' : 'Save Changes'}
            </button>
            {eventData.status !== 'published' ? (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                disabled={saving}
                onClick={() => handleStatusChange('publish')}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                Publish Live
              </button>
            ) : (
              <Link to={`/event/${eventData.slug}`} className="btn btn-sm btn-lime">
                <ExternalLink size={14} aria-hidden="true" />
                View Live
              </Link>
            )}
          </div>
        </div>

        {/* Step Navigation */}
        <nav
          aria-label="Event creation steps"
          style={{
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap',
            marginBlockEnd: '1.25rem',
          }}
        >
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`btn btn-sm ${step === s.id ? 'btn-primary' : ''}`}
              aria-current={step === s.id ? 'step' : undefined}
              onClick={() => setStep(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Studio Workspace Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: splitPreview
              ? 'repeat(auto-fit, minmax(min(430px, 100%), 1fr))'
              : '1fr',
            gap: '1.25rem',
            alignItems: 'start',
          }}
        >
          {/* Left Editor Panel */}
          <section className="press-card" style={{ padding: '1.35rem', background: 'var(--bg-sheet)' }}>
            {step === 'details' && (
              <div style={{ display: 'grid', gap: '1.1rem' }}>
                <h2 className="font-display" style={{ margin: 0, fontSize: '1.4rem' }}>
                  Event Basics, Schedule &amp; Media
                </h2>

                <div className="sp-grid-2">
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-name">Event Name *</label>
                    <input
                      id="ev-name"
                      type="text"
                      className="sp-input"
                      required
                      value={eventData.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setEventData((prev) => ({
                          ...prev,
                          name,
                          landingPage: {
                            ...prev.landingPage,
                            hero: {
                              ...prev.landingPage.hero,
                              heading:
                                !prev.landingPage.hero.heading ||
                                prev.landingPage.hero.heading === prev.name
                                  ? name
                                  : prev.landingPage.hero.heading,
                            },
                          },
                        }));
                      }}
                      placeholder="e.g. TechFest 2027"
                    />
                  </div>

                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-slug">Public URL Slug</label>
                    <input
                      id="ev-slug"
                      type="text"
                      className="sp-input font-mono"
                      value={eventData.slug}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                        })
                      }
                      placeholder="auto-generated-from-name"
                    />
                  </div>
                </div>

                <div className="sp-grid-2">
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-cat">Category</label>
                    <select
                      id="ev-cat"
                      className="sp-select"
                      value={eventData.category}
                      onChange={(e) => setEventData({ ...eventData, category: e.target.value })}
                    >
                      {['Conference', 'Hackathon', 'Workshop', 'Cultural Fest', 'Meetup', 'Summit', 'Webinar', 'Sports', 'Other'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-mode">Event Format</label>
                    <select
                      id="ev-mode"
                      className="sp-select"
                      value={eventData.mode}
                      onChange={(e) => setEventData({ ...eventData, mode: e.target.value })}
                    >
                      <option value="offline">Offline (In-Person)</option>
                      <option value="online">Online (Virtual)</option>
                      <option value="hybrid">Hybrid (In-Person + Stream)</option>
                    </select>
                  </div>
                </div>

                <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor="ev-desc">Event Description *</label>
                  <textarea
                    id="ev-desc"
                    className="sp-textarea"
                    required
                    value={eventData.description}
                    onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                    placeholder="Describe what participants will experience..."
                  />
                </div>

                <div className="sp-grid-4">
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-date">Start Date *</label>
                    <input
                      id="ev-date"
                      type="date"
                      className="sp-input"
                      value={toDateInput(eventData.date)}
                      onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
                    />
                  </div>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-enddate">End Date</label>
                    <input
                      id="ev-enddate"
                      type="date"
                      className="sp-input"
                      value={toDateInput(eventData.endDate)}
                      onChange={(e) => setEventData({ ...eventData, endDate: e.target.value })}
                    />
                  </div>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-start">Start Time *</label>
                    <input
                      id="ev-start"
                      type="time"
                      className="sp-input"
                      value={eventData.startTime}
                      onChange={(e) => setEventData({ ...eventData, startTime: e.target.value })}
                    />
                  </div>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor="ev-end">End Time *</label>
                    <input
                      id="ev-end"
                      type="time"
                      className="sp-input"
                      value={eventData.endTime}
                      onChange={(e) => setEventData({ ...eventData, endTime: e.target.value })}
                    />
                  </div>
                </div>

                {eventData.mode !== 'online' && (
                  <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
                    <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>VENUE LOCATION</div>
                    <div className="sp-grid-3">
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="Venue Name"
                        value={eventData.venue?.name || ''}
                        onChange={(e) =>
                          setEventData({ ...eventData, venue: { ...eventData.venue, name: e.target.value } })
                        }
                      />
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="Street Address"
                        value={eventData.venue?.address || ''}
                        onChange={(e) =>
                          setEventData({ ...eventData, venue: { ...eventData.venue, address: e.target.value } })
                        }
                      />
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="City"
                        value={eventData.venue?.city || ''}
                        onChange={(e) =>
                          setEventData({ ...eventData, venue: { ...eventData.venue, city: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                )}

                {eventData.mode !== 'offline' && (
                  <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
                    <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>ONLINE STREAM DETAILS</div>
                    <div className="sp-grid-2">
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="Platform (e.g. Zoom / StagePress Live)"
                        value={eventData.venue?.onlinePlatform || ''}
                        onChange={(e) =>
                          setEventData({ ...eventData, venue: { ...eventData.venue, onlinePlatform: e.target.value } })
                        }
                      />
                      <input
                        type="url"
                        className="sp-input"
                        placeholder="Stream Join URL"
                        value={eventData.venue?.onlineLink || ''}
                        onChange={(e) =>
                          setEventData({ ...eventData, venue: { ...eventData.venue, onlineLink: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                )}

                <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
                  <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>ORGANIZER &amp; CONTACT INFO</div>
                  <div className="sp-grid-2">
                    <input
                      type="text"
                      className="sp-input"
                      placeholder="Organizer Display Name"
                      value={eventData.organizerDetails?.displayName || ''}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          organizerDetails: { ...eventData.organizerDetails, displayName: e.target.value },
                        })
                      }
                    />
                    <input
                      type="email"
                      className="sp-input"
                      placeholder="Contact Email"
                      value={eventData.contactInfo?.email || ''}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          contactInfo: { ...eventData.contactInfo, email: e.target.value },
                        })
                      }
                    />
                    <input
                      type="tel"
                      className="sp-input"
                      placeholder="Contact Phone"
                      value={eventData.contactInfo?.phone || ''}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          contactInfo: { ...eventData.contactInfo, phone: e.target.value },
                        })
                      }
                    />
                    <input
                      type="url"
                      className="sp-input"
                      placeholder="Website URL"
                      value={eventData.contactInfo?.website || ''}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          contactInfo: { ...eventData.contactInfo, website: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
                  <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>MEDIA &amp; BONUS GALLERY / VIDEO</div>
                  <div className="sp-grid-2">
                    <ImageUploadField
                      label="Event Banner Image"
                      value={eventData.media?.bannerUrl || ''}
                      onChange={(bannerUrl) =>
                        setEventData({ ...eventData, media: { ...eventData.media, bannerUrl } })
                      }
                    />
                    <ImageUploadField
                      label="Event Logo"
                      value={eventData.media?.logoUrl || ''}
                      onChange={(logoUrl) =>
                        setEventData({ ...eventData, media: { ...eventData.media, logoUrl } })
                      }
                    />
                  </div>

                  <div className="sp-field">
                    <label className="sp-label" htmlFor="ev-promo-video">Promotional Video Link (YouTube / Vimeo / MP4 — Bonus)</label>
                    <input
                      id="ev-promo-video"
                      type="url"
                      className="sp-input"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={eventData.media?.promoVideoUrl || ''}
                      onChange={(e) =>
                        setEventData({
                          ...eventData,
                          media: { ...eventData.media, promoVideoUrl: e.target.value },
                        })
                      }
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <strong style={{ fontSize: '0.88rem' }}>Additional Gallery Images (Bonus)</strong>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          setEventData({
                            ...eventData,
                            media: {
                              ...eventData.media,
                              galleryUrls: [...(eventData.media?.galleryUrls || []), ''],
                            },
                          })
                        }
                      >
                        <Plus size={13} aria-hidden="true" /> Add Gallery Image
                      </button>
                    </div>
                    {(eventData.media?.galleryUrls || []).map((gUrl, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div style={{ flex: 1 }}>
                          <ImageUploadField
                            label={`Gallery Photo #${idx + 1}`}
                            value={gUrl}
                            onChange={(val) => {
                              const next = [...(eventData.media?.galleryUrls || [])];
                              next[idx] = val;
                              setEventData({
                                ...eventData,
                                media: { ...eventData.media, galleryUrls: next },
                              });
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          style={{ marginTop: '1.8rem' }}
                          onClick={() =>
                            setEventData({
                              ...eventData,
                              media: {
                                ...eventData.media,
                                galleryUrls: (eventData.media?.galleryUrls || []).filter((_, i) => i !== idx),
                              },
                            })
                          }
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 'builder' && (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <h2 className="font-display" style={{ margin: 0, fontSize: '1.4rem' }}>
                  Landing Page Architect
                </h2>
                <ThemeCustomizer
                  landingPage={eventData.landingPage}
                  onChange={(landingPage) => setEventData({ ...eventData, landingPage })}
                />
                <div style={{ borderBlockStart: '1.5px solid var(--border-ink)', paddingTop: '1.25rem' }}>
                  <h3 className="font-display" style={{ margin: '0 0 0.75rem', fontSize: '1.2rem' }}>
                    Modular Page Sections (Add, Edit &amp; Reorder)
                  </h3>
                  <SectionListEditor
                    sections={eventData.landingPage?.sections || []}
                    onChange={(sections) =>
                      setEventData({
                        ...eventData,
                        landingPage: { ...eventData.landingPage, sections },
                      })
                    }
                  />
                </div>
              </div>
            )}

            {step === 'form' && (
              <div>
                <h2 className="font-display" style={{ margin: '0 0 0.4rem', fontSize: '1.4rem' }}>
                  Dynamic Registration Form Lab
                </h2>
                <p style={{ margin: '0 0 1.15rem', color: 'var(--ink-muted)' }}>
                  Define exactly what participant details to collect. All fields automatically render and validate on your public landing page.
                </p>
                <FormBuilderEditor
                  formFields={eventData.formFields || []}
                  onChange={(formFields) => setEventData({ ...eventData, formFields })}
                />
              </div>
            )}

            {step === 'tickets' && (
              <div>
                <h2 className="font-display" style={{ margin: '0 0 0.4rem', fontSize: '1.4rem' }}>
                  Ticket Categories &amp; Capacity Controls
                </h2>
                <p style={{ margin: '0 0 1.15rem', color: 'var(--ink-muted)' }}>
                  All passes are free. Configure ticket tiers, seat quantities, total capacity limit, and registration dates.
                </p>
                <TicketTierEditor
                  ticketCategories={eventData.ticketCategories || []}
                  maxRegistrations={eventData.maxRegistrations}
                  registrationStartDate={eventData.registrationStartDate}
                  registrationEndDate={eventData.registrationEndDate}
                  onChangeCategories={(ticketCategories) =>
                    setEventData({ ...eventData, ticketCategories })
                  }
                  onChangeMeta={(key, val) => setEventData({ ...eventData, [key]: val })}
                />
              </div>
            )}

            {step === 'publish' && (
              <div style={{ display: 'grid', gap: '1.15rem' }}>
                <h2 className="font-display" style={{ margin: 0, fontSize: '1.4rem' }}>
                  Review, Preview &amp; Publish
                </h2>

                <div className="press-card-flat" style={{ padding: '1.15rem', background: 'var(--bg-pure)' }}>
                  <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>UNIQUE PUBLIC URL</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <code className="font-mono" style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                      {window.location.origin}/event/{eventData.slug || '(saved-slug)'}
                    </code>
                    {eventData.slug && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={async () => {
                          await navigator.clipboard.writeText(`${window.location.origin}/event/${eventData.slug}`);
                          notify('Public link copied!', 'success');
                        }}
                      >
                        <Copy size={14} aria-hidden="true" /> Copy URL
                      </button>
                    )}
                  </div>
                </div>

                <div className="sp-grid-2">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setPreviewOpen(true)}
                  >
                    <Eye size={16} aria-hidden="true" /> Open Full-Screen Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-ink"
                    disabled={saving}
                    onClick={() => handleSave(false)}
                  >
                    <Save size={16} aria-hidden="true" /> Save Changes as Draft
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {eventData.status !== 'published' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      disabled={saving}
                      onClick={() => handleStatusChange('publish')}
                    >
                      <CheckCircle2 size={17} aria-hidden="true" />
                      Publish Public Landing Page
                    </button>
                  )}
                  {eventData.status === 'published' && (
                    <>
                      <button
                        type="button"
                        className="btn"
                        disabled={saving}
                        onClick={() => handleStatusChange('unpublish')}
                      >
                        Unpublish to Draft
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={saving}
                        onClick={() => handleStatusChange('close')}
                      >
                        Close Registrations
                      </button>
                      <Link to={`/event/${eventData.slug}`} className="btn btn-lime">
                        <ExternalLink size={16} aria-hidden="true" /> Open Live Event Page
                      </Link>
                    </>
                  )}
                  {eventData._id && (
                    <Link to={`/events/${eventData._id}/manage`} className="btn btn-cobalt">
                      Go to Participant Dashboard →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Step Footer Navigation */}
            <div
              style={{
                marginTop: '1.75rem',
                paddingTop: '1rem',
                borderBlockStart: '1.5px solid var(--border-ink)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                className="btn btn-sm"
                disabled={step === STEPS[0].id}
                onClick={() => {
                  const idx = STEPS.findIndex((s) => s.id === step);
                  if (idx > 0) setStep(STEPS[idx - 1].id);
                }}
              >
                ← Previous Step
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ink"
                disabled={step === STEPS[STEPS.length - 1].id}
                onClick={() => {
                  const idx = STEPS.findIndex((s) => s.id === step);
                  if (idx < STEPS.length - 1) setStep(STEPS[idx + 1].id);
                }}
              >
                Next Step →
              </button>
            </div>
          </section>

          {/* Right Live Preview Pane */}
          {splitPreview && (
            <aside className="press-card" style={{ background: 'var(--bg-pure)', overflow: 'hidden', position: 'sticky', top: '76px' }}>
              <div
                style={{
                  padding: '0.65rem 1rem',
                  borderBlockEnd: '1.5px solid var(--border-ink)',
                  background: 'var(--bg-ink)',
                  color: 'var(--bg-paper)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-lime)' }}>
                  LIVE PAGE PREVIEW
                </span>
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${previewDevice === 'desktop' ? 'btn-lime' : ''}`}
                    onClick={() => setPreviewDevice('desktop')}
                    aria-label="Desktop preview width"
                  >
                    <Monitor size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${previewDevice === 'tablet' ? 'btn-lime' : ''}`}
                    onClick={() => setPreviewDevice('tablet')}
                    aria-label="Tablet preview width"
                  >
                    <Tablet size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${previewDevice === 'mobile' ? 'btn-lime' : ''}`}
                    onClick={() => setPreviewDevice('mobile')}
                    aria-label="Mobile preview width"
                  >
                    <Smartphone size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                style={{
                  maxBlockSize: '74dvh',
                  overflowY: 'auto',
                  padding: previewDevice === 'desktop' ? 0 : '1rem',
                  background: '#e5e0d5',
                }}
              >
                <div
                  style={{
                    maxInlineSize: previewMaxWidth,
                    marginInline: 'auto',
                    border: previewDevice === 'desktop' ? 'none' : '2px solid var(--border-ink)',
                    boxShadow: previewDevice === 'desktop' ? 'none' : 'var(--shadow-press)',
                  }}
                >
                  <LandingPageRenderer
                    event={eventData}
                    organization={organization}
                    isPreview
                  />
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Fullscreen Preview Dialog */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Landing Page Preview — ${eventData.name || 'Draft Event'}`}
        wide
      >
        <LandingPageRenderer event={eventData} organization={organization} isPreview />
      </ModalDialog>
    </main>
  );
}
