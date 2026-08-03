import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { produtoSchema } from "@/lib/schemas/produto";
import { Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const produtos = await prisma.produto.findMany({
    where: q
      ? {
          OR: [
            { nome: { contains: q } },
            { codigoBarras: { contains: q } },
            { codigoInterno: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(produtos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = produtoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { codigoBarras, codigoInterno, ...rest } = parsed.data;

  try {
    const produto = await prisma.produto.create({
      data: {
        ...rest,
        codigoBarras: codigoBarras || null,
        codigoInterno: codigoInterno || null,
      },
    });
    return NextResponse.json(produto, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "Já existe um produto com esse código." },
        { status: 409 }
      );
    }
    throw e;
  }
}
