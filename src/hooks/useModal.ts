"use client";

import { useEffect, useRef } from "react";

const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

// Comportamento de janela: o foco entra ao abrir e volta ao fechar, Tab não sai dela e Esc fecha
// (perguntando antes se algo foi digitado, pra não perder o que foi preenchido).
export function useModal(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const fechar = useRef(onClose);
  useEffect(() => {
    fechar.current = onClose;
  });

  useEffect(() => {
    const box = ref.current;
    if (!open || !box) return;
    const antes = document.activeElement as HTMLElement | null;
    let alterado = false;
    const marcar = () => {
      alterado = true;
    };

    function tecla(e: KeyboardEvent) {
      // com uma janela sobre a outra, só a de cima responde
      const abertas = document.querySelectorAll('[role="dialog"]');
      if (abertas[abertas.length - 1] !== box) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (!alterado || window.confirm("Descartar as alterações?")) fechar.current();
      } else if (e.key === "Tab") {
        const itens = [...box!.querySelectorAll<HTMLElement>(FOCAVEIS)].filter((el) => el.offsetParent !== null);
        if (itens.length === 0) return;
        const primeiro = itens[0];
        const ultimo = itens[itens.length - 1];
        const atual = document.activeElement;
        const fora = !box!.contains(atual);
        if (e.shiftKey && (fora || atual === primeiro || atual === box)) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && (fora || atual === ultimo)) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    }

    if (!box.contains(document.activeElement)) box.focus();
    box.addEventListener("input", marcar);
    document.addEventListener("keydown", tecla);
    return () => {
      box.removeEventListener("input", marcar);
      document.removeEventListener("keydown", tecla);
      antes?.focus();
    };
  }, [open]);

  return ref;
}
