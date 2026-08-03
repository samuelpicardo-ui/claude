import { prisma } from "@/lib/prisma";

export function periodoFromParam(mes?: string) {
  const [ano, mesNum] = mes
    ? mes.split("-").map(Number)
    : [new Date().getFullYear(), new Date().getMonth() + 1];

  const inicio = new Date(ano, mesNum - 1, 1);
  const fim = new Date(ano, mesNum, 0, 23, 59, 59, 999);
  return { inicio, fim, chave: `${ano}-${String(mesNum).padStart(2, "0")}` };
}

export async function getFinanceiroDoPeriodo(mesParam?: string) {
  const { inicio, fim, chave } = periodoFromParam(mesParam);
  const agora = new Date();
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());

  const entries = await prisma.financeEntry.findMany({
    where: {
      OR: [
        { dataVencimento: { gte: inicio, lte: fim } },
        { dataPagamento: { gte: inicio, lte: fim } },
        {
          dataVencimento: { lt: inicio },
          statusReceita: { in: ["A_RECEBER", "EM_ATRASO"] },
        },
        {
          dataVencimento: { lt: inicio },
          statusCusto: { in: ["PREVISTO", "EM_ATRASO"] },
        },
      ],
    },
    include: { pedido: { select: { numero: true } } },
    orderBy: { dataVencimento: "asc" },
  });

  const receita = { recebido: 0, aReceber: 0, emAtraso: 0, total: 0 };
  const custo = { pago: 0, previsto: 0, emAtraso: 0, total: 0 };

  for (const entry of entries) {
    if (entry.tipo === "RECEITA") {
      receita.total += entry.valor;
      if (entry.statusReceita === "RECEBIDO") receita.recebido += entry.valor;
      else if (entry.dataVencimento < hoje) receita.emAtraso += entry.valor;
      else receita.aReceber += entry.valor;
    } else {
      custo.total += entry.valor;
      if (entry.statusCusto === "PAGO") custo.pago += entry.valor;
      else if (entry.dataVencimento < hoje) custo.emAtraso += entry.valor;
      else custo.previsto += entry.valor;
    }
  }

  return {
    chave,
    inicio,
    fim,
    entries,
    receita,
    custo,
    resultado: receita.total - custo.total,
    hoje,
  };
}
