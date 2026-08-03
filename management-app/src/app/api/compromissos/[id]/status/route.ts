import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID = ["AGENDADO", "CONCLUIDO", "CANCELADO"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { status } = await request.json();

  if (!VALID.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const compromisso = await prisma.compromisso.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json(compromisso);
}
