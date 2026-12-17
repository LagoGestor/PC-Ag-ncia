"use client";

import { RESPONSAVEL_ARMAZENAR, STATUSES, STATUS_COLORS, Tarefa } from "@/types";

interface Props {
  tarefas: Tarefa[];
  statusFilter: string | null;
  onToggle: (s: string) => void;
}

export function SummaryBar({ tarefas, statusFilter, onToggle }: Props) {
  const visible = tarefas.filter((t) => !t.arquivada && t.responsavel !== RESPONSAVEL_ARMAZENAR);
  const counts: Record<string, number> = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  visible.forEach((t) => {
    if (counts[t.status] !== undefined) counts[t.status]++;
  });

  return (
    <div id="summary-bar">
      {STATUSES.map((s) => (
        <button
          type="button"
          aria-pressed={statusFilter === s}
          key={s}
          className={`sum-pill${statusFilter === s ? " active" : ""}`}
          onClick={() => onToggle(s)}
          title={`${s}: ${counts[s]}`}
        >
          <span className="dot" style={{ background: STATUS_COLORS[s] }} />
          <span className="label">{s}</span>
          <span className="count">{counts[s]}</span>
        </button>
      ))}
      <div className="sum-total">
        <i className="fas fa-layer-group" />
        <span className="sum-total-label">Total:</span> <b>{visible.length}</b>
      </div>
    </div>
  );
}
