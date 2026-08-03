import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { Plus, Package } from "lucide-react";

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Produtos</h1>
          <p className="text-sm text-muted mt-1">{produtos.length} cadastrados</p>
        </div>
        <LinkButton href="/produtos/novo">
          <Plus size={16} /> Novo produto
        </LinkButton>
      </div>

      <form className="mb-4">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome ou código..."
          className="w-full sm:w-96 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
        />
      </form>

      {produtos.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center text-muted">
          Nenhum produto encontrado.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {produtos.map((produto) => (
            <Link
              key={produto.id}
              href={`/produtos/${produto.id}`}
              className="bg-surface border border-border rounded-2xl p-4 flex gap-3 hover:shadow-md transition-shadow"
            >
              <div className="h-16 w-16 rounded-lg overflow-hidden border border-border bg-background flex items-center justify-center shrink-0">
                {produto.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={produto.foto} alt={produto.nome} className="h-full w-full object-cover" />
                ) : (
                  <Package size={20} className="text-muted" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{produto.nome}</div>
                <div className="text-sm text-brand font-medium mt-0.5">
                  {produto.precoUnitario.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                  <span className="text-muted font-normal"> / {produto.unidade}</span>
                </div>
                <div className="text-xs text-muted mt-1">
                  Estoque: {produto.estoqueQuantidade}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
