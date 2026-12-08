import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Ticket, Upload } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/;

function validateSingleField(field, value, fileObj) {
  if (field.type === 'file') {
    if (field.required && !fileObj) {
      return `${field.label} file upload is required.`;
    }
    return '';
  }

  if (field.type === 'checkbox') {
    const hasOptions = Array.isArray(field.options) && field.options.length > 0;
    if (hasOptions) {
      const arr = Array.isArray(value) ? value : [];
      if (field.required && arr.length === 0) {
        return `Please choose at least one option for ${field.label}.`;
      }
      return '';
    }
    if (field.required && !value) {
      return `Please confirm ${field.label}.`;
    }
    return '';
  }

  const str = String(value ?? '').trim();
  if (field.required && !str) {
    return `${field.label} is required.`;
  }
  if (!str) return '';

  if (field.type === 'email' && !EMAIL_RE.test(str)) {
    return 'Enter an email address in the format you@example.com.';
  }

  if (field.type === 'phone') {
    const digits = str.replace(/\D/g, '');
    if (!PHONE_RE.test(str) || digits.length < 7 || digits.length > 15) {
      return 'Enter a valid phone number (7 to 15 digits).';
    }
  }

  if (field.type === 'number') {
    const num = Number(str);
    if (Number.isNaN(num)) return `${field.label} must be a number.`;
    if (field.validation?.min !== null && field.validation?.min !== undefined && num < field.validation.min) {
      return `${field.label} must be at least ${field.validation.min}.`;
    }
    if (field.validation?.max !== null && field.validation?.max !== undefined && num > field.validation.max) {
      return `${field.label} must be at most ${field.validation.max}.`;
    }
  }

  if (field.type === 'short_text' || field.type === 'long_text') {
    const minLen = field.validation?.minLength;
    const maxLen = field.validation?.maxLength;
    if (minLen !== null && minLen !== undefined && str.length < minLen) {
      return `${field.label} must be at least ${minLen} characters.`;
    }
    if (maxLen !== null && maxLen !== undefined && str.length > maxLen) {
      return `${field.label} must be ${maxLen} characters or fewer.`;
    }
  }

  return '';
}

