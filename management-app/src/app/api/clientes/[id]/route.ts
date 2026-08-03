import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clienteSchema } from "@/lib/schemas/cliente";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id } });

  if (!cliente) {
    return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  return NextResponse.json(cliente);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = clienteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { telefones, aniversario, ...rest } = parsed.data;

  const cliente = await prisma.cliente.update({
    where: { id },
    data: {
      ...rest,
      telefones: JSON.stringify(telefones ?? []),
      aniversario: aniversario ? new Date(aniversario) : null,
    },
  });

  return NextResponse.json(cliente);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const pedidosCount = await prisma.pedido.count({ where: { clienteId: id } });
  if (pedidosCount > 0) {
    return NextResponse.json(
      { error: "Não é possível excluir: cliente possui pedidos vinculados." },
      { status: 409 }
    );
  }

  await prisma.cliente.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
