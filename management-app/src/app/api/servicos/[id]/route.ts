import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { servicoSchema } from "@/lib/schemas/servico";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const servico = await prisma.servico.findUnique({ where: { id } });

  if (!servico) {
    return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });
  }

  return NextResponse.json(servico);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = servicoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const servico = await prisma.servico.update({ where: { id }, data: parsed.data });
  return NextResponse.json(servico);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const itensCount = await prisma.pedidoItem.count({ where: { servicoId: id } });
  if (itensCount > 0) {
    return NextResponse.json(
      { error: "Não é possível excluir: serviço usado em pedidos." },
      { status: 409 }
    );
  }

  await prisma.servico.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
