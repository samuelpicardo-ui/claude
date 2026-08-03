import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pedidoSchema } from "@/lib/schemas/pedido";
import { nextPedidoNumero } from "@/lib/pedido-service";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const pedidos = await prisma.pedido.findMany({
    where: {
      status: status ? (status as never) : undefined,
      cliente: q ? { nome: { contains: q } } : undefined,
    },
    include: { cliente: true, itens: true },
    orderBy: { numero: "desc" },
  });

  return NextResponse.json(pedidos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = pedidoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { itens, dataPedido, ...rest } = parsed.data;

  const pedido = await prisma.$transaction(async (tx) => {
    const numero = await nextPedidoNumero(tx);
    return tx.pedido.create({
      data: {
        ...rest,
        numero,
        dataPedido: dataPedido ? new Date(dataPedido) : new Date(),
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

  return NextResponse.json(pedido, { status: 201 });
}
