import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { financeEntrySchema } from "@/lib/schemas/finance-entry";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = financeEntrySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { tipo, descricao, valor, dataVencimento } = parsed.data;

  const entry = await prisma.financeEntry.create({
    data: {
      tipo,
      descricao,
      valor,
      dataVencimento: new Date(dataVencimento),
      statusReceita: tipo === "RECEITA" ? "A_RECEBER" : undefined,
      statusCusto: tipo === "CUSTO" ? "PREVISTO" : undefined,
      origemManual: true,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}
