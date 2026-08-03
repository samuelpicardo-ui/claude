import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { Plus, Wrench } from "lucide-react";

export default async function ServicosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const servicos = await prisma.servico.findMany({
    where: q ? { nome: { contains: q } } : undefined,
    orderBy: { nome: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Serviços</h1>
          <p className="text-sm text-muted mt-1">{servicos.length} cadastrados</p>
        </div>
        <LinkButton href="/servicos/novo">
          <Plus size={16} /> Novo serviço
        </LinkButton>
      </div>

      <form className="mb-4">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome..."
          className="w-full sm:w-96 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
        />
      </form>

      {servicos.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center text-muted">
          Nenhum serviço encontrado.
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {servicos.map((servico) => (
            <Link
              key={servico.id}
              href={`/servicos/${servico.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-background transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Wrench size={16} className="text-muted shrink-0" />
                <div className="font-medium truncate">{servico.nome}</div>
              </div>
              <div className="text-sm text-brand font-medium shrink-0">
                {servico.precoUnitario.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                <span className="text-muted font-normal"> / {servico.unidade}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
