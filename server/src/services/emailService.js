import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { EmailLog } from '../models/EmailLog.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTransporter() {
  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    return {
      mode: 'smtp',
      transporter: nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpSecure,
        auth: {
          user: env.smtpUser,
          pass: env.smtpPass,
        },
      }),
    };
  }

  return {
    mode: 'sandbox',
    transporter: nodemailer.createTransport({ jsonTransport: true }),
  };
}

export async function sendRegistrationConfirmationEmail({
  event,
  organization,
  registration,
  qrDataUrl,
}) {
  const eventDate = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const locationSummary =
    event.mode === 'online'
      ? `Online (${event.venue?.onlinePlatform || 'Virtual Stage'})`
      : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ') || 'Venue TBA';

  const subject = `[Pass Confirmed] ${event.name} — ${registration.registrationId}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;background:#F4F1EA;font-family:Arial,Helvetica,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FAF8F3;border:2px solid #111111;">
    <tr>
      <td style="padding:20px 24px;background:#111111;color:#F4F1EA;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D4F534;font-weight:bold;">STAGEPRESS // OFFICIAL PASS</div>
        <h1 style="margin:8px 0 0;font-size:24px;line-height:1.2;">${escapeHtml(event.name)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 16px;font-size:15px;">Hello <strong>${escapeHtml(registration.participantName)}</strong>,</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.5;">
          Your free registration hosted by <strong>${escapeHtml(organization?.name || event.organizerDetails?.displayName || 'Organizer')}</strong> is confirmed. Keep your Registration ID handy for check-in.
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border:1.5px solid #111111;background:#FFFFFF;margin-bottom:20px;">
          <tr>
            <td style="border-bottom:1px solid #E2DDD2;font-size:12px;text-transform:uppercase;color:#555;">Registration ID</td>
            <td style="border-bottom:1px solid #E2DDD2;font-family:monospace;font-weight:bold;font-size:14px;">${escapeHtml(registration.registrationId)}</td>
          </tr>
          <tr>
            <td style="border-bottom:1px solid #E2DDD2;font-size:12px;text-transform:uppercase;color:#555;">Ticket Category</td>
            <td style="border-bottom:1px solid #E2DDD2;font-weight:bold;">${escapeHtml(registration.ticketCategoryName)} (Free)</td>
          </tr>
          <tr>
            <td style="border-bottom:1px solid #E2DDD2;font-size:12px;text-transform:uppercase;color:#555;">Date &amp; Time</td>
            <td style="border-bottom:1px solid #E2DDD2;">${escapeHtml(eventDate)} · ${escapeHtml(event.startTime)} – ${escapeHtml(event.endTime)}</td>
          </tr>
          <tr>
            <td style="font-size:12px;text-transform:uppercase;color:#555;">Location</td>
            <td>${escapeHtml(locationSummary)}</td>
          </tr>
        </table>

        ${
          qrDataUrl
            ? `<div style="text-align:center;padding:16px;border:1.5px dashed #111111;background:#FFFFFF;margin-bottom:20px;">
                 <img src="${qrDataUrl}" alt="Ticket QR Code" width="160" height="160" style="display:block;margin:0 auto 8px;" />
                 <div style="font-family:monospace;font-size:12px;color:#333;">Present this QR pass at entry · ${escapeHtml(registration.registrationId)}</div>
               </div>`
            : ''
        }

        <p style="margin:0;font-size:13px;color:#555;">
          Questions? Reach out to ${escapeHtml(event.contactInfo?.email || organization?.email || 'the event organizer')}.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  const text = [
    `Registration Confirmed: ${event.name}`,
    `Participant: ${registration.participantName}`,
    `Registration ID: ${registration.registrationId}`,
    `Ticket Category: ${registration.ticketCategoryName}`,
    `Date & Time: ${eventDate} (${event.startTime} - ${event.endTime})`,
    `Location: ${locationSummary}`,
  ].join('\n');

  const { mode, transporter } = getTransporter();
  let emailStatus = mode === 'smtp' ? 'sent' : 'sandbox';
  let messageId = '';

  try {
    const info = await transporter.sendMail({
      from: env.smtpFrom,
      to: registration.participantEmail,
      subject,
      html,
      text,
    });
    messageId = info.messageId || `sandbox-${Date.now()}`;
    if (mode === 'sandbox') {
      console.log(
        `[Mail Sandbox] Confirmation prepared for ${registration.participantEmail} (${registration.registrationId})`
      );
    }
  } catch (err) {
    console.error('[Mail Error] Falling back to sandbox log:', err.message);
    emailStatus = 'failed';
  }

  const log = await EmailLog.create({
    registrationId: registration.registrationId,
    eventId: event._id,
    to: registration.participantEmail,
    subject,
    html,
    text,
    mode,
    messageId,
  });

  return { emailStatus, emailLogId: log._id };
}
