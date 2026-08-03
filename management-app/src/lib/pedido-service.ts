import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

type Tx = Prisma.TransactionClient;

export async function nextPedidoNumero(tx: Tx) {
  const last = await tx.pedido.findFirst({ orderBy: { numero: "desc" } });
  return (last?.numero ?? 0) + 1;
}

function calcularTotais(itens: { precoUnitario: number; custoUnitario: number; quantidade: number }[]) {
  return itens.reduce(
    (acc, item) => {
      acc.totalVenda += item.precoUnitario * item.quantidade;
      acc.totalCusto += item.custoUnitario * item.quantidade;
      return acc;
    },
    { totalVenda: 0, totalCusto: 0 }
  );
}

/**
 * Aplica os efeitos colaterais de uma mudança de status:
 * - APROVADO: cria lançamentos financeiros (receita a receber / custo previsto), uma única vez
 * - CONCLUIDO: baixa estoque dos produtos (uma única vez) e marca lançamentos como recebido/pago
 * - CANCELADO: estorna estoque baixado e remove lançamentos ainda não liquidados
 */
export async function applyStatusChange(tx: Tx, pedidoId: string, novoStatus: string) {
  const pedido = await tx.pedido.findUniqueOrThrow({
    where: { id: pedidoId },
    include: { itens: true },
  });

  if (novoStatus === "APROVADO") {
    const jaTemLancamento = await tx.financeEntry.findFirst({ where: { pedidoId } });
    if (!jaTemLancamento) {
      const { totalVenda, totalCusto } = calcularTotais(pedido.itens);
      await tx.financeEntry.create({
        data: {
          tipo: "RECEITA",
          descricao: `Pedido #${pedido.numero}`,
          valor: totalVenda,
          statusReceita: "A_RECEBER",
          dataVencimento: new Date(),
          pedidoId,
          origemManual: false,
        },
      });
      if (totalCusto > 0) {
        await tx.financeEntry.create({
          data: {
            tipo: "CUSTO",
            descricao: `Pedido #${pedido.numero}`,
            valor: totalCusto,
            statusCusto: "PREVISTO",
            dataVencimento: new Date(),
            pedidoId,
            origemManual: false,
          },
        });
      }
    }
  }

  if (novoStatus === "CONCLUIDO") {
    if (!pedido.estoqueBaixado) {
      for (const item of pedido.itens) {
        if (item.tipo === "PRODUTO" && item.produtoId) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data: { estoqueQuantidade: { decrement: item.quantidade } },
          });
        }
      }
      await tx.pedido.update({ where: { id: pedidoId }, data: { estoqueBaixado: true } });
    }

    const now = new Date();
    await tx.financeEntry.updateMany({
      where: { pedidoId, tipo: "RECEITA" },
      data: { statusReceita: "RECEBIDO", dataPagamento: now },
    });
    await tx.financeEntry.updateMany({
      where: { pedidoId, tipo: "CUSTO" },
      data: { statusCusto: "PAGO", dataPagamento: now },
    });
  }

  if (novoStatus === "CANCELADO") {
    if (pedido.estoqueBaixado) {
      for (const item of pedido.itens) {
        if (item.tipo === "PRODUTO" && item.produtoId) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data: { estoqueQuantidade: { increment: item.quantidade } },
          });
        }
      }
      await tx.pedido.update({ where: { id: pedidoId }, data: { estoqueBaixado: false } });
    }

    await tx.financeEntry.deleteMany({
      where: {
        pedidoId,
        OR: [
          { tipo: "RECEITA", statusReceita: { in: ["A_RECEBER", "EM_ATRASO"] } },
          { tipo: "CUSTO", statusCusto: { in: ["PREVISTO", "EM_ATRASO"] } },
        ],
      },
    });
  }

  await tx.pedido.update({ where: { id: pedidoId }, data: { status: novoStatus as never } });
}

export async function reverterEfeitosParaExclusao(tx: Tx, pedidoId: string) {
  const pedido = await tx.pedido.findUniqueOrThrow({
    where: { id: pedidoId },
    include: { itens: true },
  });

  if (pedido.estoqueBaixado) {
    for (const item of pedido.itens) {
      if (item.tipo === "PRODUTO" && item.produtoId) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data: { estoqueQuantidade: { increment: item.quantidade } },
        });
      }
    }
  }
}
