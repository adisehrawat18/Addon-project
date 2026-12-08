import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { SectionContentEditor } from './SectionContentEditor.jsx';

const AVAILABLE_SECTION_TEMPLATES = [
  { type: 'about', title: 'About the Event', subtitle: 'Overview & key highlights', data: { body: '', highlights: [], showGallery: true, showVideo: true } },
  { type: 'schedule', title: 'Event Schedule', subtitle: 'Session timeline', data: { items: [] } },
  { type: 'speakers', title: 'Speakers & Guests', subtitle: 'Featured voices', data: { items: [] } },
  { type: 'sponsors', title: 'Sponsors', subtitle: 'Event partners', data: { items: [] } },
  { type: 'venue', title: 'Venue Details', subtitle: 'Directions & access', data: { notes: '', landmarks: '', accessibilityInfo: '' } },
  { type: 'faqs', title: 'FAQs', subtitle: 'Common questions', data: { items: [] } },
  { type: 'contact', title: 'Contact Information', subtitle: 'Reach the team', data: { note: '', supportHours: '' } },
];

export function SectionListEditor({ sections = [], onChange }) {
  const [expandedId, setExpandedId] = useState(sections[0]?.id || null);
  const [dragIndex, setDragIndex] = useState(null);

  const moveSection = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= sections.length || fromIdx === toIdx) return;
    const next = [...sections];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange(next);
  };

  const addSection = (tpl) => {
    const newSec = {
      id: `sec-${tpl.type}-${Date.now()}`,
      type: tpl.type,
      title: tpl.title,
      subtitle: tpl.subtitle,
      enabled: true,
      data: structuredClone(tpl.data),
    };
    onChange([...sections, newSec]);
    setExpandedId(newSec.id);
  };

  const removeSection = (idx) => {
    onChange(sections.filter((_, i) => i !== idx));
  };

  const toggleEnabled = (idx) => {
    const next = [...sections];
    next[idx] = { ...next[idx], enabled: next[idx].enabled === false };
    onChange(next);
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div
        style={{
          padding: '0.85rem 1rem',
          border: '1.5px dashed var(--border-ink)',
          background: 'var(--bg-sheet)',
        }}
      >
        <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
          ADD SECTION TO PAGE
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {AVAILABLE_SECTION_TEMPLATES.map((tpl) => (
            <button
              key={tpl.type}
              type="button"
              className="btn btn-sm"
              onClick={() => addSection(tpl)}
            >
              <Plus size={13} aria-hidden="true" />
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      <p className="sp-hint">
        Tip: Drag any section row by its handle OR use the Up/Down arrow buttons to reorder how sections appear on your public page.
      </p>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {sections.map((sec, idx) => {
          const isExpanded = expandedId === sec.id;
          return (
            <div
              key={sec.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  moveSection(dragIndex, idx);
                }
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              style={{
                border: '1.5px solid var(--border-ink)',
                background: 'var(--bg-pure)',
                padding: '0.85rem 1rem',
                opacity: dragIndex === idx ? 0.6 : sec.enabled === false ? 0.68 : 1,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <span
                    title="Drag to reorder"
                    style={{ cursor: 'grab', display: 'inline-flex', color: 'var(--ink-muted)' }}
                    aria-hidden="true"
                  >
                    <GripVertical size={18} />
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : sec.id)}
                    style={{ paddingInline: '0.4rem' }}
                  >
                    {isExpanded ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                    <strong>{sec.title}</strong>
                  </button>
                  <span className="stamp">{sec.type}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, idx - 1)}
                    aria-label={`Move ${sec.title} up`}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, idx + 1)}
                    aria-label={`Move ${sec.title} down`}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => toggleEnabled(idx)}
                    aria-label={sec.enabled === false ? `Show ${sec.title}` : `Hide ${sec.title}`}
                    title={sec.enabled === false ? 'Hidden on page — click to show' : 'Visible on page — click to hide'}
                  >
                    {sec.enabled === false ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => removeSection(idx)}
                    aria-label={`Remove ${sec.title}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div style={{ marginTop: '0.85rem' }}>
                  <SectionContentEditor
                    section={sec}
                    onChange={(updated) => {
                      const next = [...sections];
                      next[idx] = updated;
                      onChange(next);
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
