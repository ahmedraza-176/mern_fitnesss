import Modal from './Modal';

export default function ConfirmDialog({ open, title = 'Are you sure?', message, extra, confirmLabel = 'Delete', danger = true, onConfirm, onCancel, busy }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <div className="confirm-message">{message}</div>
      {extra}
      <div className="modal-actions">
        <button type="button" className="button button-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className={danger ? 'button button-danger' : 'button button-primary'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
