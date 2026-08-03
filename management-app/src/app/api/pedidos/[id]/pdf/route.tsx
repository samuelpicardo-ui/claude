import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { OrcamentoDocument, OrcamentoPdfData } from "@/lib/pdf/orcamento-document";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [pedido, empresa] = await Promise.all([
    prisma.pedido.findUnique({
      where: { id },
      include: { cliente: true, itens: { orderBy: { ordem: "asc" }, include: { produto: true } } },
    }),
    prisma.empresaConfig.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
  ]);

  if (!pedido) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  const telefones: string[] = pedido.cliente.telefones ? JSON.parse(pedido.cliente.telefones) : [];

  const toItemPdf = (item: (typeof pedido.itens)[number]) => ({
    descricao: item.descricao,
    subItens: item.subItens ? JSON.parse(item.subItens) : [],
    unidade: item.unidade,
    precoUnitario: item.precoUnitario,
    quantidade: item.quantidade,
    foto: item.produto?.foto ?? null,
  });

  const data: OrcamentoPdfData = {
    empresa: {
      nome: empresa.nome || "Minha Empresa",
      cnpj: empresa.cnpj,
      endereco: empresa.endereco,
      telefone: empresa.telefone,
      email: empresa.email,
      logo: empresa.logo,
      meiosPagamento: empresa.meiosPagamento,
    },
    numero: pedido.numero,
    data: pedido.dataPedido,
    cliente: { nome: pedido.cliente.nome, telefone: telefones[0] },
    servicos: pedido.itens.filter((i) => i.tipo === "SERVICO").map(toItemPdf),
    produtos: pedido.itens.filter((i) => i.tipo === "PRODUTO").map(toItemPdf),
    garantia: pedido.garantia,
    enderecoInstalacao: pedido.enderecoInstalacao,
  };

  const buffer = await renderToBuffer(<OrcamentoDocument data={data} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="orcamento-${pedido.numero}.pdf"`,
    },
  });
}
