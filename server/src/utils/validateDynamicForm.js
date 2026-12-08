const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,20}$/;

/**
 * Validates submitted dynamic form values against the event's configured formFields.
 * Returns normalized response items, extracted participant identity, and field-level errors.
 */
export function validateDynamicSubmission(formFields = [], rawAnswers = {}, filesByFieldId = new Map()) {
  const fieldErrors = {};
  const normalizedResponses = [];
  const uploadedFiles = [];

  let participantName = '';
  let participantEmail = '';
  let participantPhone = '';

  for (const field of formFields) {
    const rawVal = rawAnswers[field.id] ?? rawAnswers[field.name];

    if (field.type === 'file') {
      const file = filesByFieldId.get(field.id) || filesByFieldId.get(field.name);
      if (field.required && !file) {
        fieldErrors[field.id] = `${field.label} file upload is required.`;
        continue;
      }
      if (file) {
        const fileUrl = `/uploads/participants/${file.filename}`;
        uploadedFiles.push({
          fieldId: field.id,
          fieldLabel: field.label,
          originalName: file.originalname,
          url: fileUrl,
          mimeType: file.mimetype,
          size: file.size,
        });
        normalizedResponses.push({
          fieldId: field.id,
          label: field.label,
          type: field.type,
          value: file.originalname,
        });
      }
      continue;
    }

    if (field.type === 'checkbox') {
      const hasOptions = Array.isArray(field.options) && field.options.length > 0;
      if (hasOptions) {
        const selected = Array.isArray(rawVal)
          ? rawVal.map((v) => String(v).trim()).filter(Boolean)
          : typeof rawVal === 'string' && rawVal.trim()
          ? rawVal.split(',').map((s) => s.trim()).filter(Boolean)
          : [];

        if (field.required && selected.length === 0) {
          fieldErrors[field.id] = `Please select at least one option for ${field.label}.`;
          continue;
        }
        const invalidOption = selected.find((opt) => !field.options.includes(opt));
        if (invalidOption) {
          fieldErrors[field.id] = `Invalid option "${invalidOption}" for ${field.label}.`;
          continue;
        }
        normalizedResponses.push({
          fieldId: field.id,
          label: field.label,
          type: field.type,
          value: selected,
        });
      } else {
        const checked = rawVal === true || rawVal === 'true' || rawVal === 'on' || rawVal === 'yes';
        if (field.required && !checked) {
          fieldErrors[field.id] = `Please confirm ${field.label}.`;
          continue;
        }
        normalizedResponses.push({
          fieldId: field.id,
          label: field.label,
          type: field.type,
          value: checked,
        });
      }
      continue;
    }

    const strVal = rawVal === undefined || rawVal === null ? '' : String(rawVal).trim();

    if (field.required && !strVal) {
      fieldErrors[field.id] = `${field.label} is required.`;
      continue;
    }

    if (!strVal) {
      normalizedResponses.push({
        fieldId: field.id,
        label: field.label,
        type: field.type,
        value: '',
      });
      continue;
    }

    if (field.type === 'email') {
      if (!EMAIL_REGEX.test(strVal)) {
        fieldErrors[field.id] = `Enter a valid email address for ${field.label}.`;
        continue;
      }
      if (!participantEmail) participantEmail = strVal.toLowerCase();
    }

    if (field.type === 'phone') {
      const digits = strVal.replace(/\D/g, '');
      if (!PHONE_REGEX.test(strVal) || digits.length < 7 || digits.length > 15) {
        fieldErrors[field.id] = `Enter a valid phone number (7–15 digits) for ${field.label}.`;
        continue;
      }
      if (!participantPhone) participantPhone = strVal;
    }

    if (field.type === 'number') {
      const num = Number(strVal);
      if (Number.isNaN(num)) {
        fieldErrors[field.id] = `${field.label} must be a valid number.`;
        continue;
      }
      if (field.validation?.min !== null && field.validation?.min !== undefined && num < field.validation.min) {
        fieldErrors[field.id] = `${field.label} must be at least ${field.validation.min}.`;
        continue;
      }
      if (field.validation?.max !== null && field.validation?.max !== undefined && num > field.validation.max) {
        fieldErrors[field.id] = `${field.label} cannot exceed ${field.validation.max}.`;
        continue;
      }
      normalizedResponses.push({
        fieldId: field.id,
        label: field.label,
        type: field.type,
        value: num,
      });
      continue;
    }

    if (field.type === 'date') {
      const parsed = Date.parse(strVal);
      if (Number.isNaN(parsed)) {
        fieldErrors[field.id] = `Enter a valid date for ${field.label}.`;
        continue;
      }
    }

    if ((field.type === 'dropdown' || field.type === 'radio') && Array.isArray(field.options) && field.options.length > 0) {
      if (!field.options.includes(strVal)) {
        fieldErrors[field.id] = `Selected option is not valid for ${field.label}.`;
        continue;
      }
    }

    if (field.type === 'short_text' || field.type === 'long_text') {
      const minLen = field.validation?.minLength;
      const maxLen = field.validation?.maxLength;
      if (minLen !== null && minLen !== undefined && strVal.length < minLen) {
        fieldErrors[field.id] = `${field.label} must be at least ${minLen} characters.`;
        continue;
      }
      if (maxLen !== null && maxLen !== undefined && strVal.length > maxLen) {
        fieldErrors[field.id] = `${field.label} must be under ${maxLen} characters.`;
        continue;
      }
    }

    if (
      !participantName &&
      (field.name === 'full_name' ||
        field.name === 'name' ||
        /name/i.test(field.label))
    ) {
      participantName = strVal;
    }

    normalizedResponses.push({
      fieldId: field.id,
      label: field.label,
      type: field.type,
      value: strVal,
    });
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    normalizedResponses,
    uploadedFiles,
    participantName,
    participantEmail,
    participantPhone,
  };
}
