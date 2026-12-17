"use client";

import { FormEvent, useEffect, useState } from "react";
import { Assunto } from "@/types";
import { useModal } from "@/hooks/useModal";

interface FormState {
  tema: string;
  descricao: string;
  encaminhamento: string;
  responsavel: string;
}

const empty = (): FormState => ({ tema: "", descricao: "", encaminhamento: "", responsavel: "" });

interface Props {
  open: boolean;
  editing: Assunto | null;
  onClose: () => void;
  onSave: (data: FormState, id?: string) => void;
}

export function AssuntoModal({ open, editing, onClose, onSave }: Props) {
  const janela = useModal(open, onClose);
  const [form, setForm] = useState<FormState>(empty());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        tema: editing.tema,
        descricao: editing.descricao,
        encaminhamento: editing.encaminhamento,
        responsavel: editing.responsavel,
      });
    } else {
      setForm(empty());
    }
    setError("");
  }, [open, editing]);

  if (!open) return null;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.tema.trim()) {
      setError("Preencha o tema do assunto");
      return;
    }
    onSave(form, editing?.id);
  }

  return (
    <div className="modal-overlay open">
      <div className="modal-box" ref={janela} role="dialog" aria-modal="true" aria-label={editing ? "Editar Assunto" : "Novo Assunto"} tabIndex={-1} style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <span className="modal-title">{editing ? "Editar Assunto" : "Novo Assunto"}</span>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="assunto-campo-1">
              Tema <span>*</span>
            </label>
            <input id="assunto-campo-1"
              type="text"
              className="form-control"
              placeholder="Assunto tratado"
              value={form.tema}
              onChange={(e) => set("tema", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="assunto-campo-2">Descrição</label>
            <textarea id="assunto-campo-2"
              className="form-control"
              rows={3}
              placeholder="Detalhes do que foi discutido"
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="assunto-campo-3">Encaminhamento</label>
            <textarea id="assunto-campo-3"
              className="form-control"
              rows={3}
              placeholder="O que ficou decidido / próximos passos"
              value={form.encaminhamento}
              onChange={(e) => set("encaminhamento", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="assunto-campo-4">Responsável</label>
            <input id="assunto-campo-4"
              type="text"
              className="form-control"
              placeholder="Quem vai encaminhar"
              value={form.responsavel}
              onChange={(e) => set("responsavel", e.target.value)}
            />
          </div>

          {error && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>{error}</div>}

          <div className="form-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-accent">
              <i className="fas fa-save" /> Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
