import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pedidoSchema } from "@/lib/schemas/pedido";
import { reverterEfeitosParaExclusao } from "@/lib/pedido-service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: { cliente: true, itens: { orderBy: { ordem: "asc" } } },
  });

  if (!pedido) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  return NextResponse.json(pedido);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = pedidoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { itens, dataPedido, ...rest } = parsed.data;

  const pedido = await prisma.$transaction(async (tx) => {
    await tx.pedidoItem.deleteMany({ where: { pedidoId: id } });
    return tx.pedido.update({
      where: { id },
      data: {
        ...rest,
        dataPedido: dataPedido ? new Date(dataPedido) : undefined,
        itens: {
          create: itens.map((item, index) => ({
            tipo: item.tipo,
            produtoId: item.produtoId || null,
            servicoId: item.servicoId || null,
            descricao: item.descricao,
            subItens: JSON.stringify(item.subItens ?? []),
            unidade: item.unidade,
            precoUnitario: item.precoUnitario,
            custoUnitario: item.custoUnitario,
            quantidade: item.quantidade,
            ordem: index,
          })),
        },
      },
      include: { itens: true, cliente: true },
    });
  });

  return NextResponse.json(pedido);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.$transaction(async (tx) => {
    await reverterEfeitosParaExclusao(tx, id);
    await tx.financeEntry.deleteMany({ where: { pedidoId: id } });
    await tx.compromisso.updateMany({ where: { pedidoId: id }, data: { pedidoId: null } });
    await tx.pedido.delete({ where: { id } });
  });

  return NextResponse.json({ ok: true });
}
