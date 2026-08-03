import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { applyStatusChange } from "@/lib/pedido-service";
import { STATUS_PEDIDO_ORDER } from "@/lib/schemas/pedido";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { status } = await request.json();

  if (!STATUS_PEDIDO_ORDER.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const pedido = await prisma.$transaction(async (tx) => {
    await applyStatusChange(tx, id, status);
    return tx.pedido.findUnique({
      where: { id },
      include: { cliente: true, itens: true },
    });
  });

  return NextResponse.json(pedido);
}
