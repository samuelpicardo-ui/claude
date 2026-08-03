import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const entry = await prisma.financeEntry.findUnique({ where: { id } });

  if (!entry) {
    return NextResponse.json({ error: "Lançamento não encontrado" }, { status: 404 });
  }

  const updated = await prisma.financeEntry.update({
    where: { id },
    data: {
      dataPagamento: new Date(),
      statusReceita: entry.tipo === "RECEITA" ? "RECEBIDO" : undefined,
      statusCusto: entry.tipo === "CUSTO" ? "PAGO" : undefined,
    },
  });

  return NextResponse.json(updated);
}
