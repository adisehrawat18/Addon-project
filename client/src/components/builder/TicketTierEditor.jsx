import { Plus, Ticket, Trash2 } from 'lucide-react';

export function TicketTierEditor({
  ticketCategories = [],
  maxRegistrations,
  registrationStartDate,
  registrationEndDate,
  onChangeCategories,
  onChangeMeta,
}) {
  const addCategory = () => {
    onChangeCategories([
      ...ticketCategories,
      {
        name: 'New Pass Tier',
        description: 'Free registration tier',
        badge: 'FREE PASS',
        quantity: 50,
        registeredCount: 0,
        perks: [],
      },
    ]);
  };

  const updateCat = (idx, patch) => {
    const next = [...ticketCategories];
    next[idx] = { ...next[idx], ...patch };
    onChangeCategories(next);
  };

  const toDateInput = (val) => {
    if (!val) return '';
    try {
      return new Date(val).toISOString().slice(0, 16);
    } catch {
      return '';
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
        <div className="eyebrow" style={{ marginBottom: '0.75rem' }}>
          <Ticket size={14} aria-hidden="true" /> EVENT-WIDE CAPACITY &amp; REGISTRATION WINDOW
        </div>
        <div className="sp-grid-3">
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor="max-registrations">Max Registrations Cap</label>
            <input
              id="max-registrations"
              type="number"
              min="1"
              className="sp-input"
              value={maxRegistrations}
              onChange={(e) => onChangeMeta('maxRegistrations', Number(e.target.value || 1))}
            />
          </div>
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor="reg-start-date">Registrations Open At</label>
            <input
              id="reg-start-date"
              type="datetime-local"
              className="sp-input"
              value={toDateInput(registrationStartDate)}
              onChange={(e) => onChangeMeta('registrationStartDate', e.target.value)}
            />
          </div>
          <div className="sp-field" style={{ marginBlockEnd: 0 }}>
            <label className="sp-label" htmlFor="reg-end-date">Registrations Close At</label>
            <input
              id="reg-end-date"
              type="datetime-local"
              className="sp-input"
              value={toDateInput(registrationEndDate)}
              onChange={(e) => onChangeMeta('registrationEndDate', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong>Free Ticket Categories ({ticketCategories.length})</strong>
        <button type="button" className="btn btn-sm btn-primary" onClick={addCategory}>
          <Plus size={14} aria-hidden="true" /> Add Ticket Tier
        </button>
      </div>

      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {ticketCategories.map((cat, idx) => (
          <div key={cat._id || idx} className="press-card-flat" style={{ padding: '1rem', background: 'var(--bg-pure)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span className="stamp">TIER #{idx + 1} · {cat.registeredCount || 0} REGISTERED</span>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={ticketCategories.length <= 1 || (cat.registeredCount || 0) > 0}
                title={(cat.registeredCount || 0) > 0 ? 'Cannot remove a tier that already has participants' : 'Remove tier'}
                onClick={() => onChangeCategories(ticketCategories.filter((_, i) => i !== idx))}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="sp-grid-3">
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor={`cat-name-${idx}`}>Category Name</label>
                <input
                  id={`cat-name-${idx}`}
                  type="text"
                  className="sp-input"
                  value={cat.name}
                  onChange={(e) => updateCat(idx, { name: e.target.value })}
                  placeholder="e.g. Student Pass"
                />
              </div>
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor={`cat-qty-${idx}`}>Seat Quantity</label>
                <input
                  id={`cat-qty-${idx}`}
                  type="number"
                  min={Math.max(1, cat.registeredCount || 0)}
                  className="sp-input"
                  value={cat.quantity}
                  onChange={(e) => updateCat(idx, { quantity: Number(e.target.value || 1) })}
                />
              </div>
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor={`cat-badge-${idx}`}>Pass Badge</label>
                <input
                  id={`cat-badge-${idx}`}
                  type="text"
                  className="sp-input"
                  value={cat.badge || ''}
                  onChange={(e) => updateCat(idx, { badge: e.target.value })}
                  placeholder="FREE PASS"
                />
              </div>
            </div>

            <div className="sp-grid-2" style={{ marginTop: '0.75rem' }}>
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor={`cat-desc-${idx}`}>Tier Description</label>
                <input
                  id={`cat-desc-${idx}`}
                  type="text"
                  className="sp-input"
                  value={cat.description || ''}
                  onChange={(e) => updateCat(idx, { description: e.target.value })}
                />
              </div>
              <div className="sp-field" style={{ marginBlockEnd: 0 }}>
                <label className="sp-label" htmlFor={`cat-perks-${idx}`}>Included Perks (comma-separated)</label>
                <input
                  id={`cat-perks-${idx}`}
                  type="text"
                  className="sp-input"
                  value={(cat.perks || []).join(', ')}
                  onChange={(e) =>
                    updateCat(idx, {
                      perks: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
