import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProdutoForm } from "@/components/produto-form";
import { DeleteButton } from "@/components/delete-button";

export default async function EditarProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const produto = await prisma.produto.findUnique({ where: { id } });

  if (!produto) notFound();

  const defaultValues = {
    foto: produto.foto ?? undefined,
    nome: produto.nome,
    detalhes: produto.detalhes ?? "",
    codigoBarras: produto.codigoBarras ?? "",
    codigoInterno: produto.codigoInterno ?? "",
    precoUnitario: produto.precoUnitario,
    unidade: produto.unidade,
    custo: produto.custo,
    estoqueQuantidade: produto.estoqueQuantidade,
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{produto.nome}</h1>
        <DeleteButton
          url={`/api/produtos/${produto.id}`}
          redirectTo="/produtos"
          confirmMessage={`Excluir o produto "${produto.nome}"?`}
        />
      </div>
      <ProdutoForm produtoId={produto.id} defaultValues={defaultValues} />
    </div>
  );
}
