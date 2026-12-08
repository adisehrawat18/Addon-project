import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text (Paragraph)' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown Select' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkbox / Multi-Select' },
  { value: 'date', label: 'Date Picker' },
  { value: 'file', label: 'File Upload (Bonus)' },
];

const QUICK_PRESETS = [
  { label: 'College / University', name: 'college', type: 'short_text', required: true, placeholder: 'Your university or institute' },
  { label: 'Course / Branch', name: 'course_branch', type: 'short_text', required: false, placeholder: 'e.g. B.Tech CSE' },
  { label: 'Year of Study', name: 'year_of_study', type: 'dropdown', required: false, options: ['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Graduate'] },
  { label: 'Company', name: 'company', type: 'short_text', required: false, placeholder: 'Organization or startup name' },
  { label: 'Designation', name: 'designation', type: 'short_text', required: false, placeholder: 'e.g. Software Engineer' },
  { label: 'Age', name: 'age', type: 'number', required: false, validation: { min: 12, max: 100 } },
  { label: 'Gender', name: 'gender', type: 'radio', required: false, options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'] },
  { label: 'Address', name: 'address', type: 'long_text', required: false, placeholder: 'Street, City, Postal Code' },
  { label: 'Resume / Portfolio (PDF)', name: 'portfolio_file', type: 'file', required: false, helperText: 'Optional PDF or image up to 5 MB' },
];

export function FormBuilderEditor({ formFields = [], onChange }) {
  const addCustomField = () => {
    const idx = formFields.length + 1;
    onChange([
      ...formFields,
      {
        id: `fld-${Date.now()}`,
        label: `Custom Field ${idx}`,
        name: `custom_field_${idx}`,
        type: 'short_text',
        required: false,
        placeholder: '',
        helperText: '',
        options: [],
        validation: {},
      },
    ]);
  };

  const addPreset = (preset) => {
    onChange([
      ...formFields,
      {
        id: `fld-${preset.name}-${Date.now()}`,
        label: preset.label,
        name: preset.name,
        type: preset.type,
        required: Boolean(preset.required),
        placeholder: preset.placeholder || '',
        helperText: preset.helperText || '',
        options: preset.options ? [...preset.options] : [],
        validation: preset.validation ? { ...preset.validation } : {},
      },
    ]);
  };

  const updateField = (idx, patch) => {
    const next = [...formFields];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const moveField = (from, to) => {
    if (to < 0 || to >= formFields.length) return;
    const next = [...formFields];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div style={{ display: 'grid', gap: '1.15rem' }}>
      <div
        style={{
          padding: '0.9rem 1rem',
          border: '1.5px dashed var(--border-ink)',
          background: 'var(--bg-sheet)',
        }}
      >
        <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>1-CLICK PRESET PARTICIPANT FIELDS</div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {QUICK_PRESETS.map((p) => (
            <button key={p.name} type="button" className="btn btn-sm" onClick={() => addPreset(p)}>
              <Plus size={13} aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong className="mono-num">{formFields.length} FORM FIELDS CONFIGURED</strong>
        <button type="button" className="btn btn-sm btn-primary" onClick={addCustomField}>
          <Plus size={14} aria-hidden="true" />
          Add Blank Custom Field
        </button>
      </div>

      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {formFields.map((field, idx) => {
          const supportsOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type);
          const supportsTextRules = ['short_text', 'long_text'].includes(field.type);
          const supportsNumberRules = field.type === 'number';

          return (
            <div
              key={field.id}
              className="press-card-flat"
              style={{ padding: '1rem', background: 'var(--bg-pure)' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <span className="stamp">FIELD #{idx + 1} · {field.type}</span>
                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === 0}
                    onClick={() => moveField(idx, idx - 1)}
                    aria-label={`Move ${field.label} up`}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === formFields.length - 1}
                    onClick={() => moveField(idx, idx + 1)}
                    aria-label={`Move ${field.label} down`}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    disabled={formFields.length <= 1}
                    onClick={() => onChange(formFields.filter((_, i) => i !== idx))}
                    aria-label={`Delete ${field.label}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="sp-grid-3">
                <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor={`fld-lbl-${field.id}`}>Field Label</label>
                  <input
                    id={`fld-lbl-${field.id}`}
                    type="text"
                    className="sp-input"
                    value={field.label}
                    onChange={(e) => {
                      const lbl = e.target.value;
                      const slugName = lbl.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || field.name;
                      updateField(idx, { label: lbl, name: slugName });
                    }}
                  />
                </div>

                <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor={`fld-type-${field.id}`}>Input Type</label>
                  <select
                    id={`fld-type-${field.id}`}
                    className="sp-select"
                    value={field.type}
                    onChange={(e) => updateField(idx, { type: e.target.value })}
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '0.4rem' }}>
                  <label className="sp-choice-row">
                    <input
                      type="checkbox"
                      checked={Boolean(field.required)}
                      onChange={(e) => updateField(idx, { required: e.target.checked })}
                    />
                    <span style={{ fontWeight: 700 }}>Mandatory field</span>
                  </label>
                </div>
              </div>

              <div className="sp-grid-2" style={{ marginTop: '0.75rem' }}>
                <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor={`fld-ph-${field.id}`}>Placeholder</label>
                  <input
                    id={`fld-ph-${field.id}`}
                    type="text"
                    className="sp-input"
                    value={field.placeholder || ''}
                    onChange={(e) => updateField(idx, { placeholder: e.target.value })}
                  />
                </div>
                <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor={`fld-help-${field.id}`}>Helper Instruction</label>
                  <input
                    id={`fld-help-${field.id}`}
                    type="text"
                    className="sp-input"
                    value={field.helperText || ''}
                    onChange={(e) => updateField(idx, { helperText: e.target.value })}
                  />
                </div>
              </div>

              {supportsOptions && (
                <div className="sp-field" style={{ marginTop: '0.75rem', marginBlockEnd: 0 }}>
                  <label className="sp-label" htmlFor={`fld-opts-${field.id}`}>
                    Custom Options (comma-separated{field.type === 'checkbox' ? ' — leave blank for single consent checkbox' : ''})
                  </label>
                  <input
                    id={`fld-opts-${field.id}`}
                    type="text"
                    className="sp-input"
                    placeholder="Option 1, Option 2, Option 3"
                    value={(field.options || []).join(', ')}
                    onChange={(e) =>
                      updateField(idx, {
                        options: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
              )}

              {supportsTextRules && (
                <div className="sp-grid-2" style={{ marginTop: '0.75rem' }}>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor={`fld-minlen-${field.id}`}>Min Length (Bonus Rule)</label>
                    <input
                      id={`fld-minlen-${field.id}`}
                      type="number"
                      min="0"
                      className="sp-input"
                      value={field.validation?.minLength ?? ''}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            minLength: e.target.value === '' ? null : Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor={`fld-maxlen-${field.id}`}>Max Length (Bonus Rule)</label>
                    <input
                      id={`fld-maxlen-${field.id}`}
                      type="number"
                      min="1"
                      className="sp-input"
                      value={field.validation?.maxLength ?? ''}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            maxLength: e.target.value === '' ? null : Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              )}

              {supportsNumberRules && (
                <div className="sp-grid-2" style={{ marginTop: '0.75rem' }}>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor={`fld-min-${field.id}`}>Minimum Value</label>
                    <input
                      id={`fld-min-${field.id}`}
                      type="number"
                      className="sp-input"
                      value={field.validation?.min ?? ''}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            min: e.target.value === '' ? null : Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                    <label className="sp-label" htmlFor={`fld-max-${field.id}`}>Maximum Value</label>
                    <input
                      id={`fld-max-${field.id}`}
                      type="number"
                      className="sp-input"
                      value={field.validation?.max ?? ''}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            max: e.target.value === '' ? null : Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
