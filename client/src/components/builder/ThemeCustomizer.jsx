import { Palette, Type, Layout } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'swiss-grid',
    name: 'Swiss Broadsheet',
    desc: 'Warm archival paper, carbon ink borders, vermilion highlights.',
    defaults: {
      primaryColor: '#FF3B1D',
      accentColor: '#D4F534',
      backgroundColor: '#F4F1EA',
      surfaceColor: '#FAF8F3',
      textColor: '#111111',
      fontPairing: 'editorial-sans',
    },
  },
  {
    id: 'obsidian-stage',
    name: 'Midnight Kinetic',
    desc: 'Obsidian dark stage, chalk ink, acid lime electric energy.',
    defaults: {
      primaryColor: '#D4F534',
      accentColor: '#FF3B1D',
      backgroundColor: '#121316',
      surfaceColor: '#1B1D22',
      textColor: '#F4F1EA',
      fontPairing: 'tech-mono',
    },
  },
  {
    id: 'atelier-serif',
    name: 'Botanical Atelier',
    desc: 'Gallery cream canvas, editorial serif typography, cobalt ink.',
    defaults: {
      primaryColor: '#1B4BFF',
      accentColor: '#D4F534',
      backgroundColor: '#F7F3EB',
      surfaceColor: '#FFFFFF',
      textColor: '#171717',
      fontPairing: 'atelier-serif',
    },
  },
];

