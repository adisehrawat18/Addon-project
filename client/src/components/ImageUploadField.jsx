import { useId, useState } from 'react';
import { ImagePlus, Link2, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export function ImageUploadField({
  label,
  value,
  onChange,
  endpoint = '/api/uploads/image',
  helperText = 'Upload JPG, PNG, WebP, or GIF (max 5 MB), or paste an image URL.',
}) {
  const inputId = useId();
  const fileInputId = useId();
  const [uploading, setUploading] = useState(false);
  const { notify } = useToast();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const data = await apiRequest(endpoint, { method: 'POST', body: formData });
      onChange(data.url);
      notify('Image uploaded.', 'success');
    } catch (err) {
      notify(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="sp-field">
      <label className="sp-label" htmlFor={inputId}>
        <ImagePlus size={15} aria-hidden="true" />
        {label}
      </label>
      {helperText && <p className="sp-hint">{helperText}</p>}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 220px', position: 'relative' }}>
          <input
            id={inputId}
            type="url"
            className="sp-input"
            placeholder="https://... or upload a file"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
          />
        </div>

        <label htmlFor={fileInputId} className="btn btn-sm" style={{ cursor: 'pointer' }}>
          <Upload size={14} aria-hidden="true" />
          {uploading ? 'Uploading...' : 'Upload'}
        </label>
        <input
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFile}
          className="visually-hidden"
          disabled={uploading}
        />

        {value && (
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => onChange('')}
            aria-label={`Remove ${label}`}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {value && (
        <div
          style={{
            marginTop: '0.45rem',
            border: '1.5px solid var(--border-ink)',
            background: 'var(--bg-pure)',
            padding: '0.4rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.75rem',
            maxInlineSize: '100%',
          }}
        >
          <img
            src={value}
            alt={`${label} preview`}
            style={{ blockSize: '56px', inlineSize: '96px', objectFit: 'cover', border: '1px solid var(--border-soft)' }}
          />
          <span className="font-mono" style={{ fontSize: '0.72rem', overflowWrap: 'anywhere', color: 'var(--ink-muted)' }}>
            <Link2 size={12} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '4px' }} />
            {value}
          </span>
        </div>
      )}
    </div>
  );
}
