import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { Plus, Phone, Mail } from "lucide-react";
import { TIPO_CLIENTE_LABEL } from "@/lib/schemas/cliente";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Clientes</h1>
          <p className="text-sm text-muted mt-1">{clientes.length} cadastrados</p>
        </div>
        <LinkButton href="/clientes/novo">
          <Plus size={16} /> Novo cliente
        </LinkButton>
      </div>

      <form className="mb-4">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome, documento ou e-mail..."
          className="w-full sm:w-96 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
        />
      </form>

      {clientes.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center text-muted">
          Nenhum cliente encontrado.
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {clientes.map((cliente) => {
            const telefones: string[] = cliente.telefones
              ? JSON.parse(cliente.telefones)
              : [];
            return (
              <Link
                key={cliente.id}
                href={`/clientes/${cliente.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-background transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{cliente.nome}</div>
                  <div className="text-xs text-muted mt-0.5">
                    {TIPO_CLIENTE_LABEL[cliente.tipo]}
                    {cliente.cidade ? ` · ${cliente.cidade}${cliente.estado ? "/" + cliente.estado : ""}` : ""}
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-sm text-muted shrink-0">
                  {telefones[0] && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={14} /> {telefones[0]}
                    </span>
                  )}
                  {cliente.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} /> {cliente.email}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
