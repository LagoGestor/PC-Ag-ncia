import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { PrismaClient } from "../src/generated/prisma/client";

neonConfig.webSocketConstructor = ws;
neonConfig.poolQueryViaFetch = true;

const MIGRACAO = "demandante-v1";

// Roda uma vez só: "Área" virou "Demandante", e as opções que saíram passam a ser Lagoinha Brasília.
async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
  if (await prisma.migracao.findUnique({ where: { id: MIGRACAO } })) {
    await prisma.$disconnect();
    return;
  }
  const where = { area: { in: ["Comunicação", "Ministérios LBC"] } };
  // Fica no log do deploy o valor antigo de cada uma, caso seja preciso desfazer.
  console.log("Antes da conversão:", JSON.stringify(await prisma.tarefa.findMany({ where, select: { id: true, area: true } })));
  const r = await prisma.tarefa.updateMany({ where, data: { area: "Lagoinha Brasília" } });
  await prisma.migracao.create({ data: { id: MIGRACAO } });
  console.log(`Demandante migrado: ${r.count} tarefa(s) passaram para Lagoinha Brasília`);
  await prisma.$disconnect();
}

main();