export function DynamicRegistrationForm({ event, availability, onSubmitSuccess }) {
  const categories = availability?.categories || event.ticketCategories || [];
  const firstAvailable = categories.find((c) => (c.remainingSeats ?? c.quantity - (c.registeredCount || 0)) > 0);

  const [selectedCategoryId, setSelectedCategoryId] = useState(firstAvailable?._id || categories[0]?._id || '');
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formRef = useRef(null);
  const canRegister = availability?.canRegister !== false;

  const setFieldValue = (field, val) => {
    setAnswers((prev) => ({ ...prev, [field.id]: val }));
    if (touched[field.id] || errors[field.id]) {
      const nextErr = validateSingleField(field, val, files[field.id]);
      setErrors((prev) => ({ ...prev, [field.id]: nextErr }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field.id]: true }));
    const errMsg = validateSingleField(field, answers[field.id], files[field.id]);
    setErrors((prev) => ({ ...prev, [field.id]: errMsg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!canRegister) return;
    if (!selectedCategoryId) {
      setServerError('Please pick a ticket category.');
      return;
    }

    const nextTouched = {};
    const nextErrors = {};
    let firstInvalidFieldId = null;

    for (const field of event.formFields || []) {
      nextTouched[field.id] = true;
      const errMsg = validateSingleField(field, answers[field.id], files[field.id]);
      if (errMsg) {
        nextErrors[field.id] = errMsg;
        if (!firstInvalidFieldId) firstInvalidFieldId = field.id;
      }
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (firstInvalidFieldId) {
      const targetEl = formRef.current?.querySelector(`[data-field-id="${firstInvalidFieldId}"]`);
      targetEl?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const hasFileUploads = Object.values(files).some(Boolean);
      let fetchOpts;

      if (hasFileUploads) {
        const fd = new FormData();
        fd.append('ticketCategoryId', selectedCategoryId);
        fd.append('answers', JSON.stringify(answers));
        for (const [fid, fObj] of Object.entries(files)) {
          if (fObj) fd.append(`file_${fid}`, fObj);
        }
        fetchOpts = { method: 'POST', body: fd };
      } else {
        fetchOpts = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticketCategoryId: selectedCategoryId, answers }),
        };
      }

      const res = await fetch(`/api/public/events/${event.slug}/register`, fetchOpts);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(data.message || 'Registration could not be completed.');
        return;
      }

      onSubmitSuccess(data);
    } catch {
      setServerError('Network error while submitting registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="press-card"
      style={{
        background: 'var(--bg-pure)',
        color: 'var(--ink)',
        padding: 'clamp(1.25rem, 3vw, 2rem)',
      }}
    >
      {/* Ticket Selection Grid */}
      <fieldset className="sp-fieldset" style={{ marginBlockEnd: '1.5rem' }}>
        <legend>1. Select Free Ticket Category</legend>
        <div className="sp-grid-3" style={{ marginTop: '0.5rem' }}>
          {categories.map((cat) => {
            const remaining = cat.remainingSeats ?? Math.max(0, cat.quantity - (cat.registeredCount || 0));
            const soldOut = remaining <= 0;
            const selected = selectedCategoryId === cat._id;
            return (
              <label
                key={cat._id}
                style={{
                  border: selected ? '2px solid var(--accent-vermilion)' : '1.5px solid var(--border-ink)',
                  background: soldOut ? '#efece4' : selected ? '#fff6f4' : 'var(--bg-sheet)',
                  padding: '0.95rem',
                  cursor: soldOut || !canRegister ? 'not-allowed' : 'pointer',
                  opacity: soldOut ? 0.6 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                      <input
                        type="radio"
                        name="ticketCategoryId"
                        value={cat._id}
                        checked={selected}
                        disabled={soldOut || !canRegister}
                        onChange={() => setSelectedCategoryId(cat._id)}
                        style={{ accentColor: 'var(--accent-vermilion)' }}
                      />
                      {cat.name}
                    </span>
                    <span className="stamp mono-num" style={{ background: soldOut ? '#ddd' : 'var(--accent-lime)' }}>
                      {soldOut ? 'SOLD OUT' : `${remaining} LEFT`}
                    </span>
                  </div>
                  {cat.description && (
                    <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      {cat.description}
                    </p>
                  )}
                </div>
                {Array.isArray(cat.perks) && cat.perks.length > 0 && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    {cat.perks.join(' · ')}
                  </div>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {!canRegister ? (
        <div
          role="status"
          style={{
            padding: '1.1rem',
            border: '1.5px solid var(--border-ink)',
            background: '#fff3f0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontWeight: 600,
          }}
        >
          <AlertCircle size={20} style={{ color: 'var(--accent-danger)', flexShrink: 0 }} aria-hidden="true" />
          <span>{availability?.availabilityReason || 'Registrations are currently closed for this event.'}</span>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
          <h3 className="font-display" style={{ margin: '0 0 1rem', fontSize: '1.25rem' }}>
            2. Participant Information
          </h3>

          {serverError && (
            <div
              role="alert"
              style={{
                padding: '0.85rem 1rem',
                border: '1.5px solid var(--accent-danger)',
                background: '#fff1f0',
                color: 'var(--accent-danger)',
                fontWeight: 600,
                marginBlockEnd: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <AlertCircle size={18} aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          {(event.formFields || []).map((field) => {
            const inputId = `reg-field-${field.id}`;
            const errId = `reg-err-${field.id}`;
            const hintId = field.helperText ? `reg-hint-${field.id}` : undefined;
            const errMsg = errors[field.id] || '';
            const isInvalid = Boolean(errMsg);
            const describedBy = [hintId, isInvalid ? errId : null].filter(Boolean).join(' ') || undefined;

            if (field.type === 'radio') {
              return (
                <fieldset key={field.id} className="sp-fieldset">
                  <legend>
                    {field.label} {field.required && <span className="sp-required-mark">*</span>}
                  </legend>
                  {field.helperText && (
                    <p id={hintId} className="sp-hint" style={{ marginBottom: '0.45rem' }}>
                      {field.helperText}
                    </p>
                  )}
                  {(field.options || []).map((opt, idx) => (
                    <label key={opt} className="sp-choice-row">
                      <input
                        type="radio"
                        name={field.id}
                        value={opt}
                        data-field-id={idx === 0 ? field.id : undefined}
                        checked={answers[field.id] === opt}
                        onChange={(e) => setFieldValue(field, e.target.value)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                  {isInvalid && (
                    <div id={errId} className="sp-field-error visible" style={{ marginTop: '0.35rem' }}>
                      <AlertCircle size={14} aria-hidden="true" /> {errMsg}
                    </div>
                  )}
                </fieldset>
              );
            }

            if (field.type === 'checkbox') {
              const hasOptions = Array.isArray(field.options) && field.options.length > 0;
              if (hasOptions) {
                const selectedList = Array.isArray(answers[field.id]) ? answers[field.id] : [];
                return (
                  <fieldset key={field.id} className="sp-fieldset">
                    <legend>
                      {field.label} {field.required && <span className="sp-required-mark">*</span>}
                    </legend>
                    {field.helperText && (
                      <p id={hintId} className="sp-hint" style={{ marginBottom: '0.45rem' }}>
                        {field.helperText}
                      </p>
                    )}
                    {field.options.map((opt, idx) => (
                      <label key={opt} className="sp-choice-row">
                        <input
                          type="checkbox"
                          data-field-id={idx === 0 ? field.id : undefined}
                          checked={selectedList.includes(opt)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...selectedList, opt]
                              : selectedList.filter((v) => v !== opt);
                            setFieldValue(field, next);
                          }}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                    {isInvalid && (
                      <div id={errId} className="sp-field-error visible" style={{ marginTop: '0.35rem' }}>
                        <AlertCircle size={14} aria-hidden="true" /> {errMsg}
                      </div>
                    )}
                  </fieldset>
                );
              }

              return (
                <div key={field.id} className="sp-field">
                  <label className="sp-choice-row" htmlFor={inputId}>
                    <input
                      id={inputId}
                      data-field-id={field.id}
                      type="checkbox"
                      checked={Boolean(answers[field.id])}
                      aria-invalid={isInvalid}
                      aria-describedby={describedBy}
                      onChange={(e) => setFieldValue(field, e.target.checked)}
                    />
                    <span style={{ fontWeight: 600 }}>
                      {field.label} {field.required && <span className="sp-required-mark">*</span>}
                    </span>
                  </label>
                  {isInvalid && (
                    <div id={errId} className="sp-field-error visible">
                      <AlertCircle size={14} aria-hidden="true" /> {errMsg}
                    </div>
                  )}
                </div>
              );
            }

            if (field.type === 'file') {
              return (
                <div key={field.id} className="sp-field">
                  <label className="sp-label" htmlFor={inputId}>
                    {field.label} {field.required && <span className="sp-required-mark">*</span>}
                  </label>
                  {field.helperText && (
                    <p id={hintId} className="sp-hint">
                      {field.helperText}
                    </p>
                  )}
                  <label
                    htmlFor={inputId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.75rem 1rem',
                      border: `1.5px dashed ${isInvalid ? 'var(--accent-danger)' : 'var(--border-ink)'}`,
                      background: 'var(--bg-sheet)',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={16} aria-hidden="true" />
                    <span>{files[field.id] ? files[field.id].name : 'Choose PDF, image, or document (max 5 MB)'}</span>
                  </label>
                  <input
                    id={inputId}
                    data-field-id={field.id}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,image/*"
                    className="visually-hidden"
                    aria-invalid={isInvalid}
                    aria-describedby={describedBy}
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setFiles((prev) => ({ ...prev, [field.id]: f }));
                      setTouched((prev) => ({ ...prev, [field.id]: true }));
                      setErrors((prev) => ({
                        ...prev,
                        [field.id]: validateSingleField(field, null, f),
                      }));
                    }}
                  />
                  {isInvalid && (
                    <div id={errId} className="sp-field-error visible">
                      <AlertCircle size={14} aria-hidden="true" /> {errMsg}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div key={field.id} className="sp-field">
                <label className="sp-label" htmlFor={inputId}>
                  {field.label} {field.required && <span className="sp-required-mark">*</span>}
                </label>
                {field.helperText && (
                  <p id={hintId} className="sp-hint">
                    {field.helperText}
                  </p>
                )}

                {field.type === 'long_text' ? (
                  <textarea
                    id={inputId}
                    data-field-id={field.id}
                    name={field.name}
                    className="sp-textarea"
                    placeholder={field.placeholder}
                    required={field.required}
                    aria-invalid={isInvalid}
                    aria-describedby={describedBy}
                    value={answers[field.id] || ''}
                    onChange={(e) => setFieldValue(field, e.target.value)}
                    onBlur={() => handleFieldBlur(field)}
                  />
                ) : field.type === 'dropdown' ? (
                  <select
                    id={inputId}
                    data-field-id={field.id}
                    name={field.name}
                    className="sp-select"
                    required={field.required}
                    aria-invalid={isInvalid}
                    aria-describedby={describedBy}
                    value={answers[field.id] || ''}
                    onChange={(e) => setFieldValue(field, e.target.value)}
                    onBlur={() => handleFieldBlur(field)}
                  >
                    <option value="">Select an option...</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={inputId}
                    data-field-id={field.id}
                    name={field.name}
                    type={
                      field.type === 'email'
                        ? 'email'
                        : field.type === 'phone'
                        ? 'tel'
                        : field.type === 'number'
                        ? 'number'
                        : field.type === 'date'
                        ? 'date'
                        : 'text'
                    }
                    autoComplete={
                      field.type === 'email'
                        ? 'email'
                        : field.type === 'phone'
                        ? 'tel'
                        : field.name === 'full_name'
                        ? 'name'
                        : undefined
                    }
                    spellCheck={field.type === 'email' ? false : undefined}
                    className="sp-input"
                    placeholder={field.placeholder}
                    required={field.required}
                    aria-invalid={isInvalid}
                    aria-describedby={describedBy}
                    value={answers[field.id] || ''}
                    onChange={(e) => setFieldValue(field, e.target.value)}
                    onBlur={() => handleFieldBlur(field)}
                  />
                )}

                {isInvalid && (
                  <div id={errId} className="sp-field-error visible">
                    <AlertCircle size={14} aria-hidden="true" /> {errMsg}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ inlineSize: '100%', marginTop: '0.5rem', minBlockSize: '52px', fontSize: '1rem' }}
            disabled={submitting}
          >
            {submitting ? (
              'Confirming your free pass...'
            ) : (
              <>
                <CheckCircle2 size={18} aria-hidden="true" />
                Complete Free Registration
                <Ticket size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
