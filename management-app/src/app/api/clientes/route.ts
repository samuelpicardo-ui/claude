import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clienteSchema } from "@/lib/schemas/cliente";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const clientes = await prisma.cliente.findMany({
    where: q
      ? {
          OR: [
            { nome: { contains: q } },
            { documento: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(clientes);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = clienteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { telefones, aniversario, ...rest } = parsed.data;

  const cliente = await prisma.cliente.create({
    data: {
      ...rest,
      telefones: JSON.stringify(telefones ?? []),
      aniversario: aniversario ? new Date(aniversario) : null,
    },
  });

  return NextResponse.json(cliente, { status: 201 });
}
