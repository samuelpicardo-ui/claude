import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { servicoSchema } from "@/lib/schemas/servico";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const servicos = await prisma.servico.findMany({
    where: q ? { nome: { contains: q } } : undefined,
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(servicos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = servicoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const servico = await prisma.servico.create({ data: parsed.data });
  return NextResponse.json(servico, { status: 201 });
}
