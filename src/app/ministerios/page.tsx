import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AniversariantesView } from "@/components/AniversariantesView";
import { AppHeader } from "@/components/AppHeader";

export const metadata: Metadata = {
  title: "Ministérios - Agência LBC",
};

// Mesmos cadastros dos Aniversariantes, ordenados pelo nome do ministério.
export default async function MinisteriosPage() {
  if (!(await getSession())) redirect("/login");

  return (
    <div className="app-page-shell">
      <AppHeader ativo="ministerios" />
      <div className="app-page-content">
        <AniversariantesView porMinisterio />
      </div>
    </div>
  );
}
