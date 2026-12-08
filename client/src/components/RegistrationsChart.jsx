export function RegistrationsChart({ data = [] }) {
  if (!data.length) {
    return (
      <div style={{ padding: '1.5rem', border: '1.5px dashed var(--border-soft)', textAlign: 'center', color: 'var(--ink-muted)' }}>
        Registration trend chart will populate as participants sign up.
      </div>
    );
  }

  const maxCount = Math.max(1, ...data.map((d) => d.count));
  const chartHeight = 160;
  const barWidth = 42;
  const gap = 18;
  const svgWidth = Math.max(320, data.length * (barWidth + gap) + 32);

  return (
    <figure style={{ margin: 0 }}>
      <div style={{ overflowX: 'auto', paddingBottom: '0.5rem' }}>
        <svg
          role="img"
          aria-label={`Registrations over time chart showing ${data.length} active days`}
          viewBox={`0 0 ${svgWidth} ${chartHeight + 44}`}
          style={{ inlineSize: '100%', minInlineSize: `${Math.min(svgWidth, 420)}px`, maxBlockSize: '230px' }}
        >
          <line x1="16" y1={chartHeight + 10} x2={svgWidth - 16} y2={chartHeight + 10} stroke="#111111" strokeWidth="1.5" />
          {data.map((item, idx) => {
            const barH = Math.max(8, Math.round((item.count / maxCount) * (chartHeight - 24)));
            const x = 20 + idx * (barWidth + gap);
            const y = chartHeight + 10 - barH;
            return (
              <g key={item.date}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  fill="#FF3B1D"
                  stroke="#111111"
                  strokeWidth="1.5"
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#111111"
                >
                  {item.count}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 28}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#4B4842"
                >
                  {item.date.slice(5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="visually-hidden">
        {data.map((d) => `${d.date}: ${d.count} registrations`).join('; ')}
      </figcaption>
    </figure>
  );
}
