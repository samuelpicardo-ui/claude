import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PedidoForm } from "@/components/pedido-form";

export default async function EditarPedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: { itens: { orderBy: { ordem: "asc" } } },
  });

  if (!pedido) notFound();

  const defaultValues = {
    clienteId: pedido.clienteId,
    dataPedido: pedido.dataPedido.toISOString().slice(0, 10),
    formaPagamento: pedido.formaPagamento ?? "",
    garantia: pedido.garantia ?? "",
    enderecoInstalacao: pedido.enderecoInstalacao ?? "",
    observacoes: pedido.observacoes ?? "",
    itens: pedido.itens.map((item) => ({
      id: item.id,
      tipo: item.tipo,
      produtoId: item.produtoId ?? "",
      servicoId: item.servicoId ?? "",
      descricao: item.descricao,
      subItens: item.subItens ? JSON.parse(item.subItens) : [],
      unidade: item.unidade,
      precoUnitario: item.precoUnitario,
      custoUnitario: item.custoUnitario,
      quantidade: item.quantidade,
    })),
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Editar pedido #{pedido.numero}</h1>
      <PedidoForm pedidoId={pedido.id} defaultValues={defaultValues} />
    </div>
  );
}
