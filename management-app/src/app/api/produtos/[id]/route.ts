import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { produtoSchema } from "@/lib/schemas/produto";
import { Prisma } from "@/generated/prisma/client";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const produto = await prisma.produto.findUnique({ where: { id } });

  if (!produto) {
    return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
  }

  return NextResponse.json(produto);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = produtoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { codigoBarras, codigoInterno, ...rest } = parsed.data;

  try {
    const produto = await prisma.produto.update({
      where: { id },
      data: {
        ...rest,
        codigoBarras: codigoBarras || null,
        codigoInterno: codigoInterno || null,
      },
    });
    return NextResponse.json(produto);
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const itensCount = await prisma.pedidoItem.count({ where: { produtoId: id } });
  if (itensCount > 0) {
    return NextResponse.json(
      { error: "Não é possível excluir: produto usado em pedidos." },
      { status: 409 }
    );
  }

  await prisma.produto.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
