import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function ModalDialog({
  open,
  onClose,
  title,
  wide = false,
  children,
  footer = null,
  lightDismiss = true,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose?.();
  };

  const isOutside = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className={`sp-dialog ${wide ? 'sp-dialog-wide' : ''}`}
      aria-labelledby={titleId}
      closedby={lightDismiss ? 'any' : 'closerequest'}
      onClose={handleClose}
      onPointerDown={(e) => {
        if (!lightDismiss || !dialogRef.current) return;
        pressedOutsideRef.current = isOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (!lightDismiss || !dialogRef.current) return;
        if (pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
          dialogRef.current.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1rem 1.25rem',
          borderBlockEnd: '1.5px solid var(--border-ink)',
          background: 'var(--bg-paper)',
        }}
      >
        <h1
          id={titleId}
          className="font-display"
          style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}
        >
          {title}
        </h1>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div style={{ padding: '1.25rem', overflowY: 'auto', maxBlockSize: 'calc(88dvh - 130px)' }}>
        {children}
      </div>
      {footer ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            padding: '0.9rem 1.25rem',
            borderBlockStart: '1.5px solid var(--border-ink)',
            background: 'var(--bg-paper)',
          }}
        >
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
