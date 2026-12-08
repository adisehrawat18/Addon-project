import { Plus, Trash2 } from 'lucide-react';
import { ImageUploadField } from '../ImageUploadField.jsx';

export function SectionContentEditor({ section, onChange }) {
  const data = section.data || {};

  const updateMeta = (key, val) => {
    onChange({ ...section, [key]: val });
  };

  const updateData = (key, val) => {
    onChange({ ...section, data: { ...data, [key]: val } });
  };

  return (
    <div style={{ display: 'grid', gap: '1rem', paddingTop: '0.9rem', borderBlockStart: '1px solid var(--border-soft)' }}>
      <div className="sp-grid-2">
        <div className="sp-field" style={{ marginBlockEnd: 0 }}>
          <label className="sp-label" htmlFor={`sec-title-${section.id}`}>Section Title</label>
          <input
            id={`sec-title-${section.id}`}
            type="text"
            className="sp-input"
            value={section.title}
            onChange={(e) => updateMeta('title', e.target.value)}
          />
        </div>
        <div className="sp-field" style={{ marginBlockEnd: 0 }}>
          <label className="sp-label" htmlFor={`sec-sub-${section.id}`}>Subtitle</label>
          <input
            id={`sec-sub-${section.id}`}
            type="text"
            className="sp-input"
            value={section.subtitle || ''}
            onChange={(e) => updateMeta('subtitle', e.target.value)}
          />
        </div>
      </div>

      {section.type === 'about' && (
        <>
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor={`sec-about-body-${section.id}`}>About Narrative</label>
            <textarea
              id={`sec-about-body-${section.id}`}
              className="sp-textarea"
              value={data.body || ''}
              onChange={(e) => updateData('body', e.target.value)}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <strong style={{ fontSize: '0.88rem' }}>Bullet Highlights</strong>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateData('highlights', [...(data.highlights || []), 'New highlight'])}
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {(data.highlights || []).map((hl, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.45rem' }}>
                <input
                  type="text"
                  className="sp-input"
                  value={hl}
                  onChange={(e) => {
                    const next = [...(data.highlights || [])];
                    next[idx] = e.target.value;
                    updateData('highlights', next);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() =>
                    updateData(
                      'highlights',
                      (data.highlights || []).filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <label className="sp-choice-row">
              <input
                type="checkbox"
                checked={data.showGallery !== false}
                onChange={(e) => updateData('showGallery', e.target.checked)}
              />
              <span>Display uploaded event gallery images</span>
            </label>
            <label className="sp-choice-row">
              <input
                type="checkbox"
                checked={data.showVideo !== false}
                onChange={(e) => updateData('showVideo', e.target.checked)}
              />
              <span>Display promotional video embed</span>
            </label>
          </div>
        </>
      )}

      {section.type === 'schedule' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Schedule Slots</strong>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                updateData('items', [
                  ...(data.items || []),
                  {
                    id: `sch-${Date.now()}`,
                    time: '11:30 AM',
                    title: 'New Session',
                    track: 'Main Stage',
                    speaker: '',
                    description: '',
                  },
                ])
              }
            >
              <Plus size={14} aria-hidden="true" /> Add Slot
            </button>
          </div>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {(data.items || []).map((item, idx) => (
              <div
                key={item.id || idx}
                style={{ border: '1px solid var(--border-ink)', padding: '0.75rem', background: 'var(--bg-sheet)' }}
              >
                <div className="sp-grid-3" style={{ marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Time (e.g. 10:00 AM)"
                    value={item.time || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...item, time: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Session Title"
                    value={item.title || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...item, title: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Speaker / Track"
                    value={item.speaker || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...item, speaker: e.target.value };
                      updateData('items', next);
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Short description..."
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...item, description: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => updateData('items', data.items.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section.type === 'speakers' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Speakers &amp; Guests</strong>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                updateData('items', [
                  ...(data.items || []),
                  { id: `spk-${Date.now()}`, name: 'Guest Speaker', role: '', company: '', topic: '', bio: '', avatarUrl: '' },
                ])
              }
            >
              <Plus size={14} aria-hidden="true" /> Add Speaker
            </button>
          </div>
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {(data.items || []).map((spk, idx) => (
              <div
                key={spk.id || idx}
                style={{ border: '1px solid var(--border-ink)', padding: '0.85rem', background: 'var(--bg-sheet)' }}
              >
                <div className="sp-grid-2" style={{ marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Speaker Name"
                    value={spk.name || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spk, name: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Role / Title"
                    value={spk.role || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spk, role: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Company / Organization"
                    value={spk.company || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spk, company: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Talk Topic"
                    value={spk.topic || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spk, topic: e.target.value };
                      updateData('items', next);
                    }}
                  />
                </div>
                <ImageUploadField
                  label="Speaker Portrait (Optional)"
                  value={spk.avatarUrl || ''}
                  onChange={(url) => {
                    const next = [...data.items];
                    next[idx] = { ...spk, avatarUrl: url };
                    updateData('items', next);
                  }}
                />
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Short bio..."
                    value={spk.bio || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spk, bio: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => updateData('items', data.items.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section.type === 'sponsors' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Sponsors &amp; Partners</strong>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                updateData('items', [
                  ...(data.items || []),
                  { id: `spn-${Date.now()}`, name: 'Sponsor Name', tier: 'Gold Partner', logoUrl: '', website: '' },
                ])
              }
            >
              <Plus size={14} aria-hidden="true" /> Add Sponsor
            </button>
          </div>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {(data.items || []).map((spn, idx) => (
              <div
                key={spn.id || idx}
                style={{ border: '1px solid var(--border-ink)', padding: '0.8rem', background: 'var(--bg-sheet)' }}
              >
                <div className="sp-grid-3" style={{ marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Sponsor Name"
                    value={spn.name || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spn, name: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Tier (e.g. Title Partner)"
                    value={spn.tier || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spn, tier: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <input
                    type="url"
                    className="sp-input"
                    placeholder="Website https://..."
                    value={spn.website || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...spn, website: e.target.value };
                      updateData('items', next);
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <ImageUploadField
                      label="Sponsor Logo (Optional)"
                      value={spn.logoUrl || ''}
                      onChange={(url) => {
                        const next = [...data.items];
                        next[idx] = { ...spn, logoUrl: url };
                        updateData('items', next);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => updateData('items', data.items.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section.type === 'venue' && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor={`venue-notes-${section.id}`}>Arrival &amp; Venue Notes</label>
            <textarea
              id={`venue-notes-${section.id}`}
              className="sp-textarea"
              value={data.notes || ''}
              onChange={(e) => updateData('notes', e.target.value)}
            />
          </div>
          <div className="sp-grid-2">
            <div className="sp-field" style={{ marginBlockEnd: 0 }}>
              <label className="sp-label" htmlFor={`venue-land-${section.id}`}>Nearby Landmarks / Transit</label>
              <input
                id={`venue-land-${section.id}`}
                type="text"
                className="sp-input"
                value={data.landmarks || ''}
                onChange={(e) => updateData('landmarks', e.target.value)}
              />
            </div>
            <div className="sp-field" style={{ marginBlockEnd: 0 }}>
              <label className="sp-label" htmlFor={`venue-acc-${section.id}`}>Accessibility Details</label>
              <input
                id={`venue-acc-${section.id}`}
                type="text"
                className="sp-input"
                value={data.accessibilityInfo || ''}
                onChange={(e) => updateData('accessibilityInfo', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {section.type === 'faqs' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Questions &amp; Answers</strong>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                updateData('items', [
                  ...(data.items || []),
                  { id: `faq-${Date.now()}`, question: 'New Question?', answer: 'Clear answer here.' },
                ])
              }
            >
              <Plus size={14} aria-hidden="true" /> Add FAQ
            </button>
          </div>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {(data.items || []).map((faq, idx) => (
              <div
                key={faq.id || idx}
                style={{ border: '1px solid var(--border-ink)', padding: '0.75rem', background: 'var(--bg-sheet)', display: 'grid', gap: '0.5rem' }}
              >
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Question"
                    value={faq.question || ''}
                    onChange={(e) => {
                      const next = [...data.items];
                      next[idx] = { ...faq, question: e.target.value };
                      updateData('items', next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => updateData('items', data.items.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  className="sp-textarea"
                  style={{ minBlockSize: '72px' }}
                  placeholder="Answer"
                  value={faq.answer || ''}
                  onChange={(e) => {
                    const next = [...data.items];
                    next[idx] = { ...faq, answer: e.target.value };
                    updateData('items', next);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section.type === 'contact' && (
        <div className="sp-grid-2">
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor={`contact-note-${section.id}`}>Contact Message</label>
            <input
              id={`contact-note-${section.id}`}
              type="text"
              className="sp-input"
              value={data.note || ''}
              onChange={(e) => updateData('note', e.target.value)}
            />
          </div>
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor={`contact-hrs-${section.id}`}>Support Hours</label>
            <input
              id={`contact-hrs-${section.id}`}
              type="text"
              className="sp-input"
              value={data.supportHours || ''}
              onChange={(e) => updateData('supportHours', e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
