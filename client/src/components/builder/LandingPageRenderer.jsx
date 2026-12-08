import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { formatEventDate, safeHref } from '../../api/client.js';

function getEmbedVideoUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.searchParams.get('v')}` };
    }
    if (u.hostname === 'youtu.be' && u.pathname.length > 1) {
      return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` };
    }
    if (u.hostname.includes('vimeo.com') && u.pathname.length > 1) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
    }
    if (rawUrl.match(/\.(mp4|webm|ogg)(\?|$)/i)) {
      return { type: 'video', src: rawUrl };
    }
  } catch {
    return null;
  }
  return null;
}

function getTemplatePalette(landingPage = {}) {
  const template = landingPage.template || 'swiss-grid';
  const custom = landingPage.theme || {};

  if (template === 'obsidian-stage') {
    return {
      template,
      bg: custom.backgroundColor || '#121316',
      surface: custom.surfaceColor || '#1B1D22',
      ink: custom.textColor || '#F4F1EA',
      muted: '#B5B0A5',
      border: '#343741',
      primary: custom.primaryColor || '#D4F534',
      primaryInk: '#111111',
      accent: custom.accentColor || '#FF3B1D',
      isDark: true,
    };
  }

  if (template === 'atelier-serif') {
    return {
      template,
      bg: custom.backgroundColor || '#F7F3EB',
      surface: custom.surfaceColor || '#FFFFFF',
      ink: custom.textColor || '#171717',
      muted: '#5A554C',
      border: '#171717',
      primary: custom.primaryColor || '#1B4BFF',
      primaryInk: '#FFFFFF',
      accent: custom.accentColor || '#D4F534',
      isDark: false,
    };
  }

  // swiss-grid default
  return {
    template,
    bg: custom.backgroundColor || '#F4F1EA',
    surface: custom.surfaceColor || '#FAF8F3',
    ink: custom.textColor || '#111111',
    muted: '#4B4842',
    border: '#111111',
    primary: custom.primaryColor || '#FF3B1D',
    primaryInk: '#FFFFFF',
    accent: custom.accentColor || '#D4F534',
    isDark: false,
  };
}

function getHeadingFont(fontPairing) {
  if (fontPairing === 'atelier-serif') return 'var(--font-serif)';
  if (fontPairing === 'tech-mono') return 'var(--font-mono)';
  return 'var(--font-display)';
}

