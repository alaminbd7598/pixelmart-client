"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

/** Native dialog: focus stays inside and Escape closes it. */
export function Modal({
  title,
  onClose,
  wide = false,
  children,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="modal modal-bottom sm:modal-middle"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className={`modal-box sheet ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="sheet-handle sm:hidden" aria-hidden="true" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={id} className="text-xl font-bold">
            {title}
          </h2>
          <button type="button" className="btn btn-square btn-ghost btn-sm" aria-label="Close" onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Asks before something that is hard to undo. With `reasonLabel` a written reason is required. */
export function ConfirmModal({
  title,
  text,
  action,
  busy,
  reasonLabel,
  danger = true,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  busy: boolean;
  reasonLabel?: string;
  danger?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(String(new FormData(event.currentTarget).get("reason") ?? "").trim());
        }}
      >
        <p className="text-pretty leading-relaxed">{text}</p>
        {reasonLabel && (
          <label className="mt-5 block">
            <span className="mb-1.5 block font-medium">{reasonLabel}</span>
            <textarea name="reason" required minLength={5} maxLength={400} rows={3} className="textarea" />
          </label>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className={`btn ${danger ? "btn-error" : "btn-primary"}`} disabled={busy}>
            {busy ? "Working…" : action}
          </button>
        </div>
      </form>
    </Modal>
  );
}
