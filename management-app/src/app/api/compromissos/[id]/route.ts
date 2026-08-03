import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { compromissoSchema } from "@/lib/schemas/compromisso";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = compromissoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { dataHora, clienteId, pedidoId, ...rest } = parsed.data;

  const compromisso = await prisma.compromisso.update({
    where: { id },
    data: {
      ...rest,
      dataHora: new Date(dataHora),
      clienteId: clienteId || null,
      pedidoId: pedidoId || null,
    },
  });

  return NextResponse.json(compromisso);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.compromisso.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
