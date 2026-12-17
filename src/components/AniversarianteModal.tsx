"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Aniversariante, MESES } from "@/types";
import { resizeImageToDataUrl } from "@/lib/imagem";
import { useModal } from "@/hooks/useModal";

type FormState = {
  foto: string;
  nome: string;
  ministerio: string;
  cargo: string;
  instagram: string;
  dia: string;
  mes: string;
};

const empty: FormState = { foto: "", nome: "", ministerio: "", cargo: "", instagram: "", dia: "", mes: "" };

interface Props {
  open: boolean;
  editing: Aniversariante | null;
  onClose: () => void;
  onSave: (data: { foto: string; nome: string; ministerio: string; cargo: string; instagram: string; dia: number | null; mes: number | null }, id?: string) => void;
}

export function AniversarianteModal({ open, editing, onClose, onSave }: Props) {
  const janela = useModal(open, onClose);
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        foto: editing.foto ?? "",
        nome: editing.nome,
        ministerio: editing.ministerio,
        cargo: editing.cargo,
        instagram: editing.instagram,
        dia: editing.dia ? String(editing.dia) : "",
        mes: editing.mes ? String(editing.mes) : "",
      });
    } else {
      setForm(empty);
    }
    setError("");
  }, [open, editing]);

  if (!open) return null;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleFoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      set("foto", await resizeImageToDataUrl(file, 240));
      setError("");
    } catch {
      setError("Não foi possível usar essa imagem.");
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.nome.trim()) {
      setError("Preencha o nome.");
      return;
    }
    onSave(
      {
        foto: form.foto,
        nome: form.nome.trim(),
        ministerio: form.ministerio.trim(),
        cargo: form.cargo.trim(),
        instagram: form.instagram.trim(),
        dia: form.dia ? Number(form.dia) : null,
        mes: form.mes ? Number(form.mes) : null,
      },
      editing?.id
    );
  }

  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" ref={janela} role="dialog" aria-modal="true" aria-label={editing ? "Editar Aniversariante" : "Novo Aniversariante"} tabIndex={-1}>
        <div className="modal-header">
          <span className="modal-title">{editing ? "Editar Aniversariante" : "Novo Aniversariante"}</span>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Foto</label>
            <div className="cadastrar-login-foto-row">
              {form.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.foto} alt="" className="cadastrar-login-foto-preview" />
              ) : (
                <div className="cadastrar-login-foto-placeholder">
                  <i className="fas fa-user" />
                </div>
              )}
              <label className="btn btn-ghost btn-sm">
                <i className="fas fa-camera" /> {form.foto ? "Trocar foto" : "Cadastrar foto"}
                <input type="file" accept="image/*" onChange={handleFoto} style={{ display: "none" }} />
              </label>
              {form.foto && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("foto", "")}>
                  Remover
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="aniversariante-campo-1">
              Nome <span>*</span>
            </label>
            <input id="aniversariante-campo-1"
              type="text"
              className="form-control"
              placeholder="Nome completo"
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="aniversariante-campo-2">Dia</label>
              <select id="aniversariante-campo-2" className="form-control" value={form.dia} onChange={(e) => set("dia", e.target.value)}>
                <option value="">—</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="aniversariante-campo-3">Mês</label>
              <select id="aniversariante-campo-3" className="form-control" value={form.mes} onChange={(e) => set("mes", e.target.value)}>
                <option value="">—</option>
                {MESES.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="aniversariante-campo-4">Ministério(s)</label>
            <input id="aniversariante-campo-4"
              type="text"
              className="form-control"
              placeholder="Ex.: Global, Hero..."
              value={form.ministerio}
              onChange={(e) => set("ministerio", e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="aniversariante-campo-5">Cargo eclesiástico</label>
              <input id="aniversariante-campo-5"
                type="text"
                className="form-control"
                placeholder="Ex.: Pastor, Diácono..."
                value={form.cargo}
                onChange={(e) => set("cargo", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="aniversariante-campo-6">Instagram</label>
              <input id="aniversariante-campo-6"
                type="text"
                className="form-control"
                placeholder="@usuario"
                value={form.instagram}
                onChange={(e) => set("instagram", e.target.value.replace(/^@/, ""))}
              />
            </div>
          </div>

          {error && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>{error}</div>}

          <div className="form-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-accent">
              <i className="fas fa-check" /> Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
