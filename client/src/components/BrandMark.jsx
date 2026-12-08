export function BrandMark({ compact = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect x="1" y="1" width="30" height="30" fill="#111111" stroke="#111111" strokeWidth="2" />
        <rect x="5" y="5" width="12" height="12" fill="#FF3B1D" />
        <rect x="15" y="15" width="12" height="12" fill="#D4F534" />
        <circle cx="11" cy="21" r="4" fill="#FAF8F3" />
      </svg>
      {!compact && (
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
          <span className="font-display" style={{ fontWeight: 800, fontSize: '1.08rem', letterSpacing: '-0.03em' }}>
            STAGEPRESS
          </span>
          <span className="font-mono" style={{ fontSize: '0.62rem', letterSpacing: '0.1em', color: 'var(--ink-muted)' }}>
            EVENT STUDIO
          </span>
        </span>
      )}
    </span>
  );
}
