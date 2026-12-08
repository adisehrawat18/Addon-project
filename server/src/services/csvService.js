/**
 * Neutralize spreadsheet formula injection (CSV/Excel cells starting with =, +, -, @, tab, CR)
 * and conform strictly to RFC 4180 quoting rules.
 */
function sanitizeCsvCell(raw) {
  let str = '';
  if (Array.isArray(raw)) {
    str = raw.join('; ');
  } else if (raw === null || raw === undefined) {
    str = '';
  } else if (typeof raw === 'boolean') {
    str = raw ? 'Yes' : 'No';
  } else {
    str = String(raw);
  }

  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildParticipantsCsv(event, registrations) {
  const fieldLabels = [];
  const seenLabels = new Set();

  for (const field of event.formFields || []) {
    if (!seenLabels.has(field.label)) {
      seenLabels.add(field.label);
      fieldLabels.push(field.label);
    }
  }

  for (const reg of registrations) {
    for (const item of reg.responses || []) {
      if (item.label && !seenLabels.has(item.label)) {
        seenLabels.add(item.label);
        fieldLabels.push(item.label);
      }
    }
  }

  const headers = [
    'Registration ID',
    'Participant Name',
    'Email',
    'Phone',
    'Ticket Category',
    'Checked In',
    'Registered At',
    ...fieldLabels,
  ];

  const rows = [headers.map(sanitizeCsvCell).join(',')];

  for (const reg of registrations) {
    const answerByLabel = new Map();
    for (const item of reg.responses || []) {
      answerByLabel.set(item.label, item.value);
    }
    for (const file of reg.uploadedFiles || []) {
      answerByLabel.set(file.fieldLabel, `${file.originalName} (${file.url})`);
    }

    const row = [
      reg.registrationId,
      reg.participantName,
      reg.participantEmail,
      reg.participantPhone || '',
      reg.ticketCategoryName,
      reg.checkedIn ? 'Yes' : 'No',
      new Date(reg.createdAt).toISOString(),
      ...fieldLabels.map((label) => answerByLabel.get(label) ?? ''),
    ];

    rows.push(row.map(sanitizeCsvCell).join(','));
  }

  // Add UTF-8 BOM for clean Excel compatibility
  return `\uFEFF${rows.join('\r\n')}`;
}
