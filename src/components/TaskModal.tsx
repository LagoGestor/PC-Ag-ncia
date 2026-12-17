"use client";

import { FormEvent, useEffect, useState } from "react";
import { AREAS, DIAS_SEMANA, MINISTERIOS, REDES_SOCIAIS_TAREFA, RESPONSAVEIS, RESPONSAVEL_ARMAZENAR, STATUSES, Status, Tarefa, TIPOS, TIPOS_CRONOGRAMA_POSTAGENS, slugify } from "@/types";
import { useSession } from "./SessionProvider";
import { canEditTarefa, canWrite } from "@/lib/permissions";
import { useModal } from "@/hooks/useModal";

type FormState = {
  tarefa: string;
  area: string;
  ministerio: string;
  tipo: string;
  redeSocial: string;
  responsavel: string;
  descricao: string;
  link: string;
  linksExtras: string;
  solicitacao: string;
  feedback: string;
  entrega: string;
  horarioPublicacao: string;
  status: Status;
  fixa: boolean;
  diaSemana: string;
};

const empty = (defaultResponsavel?: string): FormState => ({
  tarefa: "",
  area: "",
  ministerio: "",
  tipo: "",
  redeSocial: "",
  responsavel: defaultResponsavel ?? "",
  descricao: "",
  link: "",
  linksExtras: "",
  solicitacao: new Date().toISOString().split("T")[0],
  feedback: "",
  entrega: "",
  horarioPublicacao: "",
  status: "Ativa",
  fixa: false,
  diaSemana: "",
});

interface Props {
  open: boolean;
  editing: Tarefa | null;
  onClose: () => void;
  onSave: (data: FormState, id?: string) => void;
  onGenerate: (t: Tarefa) => void;
  onDelete?: (t: Tarefa) => void;
  responsaveisOptions?: string[];
  defaultResponsavel?: string;
}

