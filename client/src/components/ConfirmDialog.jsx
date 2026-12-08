import { useEffect, useId, useRef } from 'react';

export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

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
    onCancel?.();
  };

  return (
    <dialog
      ref={dialogRef}
      className="sp-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
    >
      <div style={{ padding: '1.35rem' }}>
        <h1
          id={titleId}
          className="font-display"
          style={{ margin: '0 0 0.65rem', fontSize: '1.25rem' }}
        >
          {title}
        </h1>
        <p id={descId} style={{ margin: '0 0 1.4rem', color: 'var(--ink-muted)' }}>
          {message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            autoFocus
            disabled={busy}
            onClick={() => dialogRef.current?.close()}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${destructive ? 'btn-danger' : 'btn-primary'}`}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
