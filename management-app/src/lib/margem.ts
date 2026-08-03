import { prisma } from "@/lib/prisma";
import { periodoFromParam } from "@/lib/financeiro";

export async function getMargemDoPeriodo(mesParam?: string) {
  const { inicio, fim, chave } = periodoFromParam(mesParam);

  const itens = await prisma.pedidoItem.findMany({
    where: {
      pedido: {
        status: { not: "CANCELADO" },
        dataPedido: { gte: inicio, lte: fim },
      },
    },
    include: { pedido: { include: { cliente: true } } },
    orderBy: { pedido: { numero: "desc" } },
  });

  const linhas = itens.map((item) => {
    const venda = item.precoUnitario * item.quantidade;
    const custo = item.custoUnitario * item.quantidade;
    const lucro = venda - custo;
    const margem = venda > 0 ? (lucro / venda) * 100 : 0;
    return {
      id: item.id,
      pedidoId: item.pedidoId,
      pedidoNumero: item.pedido.numero,
      pedidoStatus: item.pedido.status,
      cliente: item.pedido.cliente.nome,
      tipo: item.tipo,
      descricao: item.descricao,
      venda,
      custo,
      lucro,
      margem,
    };
  });

  const porPedidoMap = new Map<
    string,
    { pedidoId: string; numero: number; cliente: string; status: string; venda: number; custo: number }
  >();
  for (const linha of linhas) {
    const atual = porPedidoMap.get(linha.pedidoId) ?? {
      pedidoId: linha.pedidoId,
      numero: linha.pedidoNumero,
      cliente: linha.cliente,
      status: linha.pedidoStatus,
      venda: 0,
      custo: 0,
    };
    atual.venda += linha.venda;
    atual.custo += linha.custo;
    porPedidoMap.set(linha.pedidoId, atual);
  }

  const porPedido = Array.from(porPedidoMap.values())
    .map((p) => ({
      ...p,
      lucro: p.venda - p.custo,
      margem: p.venda > 0 ? ((p.venda - p.custo) / p.venda) * 100 : 0,
    }))
    .sort((a, b) => b.numero - a.numero);

  const totalVenda = linhas.reduce((s, l) => s + l.venda, 0);
  const totalCusto = linhas.reduce((s, l) => s + l.custo, 0);
  const lucroTotal = totalVenda - totalCusto;
  const margemMedia = totalVenda > 0 ? (lucroTotal / totalVenda) * 100 : 0;

  return { chave, linhas, porPedido, totalVenda, totalCusto, lucroTotal, margemMedia };
}
