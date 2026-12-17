"use client";

import { useModal } from "@/hooks/useModal";
interface Props {
  open: boolean;
  text: string;
  title?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({ open, text, title = "Apagar tarefa?", onCancel, onConfirm }: Props) {
  const janela = useModal(open, onCancel);
  if (!open) return null;
  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box confirm-modal" ref={janela} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div className="confirm-icon">
          <i className="fas fa-trash" />
        </div>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="form-footer" style={{ justifyContent: "center" }}>
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            <i className="fas fa-trash" /> Apagar
          </button>
        </div>
      </div>
    </div>
  );
}