export function ThemeCustomizer({ landingPage, onChange }) {
  const theme = landingPage.theme || {};
  const hero = landingPage.hero || {};

  const applyTemplate = (tpl) => {
    onChange({
      ...landingPage,
      template: tpl.id,
      theme: {
        ...theme,
        ...tpl.defaults,
      },
    });
  };

  const updateTheme = (key, val) => {
    onChange({
      ...landingPage,
      theme: { ...theme, [key]: val },
    });
  };

  const updateHero = (key, val) => {
    onChange({
      ...landingPage,
      hero: { ...hero, [key]: val },
    });
  };

  const updateHighlight = (index, field, val) => {
    const next = [...(hero.highlights || [])];
    next[index] = { ...next[index], [field]: val };
    updateHero('highlights', next);
  };

  const addHighlight = () => {
    updateHero('highlights', [...(hero.highlights || []), { label: 'Highlight', value: 'Free Entry' }]);
  };

  const removeHighlight = (idx) => {
    updateHero(
      'highlights',
      (hero.highlights || []).filter((_, i) => i !== idx)
    );
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      {/* Template Picker (3 distinct themes) */}
      <div>
        <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
          <Layout size={14} aria-hidden="true" /> PAGE LAYOUT TEMPLATE
        </div>
        <div className="sp-grid-3">
          {TEMPLATES.map((tpl) => {
            const active = landingPage.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                style={{
                  textAlign: 'start',
                  padding: '0.9rem',
                  border: active ? '2.5px solid var(--accent-vermilion)' : '1.5px solid var(--border-ink)',
                  background: active ? '#fff6f4' : 'var(--bg-pure)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', inlineSize: '100%' }}>
                  <strong>{tpl.name}</strong>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'inline-flex',
                      gap: '3px',
                    }}
                  >
                    <span style={{ inlineSize: '12px', blockSize: '12px', background: tpl.defaults.backgroundColor, border: '1px solid #111' }} />
                    <span style={{ inlineSize: '12px', blockSize: '12px', background: tpl.defaults.primaryColor, border: '1px solid #111' }} />
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{tpl.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors & Fonts */}
      <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
        <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
          <Palette size={14} aria-hidden="true" /> COLORS, TYPOGRAPHY &amp; HERO FRAME
        </div>

        <div className="sp-grid-3">
          <div className="sp-field">
            <label className="sp-label" htmlFor="theme-primary-color">Primary Action Color</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                id="theme-primary-color"
                type="color"
                value={theme.primaryColor || '#FF3B1D'}
                onChange={(e) => updateTheme('primaryColor', e.target.value)}
                style={{ inlineSize: '48px', blockSize: '44px', border: '1.5px solid var(--border-ink)', padding: '2px' }}
              />
              <code className="font-mono" style={{ fontSize: '0.82rem' }}>{theme.primaryColor}</code>
            </div>
          </div>

          <div className="sp-field">
            <label className="sp-label" htmlFor="theme-accent-color">Accent Stamp Color</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                id="theme-accent-color"
                type="color"
                value={theme.accentColor || '#D4F534'}
                onChange={(e) => updateTheme('accentColor', e.target.value)}
                style={{ inlineSize: '48px', blockSize: '44px', border: '1.5px solid var(--border-ink)', padding: '2px' }}
              />
              <code className="font-mono" style={{ fontSize: '0.82rem' }}>{theme.accentColor}</code>
            </div>
          </div>

          <div className="sp-field">
            <label className="sp-label" htmlFor="theme-bg-color">Page Background</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                id="theme-bg-color"
                type="color"
                value={theme.backgroundColor || '#F4F1EA'}
                onChange={(e) => updateTheme('backgroundColor', e.target.value)}
                style={{ inlineSize: '48px', blockSize: '44px', border: '1.5px solid var(--border-ink)', padding: '2px' }}
              />
              <code className="font-mono" style={{ fontSize: '0.82rem' }}>{theme.backgroundColor}</code>
            </div>
          </div>
        </div>

        <div className="sp-grid-2">
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor="theme-font-pairing">
              <Type size={14} aria-hidden="true" /> Font Pairing
            </label>
            <select
              id="theme-font-pairing"
              className="sp-select"
              value={theme.fontPairing || 'editorial-sans'}
              onChange={(e) => updateTheme('fontPairing', e.target.value)}
            >
              <option value="editorial-sans">Syne Display + Jakarta Sans</option>
              <option value="atelier-serif">Instrument Serif + Jakarta Sans</option>
              <option value="tech-mono">JetBrains Mono + Jakarta Sans</option>
            </select>
          </div>

          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor="theme-hero-layout">Hero Composition</label>
            <select
              id="theme-hero-layout"
              className="sp-select"
              value={theme.heroLayout || 'split'}
              onChange={(e) => updateTheme('heroLayout', e.target.value)}
            >
              <option value="split">Split Poster &amp; Banner Card</option>
              <option value="poster">Full-Width Top Banner Poster</option>
              <option value="manifesto">Monumental Typographic Header</option>
            </select>
          </div>
        </div>
      </div>

      {/* Hero Copy & Highlights */}
      <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
        <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
          HERO HEADINGS &amp; HIGHLIGHTS
        </div>

        <div className="sp-grid-2">
          <div className="sp-field">
            <label className="sp-label" htmlFor="hero-eyebrow">Eyebrow Tagline</label>
            <input
              id="hero-eyebrow"
              type="text"
              className="sp-input"
              value={hero.eyebrow || ''}
              onChange={(e) => updateHero('eyebrow', e.target.value)}
              placeholder="EDITION 04 // ANNUAL SUMMIT"
            />
          </div>
          <div className="sp-field">
            <label className="sp-label" htmlFor="hero-cta">Primary CTA Button Text</label>
            <input
              id="hero-cta"
              type="text"
              className="sp-input"
              value={hero.ctaText || ''}
              onChange={(e) => updateHero('ctaText', e.target.value)}
              placeholder="Claim Free Pass"
            />
          </div>
        </div>

        <div className="sp-field">
          <label className="sp-label" htmlFor="hero-heading">Main Hero Heading</label>
          <input
            id="hero-heading"
            type="text"
            className="sp-input"
            value={hero.heading || ''}
            onChange={(e) => updateHero('heading', e.target.value)}
            placeholder="Main headline shown at top of event page"
          />
        </div>

        <div className="sp-field">
          <label className="sp-label" htmlFor="hero-subheading">Hero Subheading</label>
          <textarea
            id="hero-subheading"
            className="sp-textarea"
            value={hero.subheading || ''}
            onChange={(e) => updateHero('subheading', e.target.value)}
            placeholder="Concise hook summarizing why attendees should join..."
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Hero Highlights / Key Chips</strong>
            <button type="button" className="btn btn-sm" onClick={addHighlight}>
              + Add Highlight
            </button>
          </div>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {(hero.highlights || []).map((hl, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  aria-label={`Highlight ${idx + 1} label`}
                  className="sp-input"
                  style={{ flex: '1 1 140px' }}
                  value={hl.label || ''}
                  onChange={(e) => updateHighlight(idx, 'label', e.target.value)}
                  placeholder="Label (e.g. Tracks)"
                />
                <input
                  type="text"
                  aria-label={`Highlight ${idx + 1} value`}
                  className="sp-input"
                  style={{ flex: '1 1 160px' }}
                  value={hl.value || ''}
                  onChange={(e) => updateHighlight(idx, 'value', e.target.value)}
                  placeholder="Value (e.g. 3 Stages)"
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => removeHighlight(idx)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
