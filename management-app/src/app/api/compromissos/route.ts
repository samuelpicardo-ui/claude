import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { compromissoSchema } from "@/lib/schemas/compromisso";

export async function GET() {
  const compromissos = await prisma.compromisso.findMany({
    include: { cliente: true, pedido: true },
    orderBy: { dataHora: "asc" },
  });
  return NextResponse.json(compromissos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = compromissoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { dataHora, clienteId, pedidoId, ...rest } = parsed.data;

  const compromisso = await prisma.compromisso.create({
    data: {
      ...rest,
      dataHora: new Date(dataHora),
      clienteId: clienteId || null,
      pedidoId: pedidoId || null,
    },
  });

  return NextResponse.json(compromisso, { status: 201 });
}
