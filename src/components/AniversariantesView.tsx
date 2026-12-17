"use client";

import { useEffect, useMemo, useState } from "react";
import { Aniversariante, fmtDiaMes } from "@/types";
import { ehAniversarioHoje, ehAniversarioNaSemana, ordenarPorProximoAniversario } from "@/lib/aniversariantes";
import { useToasts } from "@/hooks/useToasts";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useSession } from "./SessionProvider";
import { canWrite } from "@/lib/permissions";
import { FotoAniversariante } from "./FotoAniversariante";
import { ToastContainer } from "./ToastContainer";
import { AniversarianteModal } from "./AniversarianteModal";
import { ConfirmModal } from "./ConfirmModal";

type SavePayload = { nome: string; ministerio: string; cargo: string; instagram: string; dia: number | null; mes: number | null };

function destaqueClasse(a: Aniversariante): string {
  if (ehAniversarioHoje(a)) return "aniversariante-hoje";
  if (ehAniversarioNaSemana(a)) return "aniversariante-semana";
  return "";
}

// porMinisterio: aba Ministérios — mesmos cadastros, em ordem de ministério (sem ministério vai pro fim) e com a foto primeiro.
export function AniversariantesView({ porMinisterio = false }: { porMinisterio?: boolean }) {
  const [lista, setLista] = useState<Aniversariante[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Aniversariante | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Aniversariante | null>(null);
  const { toasts, toast } = useToasts();
  const isMobile = useIsMobile();
  const session = useSession();
  const writable = canWrite(session);
  // Qualquer nível logado atualiza as informações; cadastrar e apagar continuam só com Master/Diretor.
  const podeEditar = !!session;

  function carregar() {
    fetch("/api/aniversariantes")
      .then((r) => r.json())
      .then((data) => setLista(data))
      .catch(() => toast("Erro ao carregar aniversariantes", "error"))
      .finally(() => setLoading(false));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(carregar, []);

  const filtrada = useMemo(() => {
    const base = porMinisterio
      ? [...lista].sort(
          (a, b) =>
            Number(!a.ministerio.trim()) - Number(!b.ministerio.trim()) ||
            a.ministerio.trim().localeCompare(b.ministerio.trim(), "pt-BR") ||
            a.nome.localeCompare(b.nome, "pt-BR")
        )
      : ordenarPorProximoAniversario(lista);
    if (!busca.trim()) return base;
    const q = busca.toLowerCase();
    return base.filter((a) => a.nome.toLowerCase().includes(q) || a.ministerio.toLowerCase().includes(q));
  }, [lista, busca, porMinisterio]);

  function openNew() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(a: Aniversariante) {
    setEditing(a);
    setModalOpen(true);
  }

  async function handleSave(data: SavePayload, id?: string) {
    try {
      const res = await fetch(id ? `/api/aniversariantes/${id}` : "/api/aniversariantes", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      const salvo = await res.json();
      setLista((prev) => (id ? prev.map((a) => (a.id === id ? salvo : a)) : [...prev, salvo]));
      toast(id ? "Aniversariante atualizado!" : "Aniversariante cadastrado!", "success");
      setModalOpen(false);
    } catch {
      toast("Erro ao salvar aniversariante", "error");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/aniversariantes/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setLista((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast("Aniversariante removido", "info");
    } catch {
      toast("Erro ao remover aniversariante", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="performance-shell">
      <div className="fixas-header">
        <div>
          <h2 className="fixas-title">{porMinisterio ? "Ministérios" : "Aniversariantes"}</h2>
          <p className="fixas-subtitle">{porMinisterio ? "Pastores e líderes em ordem de ministério" : "Pastores e líderes do ministério"}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nome ou ministério..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{ maxWidth: 260 }}
          />
          {writable && (
            <button className="btn btn-accent" onClick={openNew}>
              <i className="fas fa-plus" /> {porMinisterio ? "Cadastrar" : "Aniversariante"}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Carregando...</p>
        </div>
      ) : filtrada.length === 0 ? (
        <div className="empty-state">
          <p>Nenhum aniversariante encontrado.</p>
        </div>
      ) : isMobile ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {!porMinisterio && <th>Data</th>}
                <th aria-label="Foto" style={{ width: 69 }} />
                <th>Nome</th>
                <th>{porMinisterio ? "Ministério(s)" : "Cargo"}</th>
                {porMinisterio && <th>Data</th>}
              </tr>
            </thead>
            <tbody>
              {filtrada.map((a) => (
                <tr
                  key={a.id}
                  className={destaqueClasse(a)}
                  onClick={podeEditar ? () => openEdit(a) : undefined}
                  style={podeEditar ? { cursor: "pointer" } : undefined}
                >
                  {!porMinisterio && <td>{fmtDiaMes(a.dia, a.mes)}</td>}
                  <td>
                    <FotoAniversariante foto={a.foto} nome={a.nome} size={51} />
                  </td>
                  <td>
                    <b>{a.nome}</b>
                  </td>
                  <td>{(porMinisterio ? a.ministerio : a.cargo) || "—"}</td>
                  {porMinisterio && <td>{fmtDiaMes(a.dia, a.mes)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {!porMinisterio && <th>Data</th>}
                <th aria-label="Foto" style={{ width: 75 }} />
                <th>Nome</th>
                <th>Ministério(s)</th>
                <th>Cargo Eclesiástico</th>
                {porMinisterio && <th>Data</th>}
                <th>Instagram</th>
                {podeEditar && <th style={{ textAlign: "center" }}>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {filtrada.map((a) => (
                <tr key={a.id} className={destaqueClasse(a)}>
                  {!porMinisterio && <td>{fmtDiaMes(a.dia, a.mes)}</td>}
                  <td>
                    <FotoAniversariante foto={a.foto} nome={a.nome} size={57} />
                  </td>
                  <td>
                    <b>{a.nome}</b>
                  </td>
                  <td>{a.ministerio || "—"}</td>
                  <td>{a.cargo || "—"}</td>
                  {porMinisterio && <td>{fmtDiaMes(a.dia, a.mes)}</td>}
                  <td>
                    {a.instagram ? (
                      <a href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noreferrer">
                        @{a.instagram}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  {podeEditar && (
                    <td>
                      <div className="tbl-actions">
                        <button className="tbl-action-icon" onClick={() => openEdit(a)} title="Editar">
                          <i className="fas fa-pen" />
                        </button>
                        {writable && (
                          <button className="tbl-action-icon danger" onClick={() => setDeleteTarget(a)} title="Apagar">
                            <i className="fas fa-trash" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ToastContainer toasts={toasts} />

      {podeEditar && <AniversarianteModal open={modalOpen} editing={editing} onClose={() => setModalOpen(false)} onSave={handleSave} />}

      {writable && (
        <ConfirmModal
          open={!!deleteTarget}
          title="Apagar aniversariante?"
          text={`Apagar "${deleteTarget?.nome || "este aniversariante"}" permanentemente?`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