export function TaskModal({ open, editing, onClose, onSave, onGenerate, onDelete, responsaveisOptions, defaultResponsavel }: Props) {
  const janela = useModal(open, onClose);
  const [form, setForm] = useState<FormState>(empty());
  const [extraLinks, setExtraLinks] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const session = useSession();
  const gestor = canWrite(session);
  // Executor edita só as próprias tarefas (as demais abrem somente leitura) e cria tarefas só pra si; apagar/trocar responsável é do gestor.
  const readOnly = !(editing ? canEditTarefa(session, editing.responsavel) : !!session);
  const opcoesResponsavel = responsaveisOptions ?? RESPONSAVEIS;
  const opcoesTipo = session?.nivel === "DIRETOR_CONTEUDO" ? TIPOS_CRONOGRAMA_POSTAGENS : TIPOS;
  const responsavelPadrao = defaultResponsavel;

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        tarefa: editing.tarefa,
        area: editing.area,
        ministerio: editing.ministerio ?? "",
        tipo: editing.tipo,
        redeSocial: editing.redeSocial ?? "",
        responsavel: editing.responsavel,
        descricao: editing.descricao,
        link: editing.link,
        linksExtras: editing.linksExtras,
        solicitacao: editing.solicitacao,
        feedback: editing.feedback,
        entrega: editing.entrega,
        horarioPublicacao: editing.horarioPublicacao,
        status: editing.status,
        fixa: editing.fixa,
        diaSemana: editing.diaSemana,
      });
      setExtraLinks(editing.linksExtras ? editing.linksExtras.split("\n").filter(Boolean) : []);
    } else {
      setForm(empty(responsavelPadrao));
      setExtraLinks([]);
    }
    setError("");
    setAdded(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing, responsavelPadrao]);

  if (!open) return null;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    if (readOnly) return;
    setForm((f) => ({ ...f, [key]: value }));
  }

  // Nome oficial do ministério digitado (ignora maiúsculas e acentos); null se não existe na lista.
  // O valor já salvo na tarefa é aceito mesmo que tenha saído da lista.
  function ministerioOficial(): string | null {
    const digitado = form.ministerio.trim();
    if (!digitado || digitado === editing?.ministerio) return digitado;
    return MINISTERIOS.find((m) => slugify(m) === slugify(digitado)) ?? null;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (readOnly) return;
    if (!form.tarefa.trim() || !form.area || !form.responsavel) {
      setError("Preencha os campos obrigatórios");
      return;
    }
    if (form.fixa && !form.diaSemana) {
      setError("Selecione o dia da semana da atividade fixa");
      return;
    }
    const ministerio = ministerioOficial();
    if (ministerio === null) {
      setError("Escolha um Ministério da lista ou deixe o campo em branco");
      return;
    }
    onSave({ ...form, ministerio, linksExtras: extraLinks.map((l) => l.trim()).filter(Boolean).join("\n") }, editing?.id);
  }

  return (
    <div className="modal-overlay open">
      <div className="modal-box task-modal-box" ref={janela} role="dialog" aria-modal="true" aria-label={editing ? "Editar Tarefa" : "Nova Tarefa"} tabIndex={-1}>
        <div className="modal-header">
          <span className="modal-title">{editing ? "Editar Tarefa" : "Nova Tarefa"}</span>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          {editing?.fixa && (
            <div className="card-badge badge-cancelado" style={{ marginBottom: 14 }}>
              <i className="fas fa-repeat" style={{ marginRight: 6 }} />
              Atividade fixa da semana · {editing.diaSemana}
            </div>
          )}
          <div className="task-modal-fields">
          <div className="form-group">
            <label htmlFor="task-campo-1">
              Título da tarefa <span>*</span>
            </label>
            <input id="task-campo-1"
              type="text"
              className="form-control"
              placeholder="Descreva a tarefa brevemente"
              value={form.tarefa}
              onChange={(e) => set("tarefa", e.target.value)}
              disabled={readOnly}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-2">
                Demandante <span>*</span>
              </label>
              <select id="task-campo-2"
                className="form-control"
                value={form.area}
                onChange={(e) => set("area", e.target.value)}
                disabled={readOnly}
                required
              >
                <option value="" disabled>
                  Selecione...
                </option>
                {form.area && !AREAS.includes(form.area) && <option>{form.area}</option>}
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="task-campo-3">Ministério</label>
              <input id="task-campo-3"
                type="search"
                list="lista-ministerios"
                className="form-control"
                placeholder="Digite para buscar..."
                autoComplete="off"
                value={form.ministerio}
                onFocus={(e) => e.target.select()}
                onChange={(e) => set("ministerio", e.target.value)}
                disabled={readOnly}
              />
              <datalist id="lista-ministerios">
                {MINISTERIOS.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-4">
                Responsável <span>*</span>
              </label>
              <select id="task-campo-4"
                className="form-control"
                value={form.responsavel}
                onChange={(e) => set("responsavel", e.target.value)}
                disabled={readOnly || !gestor || opcoesResponsavel.length === 1}
                required
              >
                <option value="" disabled>
                  Selecione...
                </option>
                {opcoesResponsavel.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-5">Tipo</label>
              <select id="task-campo-5"
                className="form-control"
                value={form.tipo}
                onChange={(e) => set("tipo", e.target.value)}
                disabled={readOnly}
              >
                <option value="">Selecione...</option>
                {opcoesTipo.map((tp) => (
                  <option key={tp}>{tp}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="task-campo-6">Rede Social</label>
              <select id="task-campo-6"
                className="form-control"
                value={form.redeSocial}
                onChange={(e) => set("redeSocial", e.target.value)}
                disabled={readOnly}
              >
                <option value="">Nenhuma</option>
                {REDES_SOCIAIS_TAREFA.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group task-modal-desc">
            <label htmlFor="task-campo-7">Descrição</label>
            <textarea id="task-campo-7"
              className="form-control"
              rows={3}
              placeholder="Detalhes, contexto, observações..."
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
              disabled={readOnly}
            />
          </div>

          <div className="form-group">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label style={{ marginBottom: 0 }}>Link</label>
              {!readOnly && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExtraLinks((prev) => [...prev, ""])}>
                  <i className="fas fa-plus" /> Link
                </button>
              )}
            </div>
            <input
              type="url"
              aria-label="Link"
              className="form-control"
              placeholder="https://..."
              value={form.link}
              onChange={(e) => set("link", e.target.value)}
              disabled={readOnly}
              style={{ marginTop: 6 }}
            />
            {extraLinks.map((valor, i) => (
              <div key={i} style={{ display: "flex", gap: 6, marginTop: 6 }}>
                <input
                  type="url"
                  aria-label={`Link extra ${i + 1}`}
                  className="form-control"
                  placeholder="https://..."
                  value={valor}
                  onChange={(e) => setExtraLinks((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))}
                  disabled={readOnly}
                />
                {!readOnly && (
                  <button
                    type="button"
                    className="tbl-action-icon danger"
                    title="Remover link"
                    onClick={() => setExtraLinks((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <i className="fas fa-times" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {!form.fixa && (
            <>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-8">
                Solicitação <span>*</span>
              </label>
              <input id="task-campo-8"
                type="date"
                className="form-control"
                value={form.solicitacao}
                onChange={(e) => set("solicitacao", e.target.value)}
                disabled={readOnly}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="task-campo-9">Feedback</label>
              <input id="task-campo-9"
                type="date"
                className="form-control"
                value={form.feedback}
                onChange={(e) => set("feedback", e.target.value)}
                disabled={readOnly}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-10">
                Entrega <span>*</span>
              </label>
              <input id="task-campo-10"
                type="date"
                className="form-control"
                value={form.entrega}
                onChange={(e) => set("entrega", e.target.value)}
                disabled={readOnly}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="task-campo-11">Horário de Entrega/Publicação</label>
              <input id="task-campo-11"
                type="time"
                className="form-control"
                value={form.horarioPublicacao}
                onChange={(e) => set("horarioPublicacao", e.target.value)}
                disabled={readOnly}
              />
            </div>
          </div>
            </>
          )}

          {form.fixa && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="task-campo-12">Horário de Entrega/Publicação</label>
                <input id="task-campo-12"
                  type="time"
                  className="form-control"
                  value={form.horarioPublicacao}
                  onChange={(e) => set("horarioPublicacao", e.target.value)}
                  disabled={readOnly}
                />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-campo-13">
                Status <span>*</span>
              </label>
              <select id="task-campo-13"
                className="form-control"
                value={form.status}
                onChange={(e) => set("status", e.target.value as Status)}
                disabled={readOnly}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {!readOnly && canWrite(session) && (
              <div className="form-group">
                <label htmlFor="task-campo-14">Periodicidade</label>
                <select id="task-campo-14"
                  className="form-control"
                  value={form.fixa ? "Fixa" : "Única"}
                  onChange={(e) => setForm((f) => ({ ...f, fixa: e.target.value === "Fixa", diaSemana: e.target.value === "Fixa" ? f.diaSemana : "" }))}
                >
                  <option>Única</option>
                  <option>Fixa</option>
                </select>
              </div>
            )}
          </div>

          {form.fixa && gestor && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="task-campo-15">
                  Dia da semana <span>*</span>
                </label>
                <select id="task-campo-15" className="form-control" value={form.diaSemana} onChange={(e) => set("diaSemana", e.target.value)}>
                  <option value="" disabled>
                    Selecione...
                  </option>
                  {DIAS_SEMANA.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>

              {editing?.fixa && (
                <div className="form-group">
                  <label>Adicionar à Lista</label>
                  <div className="form-toggle" role="group" aria-label="Adicionar à Lista">
                    <button
                      type="button"
                      className={added ? "active" : ""}
                      disabled={added}
                      onClick={() => {
                        // Tarefa em "Armazenar" só aparece em Direcionar — não entra na lista nem na agenda de ninguém.
                        if (form.responsavel === RESPONSAVEL_ARMAZENAR) {
                          setError("Escolha um responsável (diferente de Armazenar) para adicionar à lista.");
                          return;
                        }
                        setError("");
                        // Usa o que está no formulário agora (mesmo sem salvar), não o que estava salvo.
                        onGenerate({
                          ...editing,
                          tarefa: form.tarefa,
                          area: form.area,
                          ministerio: ministerioOficial() ?? "",
                          tipo: form.tipo,
                          redeSocial: form.redeSocial,
                          responsavel: form.responsavel,
                          descricao: form.descricao,
                          link: form.link,
                          linksExtras: extraLinks.map((l) => l.trim()).filter(Boolean).join("\n"),
                          horarioPublicacao: form.horarioPublicacao,
                          diaSemana: form.diaSemana,
                        });
                        setAdded(true);
                      }}
                    >
                      {added ? <><i className="fas fa-check" /> Sim</> : "Sim"}
                    </button>
                    <button type="button" className={!added ? "active" : ""} disabled={added}>
                      Não
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          </div>

          {error && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>{error}</div>}

          <div className="form-footer">
            {editing && onDelete && gestor && (
              <button
                type="button"
                className="btn btn-ghost dropdown-item-danger"
                style={{ marginRight: "auto" }}
                onClick={() => onDelete(editing)}
              >
                <i className="fas fa-trash" /> Apagar
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              {readOnly ? "Fechar" : "Cancelar"}
            </button>
            {!readOnly && (
              <button type="submit" className="btn btn-accent">
                <i className="fas fa-save" /> Salvar
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
