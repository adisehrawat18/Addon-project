import { Download, Printer } from 'lucide-react';
import { formatEventDate } from '../api/client.js';

export function TicketPassCard({ registration, event, qrDataUrl }) {
  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Archival paper base
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer border
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    // Header band
    ctx.fillStyle = '#111111';
    ctx.fillRect(14, 14, canvas.width - 28, 92);

    ctx.fillStyle = '#D4F534';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('STAGEPRESS // OFFICIAL FREE PASS', 42, 48);

    ctx.fillStyle = '#FAF8F3';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(String(event?.name || 'Event Pass').slice(0, 46), 42, 86);

    // Ticket details
    ctx.fillStyle = '#FF3B1D';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`TIER: ${(registration.ticketCategoryName || '').toUpperCase()}`, 42, 152);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(registration.participantName || '', 42, 200);

    ctx.fillStyle = '#4B4842';
    ctx.font = '18px monospace';
    ctx.fillText(registration.participantEmail || '', 42, 232);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(
      `${formatEventDate(event?.date, event?.endDate)} · ${event?.startTime || ''} – ${event?.endTime || ''}`,
      42,
      305
    );

    const venueText =
      event?.mode === 'online'
        ? `Online (${event?.venue?.onlinePlatform || 'Virtual Stage'})`
        : [event?.venue?.name, event?.venue?.city].filter(Boolean).join(', ') || 'Venue TBA';
    ctx.fillStyle = '#4B4842';
    ctx.font = '19px sans-serif';
    ctx.fillText(venueText.slice(0, 52), 42, 340);

    // Serial footer
    ctx.fillStyle = '#111111';
    ctx.fillRect(42, 405, 520, 62);
    ctx.fillStyle = '#D4F534';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`ID: ${registration.registrationId}`, 64, 444);

    // Perforation dashed line
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(640, 120);
    ctx.lineTo(640, 490);
    ctx.stroke();

    if (qrDataUrl) {
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 675, 145, 230, 230);
          ctx.fillStyle = '#111111';
          ctx.font = 'bold 14px monospace';
          ctx.fillText('SCAN FOR CHECK-IN', 705, 405);
          resolve();
        };
        img.onerror = resolve;
        img.src = qrDataUrl;
      });
    }

    const link = document.createElement('a');
    link.download = `${registration.registrationId}-ticket.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div>
      <article
        className="press-card"
        style={{
          background: 'var(--bg-pure)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '1.5rem', borderInlineEnd: '2px dashed var(--border-ink)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <span className="stamp stamp-published">{registration.ticketCategoryName} · FREE</span>
            <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-vermilion)' }}>
              VERIFIED PASS
            </span>
          </div>

          <h2 className="font-display" style={{ margin: '0 0 0.35rem', fontSize: '1.55rem' }}>
            {event?.name}
          </h2>
          <div style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
            {formatEventDate(event?.date, event?.endDate)} · {event?.startTime} – {event?.endTime}
            <br />
            {event?.mode === 'online'
              ? `Online · ${event?.venue?.onlinePlatform || 'Virtual Stage'}`
              : [event?.venue?.name, event?.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'}
          </div>

          <div
            style={{
              padding: '0.9rem 1rem',
              border: '1.5px solid var(--border-ink)',
              background: 'var(--bg-sheet)',
            }}
          >
            <div className="eyebrow" style={{ color: 'var(--ink-muted)' }}>ATTENDEE</div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', marginTop: '0.15rem' }}>
              {registration.participantName}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{registration.participantEmail}</div>
            <div className="font-mono" style={{ marginTop: '0.65rem', fontSize: '0.92rem', fontWeight: 700 }}>
              PASS ID: {registration.registrationId}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            background: 'var(--bg-sheet)',
          }}
        >
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt={`QR Code for ticket ${registration.registrationId}`}
              style={{
                inlineSize: '188px',
                blockSize: '188px',
                border: '1.5px solid var(--border-ink)',
                background: '#FAF8F3',
              }}
            />
          )}
          <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 700, textAlign: 'center' }}>
            PRESENT AT VENUE CHECK-IN
          </span>
        </div>
      </article>

      <div className="no-print" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
        <button type="button" className="btn btn-primary" onClick={handleDownloadPng}>
          <Download size={16} aria-hidden="true" />
          Download QR Pass (PNG)
        </button>
        <button type="button" className="btn" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" />
          Print Ticket
        </button>
      </div>
    </div>
  );
}