function FaqAccordion({ items, palette }) {
  const [openId, setOpenId] = useState(items[0]?.id || null);

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        return (
          <div
            key={item.id}
            style={{
              border: `1.5px solid ${palette.border}`,
              background: palette.surface,
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                style={{
                  inlineSize: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem 1.15rem',
                  background: 'transparent',
                  border: 'none',
                  color: palette.ink,
                  fontWeight: 700,
                  textAlign: 'start',
                  cursor: 'pointer',
                  minBlockSize: '48px',
                }}
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  style={{
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s ease',
                    flexShrink: 0,
                  }}
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                style={{
                  padding: '0 1.15rem 1.1rem',
                  color: palette.muted,
                  borderBlockStart: `1px solid ${palette.isDark ? '#2A2D36' : '#E2DDD2'}`,
                  paddingBlockStart: '0.85rem',
                }}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function LandingPageRenderer({
  event,
  organization,
  availability,
  registrationSlot = null,
  isPreview = false,
}) {
  const lp = event?.landingPage || {};
  const palette = getTemplatePalette(lp);
  const headingFont = getHeadingFont(lp.theme?.fontPairing);
  const heroLayout = lp.theme?.heroLayout || 'split';
  const hero = lp.hero || {};
  const enabledSections = (lp.sections || []).filter((s) => s.enabled !== false);
  const embedVideo = getEmbedVideoUrl(event?.media?.promoVideoUrl);
  const galleryUrls = (event?.media?.galleryUrls || []).filter(Boolean);

  const totalSeatsRemaining =
    availability?.totalSeatsRemaining ??
    Math.max(0, (event?.maxRegistrations || 0) - (event?.totalRegistrations || 0));

  const renderSection = (sec) => {
    switch (sec.type) {
      case 'about': {
        const data = sec.data || {};
        return (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <p style={{ margin: 0, fontSize: '1.08rem', lineHeight: 1.7, color: palette.ink, maxInlineSize: '72ch' }}>
              {data.body || event.description}
            </p>

            {Array.isArray(data.highlights) && data.highlights.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                {data.highlights.filter(Boolean).map((hl, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '0.45rem 0.85rem',
                      border: `1.5px solid ${palette.border}`,
                      background: palette.surface,
                      fontWeight: 600,
                      fontSize: '0.88rem',
                    }}
                  >
                    ✦ {hl}
                  </span>
                ))}
              </div>
            )}

            {data.showVideo !== false && embedVideo && (
              <div style={{ border: `1.5px solid ${palette.border}`, background: '#000', padding: '0.5rem' }}>
                <div className="eyebrow" style={{ color: '#fff', padding: '0.35rem 0.5rem 0.65rem' }}>
                  <PlayCircle size={14} aria-hidden="true" /> EVENT PROMO REEL
                </div>
                {embedVideo.type === 'iframe' ? (
                  <iframe
                    title={`${event.name} Promotional Video`}
                    src={embedVideo.src}
                    allow="fullscreen"
                    style={{ inlineSize: '100%', aspectRatio: '16 / 9', border: 0 }}
                  />
                ) : (
                  <video controls src={embedVideo.src} style={{ inlineSize: '100%', aspectRatio: '16 / 9' }} />
                )}
              </div>
            )}

            {data.showGallery !== false && galleryUrls.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '0.9rem',
                }}
              >
                {galleryUrls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`${event.name} gallery ${idx + 1}`}
                    style={{
                      inlineSize: '100%',
                      blockSize: '180px',
                      objectFit: 'cover',
                      border: `1.5px solid ${palette.border}`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'schedule': {
        const items = sec.data?.items || [];
        return (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))',
                  gap: '0.65rem 1rem',
                  padding: '1rem 1.15rem',
                  border: `1.5px solid ${palette.border}`,
                  background: palette.surface,
                }}
              >
                <div>
                  <div className="mono-num" style={{ fontWeight: 700, color: palette.primary }}>
                    {item.time}
                  </div>
                  {item.track && (
                    <div className="font-mono" style={{ fontSize: '0.75rem', color: palette.muted, marginTop: '0.2rem' }}>
                      {item.track}
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.08rem', fontFamily: headingFont }}>
                    {item.title}
                  </h3>
                  {item.speaker && (
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem', color: palette.muted }}>
                      With {item.speaker}
                    </div>
                  )}
                  {item.description && (
                    <p style={{ margin: 0, fontSize: '0.92rem', color: palette.muted }}>{item.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'speakers': {
        const items = sec.data?.items || [];
        return (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem',
            }}
          >
            {items.map((spk, idx) => (
              <article
                key={spk.id || idx}
                style={{
                  border: `1.5px solid ${palette.border}`,
                  background: palette.surface,
                  padding: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  {spk.avatarUrl ? (
                    <img
                      src={spk.avatarUrl}
                      alt={spk.name}
                      style={{
                        inlineSize: '56px',
                        blockSize: '56px',
                        objectFit: 'cover',
                        border: `1.5px solid ${palette.border}`,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        inlineSize: '56px',
                        blockSize: '56px',
                        background: palette.primary,
                        color: palette.primaryInk,
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 800,
                        fontSize: '1.1rem',
                        border: `1.5px solid ${palette.border}`,
                        flexShrink: 0,
                      }}
                    >
                      {(spk.name || 'SP').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.08rem', fontFamily: headingFont }}>{spk.name}</h3>
                    <div style={{ fontSize: '0.84rem', color: palette.muted }}>
                      {[spk.role, spk.company].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </div>
                {spk.topic && (
                  <div
                    style={{
                      padding: '0.45rem 0.65rem',
                      borderInlineStart: `3px solid ${palette.primary}`,
                      background: palette.bg,
                      fontSize: '0.86rem',
                      fontWeight: 700,
                    }}
                  >
                    {spk.topic}
                  </div>
                )}
                {spk.bio && <p style={{ margin: 0, fontSize: '0.88rem', color: palette.muted }}>{spk.bio}</p>}
              </article>
            ))}
          </div>
        );
      }

      case 'sponsors': {
        const items = sec.data?.items || [];
        return (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
            }}
          >
            {items.map((spn, idx) => {
              const link = safeHref(spn.website);
              return (
                <div
                  key={spn.id || idx}
                  style={{
                    border: `1.5px solid ${palette.border}`,
                    background: palette.surface,
                    padding: '1.1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                  }}
                >
                  <div>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.7rem',
                        textTransform: 'uppercase',
                        color: palette.primary,
                        fontWeight: 700,
                      }}
                    >
                      {spn.tier || 'Partner'}
                    </span>
                    {spn.logoUrl && (
                      <img
                        src={spn.logoUrl}
                        alt={spn.name}
                        style={{ maxBlockSize: '46px', marginBlock: '0.5rem', objectFit: 'contain' }}
                      />
                    )}
                    <h3 style={{ margin: '0.25rem 0 0', fontSize: '1.08rem', fontFamily: headingFont }}>
                      {spn.name}
                    </h3>
                  </div>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: palette.ink, fontSize: '0.84rem', fontWeight: 700 }}
                    >
                      Visit website ↗
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'venue': {
        const data = sec.data || {};
        const mapHref = safeHref(event.venue?.mapUrl);
        return (
          <div
            style={{
              border: `1.5px solid ${palette.border}`,
              background: palette.surface,
              padding: '1.35rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.25rem',
            }}
          >
            <div>
              <div className="eyebrow" style={{ color: palette.primary, marginBottom: '0.4rem' }}>
                <MapPin size={14} aria-hidden="true" /> LOCATION &amp; FORMAT
              </div>
              {event.mode !== 'online' && (
                <>
                  <h3 style={{ margin: '0 0 0.35rem', fontFamily: headingFont, fontSize: '1.2rem' }}>
                    {event.venue?.name || 'Venue To Be Announced'}
                  </h3>
                  <p style={{ margin: '0 0 0.75rem', color: palette.muted }}>
                    {[event.venue?.address, event.venue?.city].filter(Boolean).join(', ')}
                  </p>
                  {mapHref && (
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                      style={{ background: palette.bg, color: palette.ink, borderColor: palette.border }}
                    >
                      Open Map Directions ↗
                    </a>
                  )}
                </>
              )}
              {event.mode !== 'offline' && (
                <div style={{ marginTop: event.mode === 'hybrid' ? '1rem' : 0 }}>
                  <div style={{ fontWeight: 700 }}>
                    <Globe size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginInlineEnd: '5px' }} />
                    Online Platform: {event.venue?.onlinePlatform || 'Virtual Stage'}
                  </div>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: palette.muted }}>
                    Join link is delivered with your registration pass.
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gap: '0.65rem', fontSize: '0.92rem' }}>
              {data.notes && (
                <div>
                  <strong>Arrival Notes:</strong> <span style={{ color: palette.muted }}>{data.notes}</span>
                </div>
              )}
              {data.landmarks && (
                <div>
                  <strong>Landmarks:</strong> <span style={{ color: palette.muted }}>{data.landmarks}</span>
                </div>
              )}
              {data.accessibilityInfo && (
                <div>
                  <strong>Accessibility:</strong> <span style={{ color: palette.muted }}>{data.accessibilityInfo}</span>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'faqs': {
        const items = sec.data?.items || [];
        return <FaqAccordion items={items} palette={palette} />;
      }

      case 'contact': {
        const data = sec.data || {};
        return (
          <div
            style={{
              border: `1.5px solid ${palette.border}`,
              background: palette.surface,
              padding: '1.35rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 0.35rem', fontFamily: headingFont }}>
                {event.organizerDetails?.displayName || organization?.name || 'Event Host'}
              </h3>
              <p style={{ margin: 0, color: palette.muted, fontSize: '0.92rem' }}>
                {data.note || event.organizerDetails?.bio || 'Reach out directly to our organizing team.'}
              </p>
              {data.supportHours && (
                <p className="font-mono" style={{ marginTop: '0.65rem', marginBottom: 0, fontSize: '0.78rem', color: palette.muted }}>
                  Hours: {data.supportHours}
                </p>
              )}
            </div>
            <div style={{ display: 'grid', gap: '0.5rem', alignContent: 'start' }}>
              {event.contactInfo?.email && (
                <a
                  href={`mailto:${event.contactInfo.email}`}
                  style={{ color: palette.ink, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Mail size={15} aria-hidden="true" /> {event.contactInfo.email}
                </a>
              )}
              {event.contactInfo?.phone && (
                <a
                  href={`tel:${event.contactInfo.phone}`}
                  style={{ color: palette.ink, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Phone size={15} aria-hidden="true" /> {event.contactInfo.phone}
                </a>
              )}
              {safeHref(event.contactInfo?.website) && (
                <a
                  href={safeHref(event.contactInfo.website)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: palette.ink, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Globe size={15} aria-hidden="true" /> Official Website ↗
                </a>
              )}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        color: palette.ink,
        minBlockSize: isPreview ? 'auto' : '100dvh',
      }}
    >
      {/* Top Event Strip */}
      <div
        style={{
          borderBlockEnd: `1.5px solid ${palette.border}`,
          paddingBlock: '0.75rem',
          background: palette.surface,
        }}
      >
        <div
          className="sp-container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {(event.media?.logoUrl || organization?.logoUrl) && (
              <img
                src={event.media?.logoUrl || organization?.logoUrl}
                alt={organization?.name || event.name}
                style={{
                  inlineSize: '34px',
                  blockSize: '34px',
                  objectFit: 'cover',
                  border: `1.5px solid ${palette.border}`,
                }}
              />
            )}
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              {event.organizerDetails?.displayName || organization?.name || 'Organizer'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span
              className="mono-num"
              style={{
                padding: '0.22rem 0.6rem',
                border: `1.5px solid ${palette.border}`,
                background: palette.accent,
                color: '#111111',
                fontSize: '0.76rem',
                fontWeight: 700,
              }}
            >
              {totalSeatsRemaining} SEATS LEFT
            </span>
            <a
              href="#register-pass"
              className="btn btn-sm"
              style={{
                background: palette.primary,
                color: palette.primaryInk,
                borderColor: palette.border,
              }}
            >
              {hero.ctaText || 'Claim Free Pass'}
            </a>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <header
        style={{
          borderBlockEnd: `2px solid ${palette.border}`,
          paddingBlock: 'clamp(2.25rem, 5vw, 4rem)',
        }}
      >
        <div className="sp-container">
          {heroLayout === 'poster' && event.media?.bannerUrl && (
            <img
              src={event.media.bannerUrl}
              alt={event.name}
              style={{
                inlineSize: '100%',
                maxBlockSize: '380px',
                objectFit: 'cover',
                border: `2px solid ${palette.border}`,
                marginBlockEnd: '1.75rem',
              }}
            />
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                heroLayout === 'split' ? 'repeat(auto-fit, minmax(min(290px, 100%), 1fr))' : '1fr',
              gap: '2rem',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                className="eyebrow"
                style={{
                  color: palette.primary,
                  marginBlockEnd: '0.75rem',
                }}
              >
                <Sparkles size={14} aria-hidden="true" />
                {hero.eyebrow || `${event.category} · ${event.mode.toUpperCase()}`}
              </div>

              <h1
                style={{
                  fontFamily: headingFont,
                  fontSize: 'clamp(2.2rem, 5vw, 3.9rem)',
                  lineHeight: 1.02,
                  margin: '0 0 1rem',
                  fontWeight: 800,
                }}
              >
                {hero.heading || event.name}
              </h1>

              <p
                style={{
                  fontSize: '1.12rem',
                  color: palette.muted,
                  maxInlineSize: '62ch',
                  margin: '0 0 1.5rem',
                }}
              >
                {hero.subheading || event.description}
              </p>

              {/* Key Date/Time/Venue Strip */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem 1.5rem',
                  padding: '0.9rem 1.1rem',
                  border: `1.5px solid ${palette.border}`,
                  background: palette.surface,
                  marginBlockEnd: '1.5rem',
                  fontSize: '0.92rem',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  <Calendar size={16} aria-hidden="true" style={{ color: palette.primary }} />
                  {formatEventDate(event.date, event.endDate)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  <Clock size={16} aria-hidden="true" style={{ color: palette.primary }} />
                  {event.startTime} – {event.endTime}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  <MapPin size={16} aria-hidden="true" style={{ color: palette.primary }} />
                  {event.mode === 'online'
                    ? event.venue?.onlinePlatform || 'Online Event'
                    : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <a
                  href="#register-pass"
                  className="btn"
                  style={{
                    background: palette.primary,
                    color: palette.primaryInk,
                    borderColor: palette.border,
                    boxShadow: `4px 4px 0 ${palette.border}`,
                  }}
                >
                  <Ticket size={17} aria-hidden="true" />
                  {hero.ctaText || 'Claim Free Pass'}
                </a>

                {(hero.highlights || []).map((hl, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '0.45rem 0.85rem',
                      border: `1.5px solid ${palette.border}`,
                      background: palette.surface,
                      fontSize: '0.84rem',
                    }}
                  >
                    <span style={{ color: palette.muted }}>{hl.label}: </span>
                    <strong>{hl.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            {heroLayout === 'split' && (
              <div
                style={{
                  border: `2px solid ${palette.border}`,
                  background: palette.surface,
                  boxShadow: `6px 6px 0 ${palette.border}`,
                  overflow: 'hidden',
                }}
              >
                {event.media?.bannerUrl ? (
                  <img
                    src={event.media.bannerUrl}
                    alt={event.name}
                    style={{ inlineSize: '100%', blockSize: '300px', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      padding: '2.25rem 1.75rem',
                      background: `linear-gradient(135deg, ${palette.primary}22, ${palette.accent}33)`,
                      minBlockSize: '260px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                      FREE PASS EDITION // {event.category.toUpperCase()}
                    </span>
                    <div style={{ fontFamily: headingFont, fontSize: '2rem', fontWeight: 800, lineHeight: 1.1 }}>
                      {event.name}
                    </div>
                    <div className="mono-num" style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                      {totalSeatsRemaining} / {event.maxRegistrations} SEATS AVAILABLE
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dynamic Ordered Sections */}
      <div className="sp-container" style={{ paddingBlock: '2.5rem', display: 'grid', gap: '3rem' }}>
        {enabledSections.map((sec, idx) => (
          <section
            key={sec.id || idx}
            style={{
              paddingBlockEnd: '2.5rem',
              borderBlockEnd: `1.5px solid ${palette.isDark ? '#2C2F38' : '#D5CFC2'}`,
            }}
          >
            <div style={{ marginBlockEnd: '1.25rem' }}>
              <span className="font-mono" style={{ fontSize: '0.74rem', color: palette.primary, fontWeight: 700 }}>
                0{idx + 1} // {sec.type.toUpperCase()}
              </span>
              <h2
                style={{
                  fontFamily: headingFont,
                  fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
                  margin: '0.2rem 0 0.25rem',
                  lineHeight: 1.1,
                }}
              >
                {sec.title}
              </h2>
              {sec.subtitle && (
                <p style={{ margin: 0, color: palette.muted, fontSize: '0.98rem' }}>{sec.subtitle}</p>
              )}
            </div>
            {renderSection(sec)}
          </section>
        ))}

        {/* Ticket & Registration Section */}
        <section id="register-pass" style={{ paddingBlock: '1rem 2.5rem' }}>
          <div style={{ marginBlockEnd: '1.25rem' }}>
            <span className="font-mono" style={{ fontSize: '0.76rem', color: palette.primary, fontWeight: 700 }}>
              PASS REGISTRATION // 100% FREE
            </span>
            <h2
              style={{
                fontFamily: headingFont,
                fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)',
                margin: '0.2rem 0 0.25rem',
              }}
            >
              Reserve Your Seat
            </h2>
            <p style={{ margin: 0, color: palette.muted }}>
              {availability?.availabilityReason || 'Choose a pass tier and complete the registration form below.'}
            </p>
          </div>

          {registrationSlot ? (
            registrationSlot
          ) : (
            <div
              style={{
                border: `1.5px solid ${palette.border}`,
                background: palette.surface,
                padding: '1.35rem',
              }}
            >
              <div className="sp-grid-3" style={{ marginBlockEnd: '1.25rem' }}>
                {(event.ticketCategories || []).map((cat, idx) => (
                  <div
                    key={cat._id || idx}
                    style={{
                      border: `1.5px solid ${palette.border}`,
                      padding: '1rem',
                      background: palette.bg,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <strong>{cat.name}</strong>
                      <span className="font-mono" style={{ fontSize: '0.75rem', color: palette.primary }}>
                        {Math.max(0, cat.quantity - (cat.registeredCount || 0))} LEFT
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: palette.muted }}>{cat.description}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.88rem', color: palette.muted }}>
                Live form fields configured: {(event.formFields || []).map((f) => f.label).join(' · ')}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
