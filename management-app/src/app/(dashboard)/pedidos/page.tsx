import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  STATUS_PEDIDO_ORDER,
  STATUS_PEDIDO_LABEL,
  STATUS_PEDIDO_COLOR,
} from "@/lib/schemas/pedido";

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;

  const pedidos = await prisma.pedido.findMany({
    where: {
      status: status ? (status as never) : undefined,
      cliente: q ? { nome: { contains: q } } : undefined,
    },
    include: { cliente: true, itens: true },
    orderBy: { numero: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Pedidos</h1>
          <p className="text-sm text-muted mt-1">{pedidos.length} pedidos</p>
        </div>
        <LinkButton href="/pedidos/novo">
          <Plus size={16} /> Novo pedido
        </LinkButton>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
        <Link
          href="/pedidos"
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium border ${
            !status ? "bg-brand text-white border-brand" : "border-border text-muted"
          }`}
        >
          Todos
        </Link>
        {STATUS_PEDIDO_ORDER.map((s) => (
          <Link
            key={s}
            href={`/pedidos?status=${s}`}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium border ${
              status === s ? "bg-brand text-white border-brand" : "border-border text-muted"
            }`}
          >
            {STATUS_PEDIDO_LABEL[s]}
          </Link>
        ))}
      </div>

      <form className="mb-4">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por cliente..."
          className="w-full sm:w-96 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
        />
      </form>

      {pedidos.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center text-muted">
          Nenhum pedido encontrado.
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {pedidos.map((pedido) => {
            const total = pedido.itens.reduce(
              (sum, i) => sum + i.precoUnitario * i.quantidade,
              0
            );
            return (
              <Link
                key={pedido.id}
                href={`/pedidos/${pedido.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-background transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    #{pedido.numero} · {pedido.cliente.nome}
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {new Date(pedido.dataPedido).toLocaleDateString("pt-BR")}
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-medium text-sm hidden sm:inline">
                    {total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_PEDIDO_COLOR[pedido.status]}`}
                  >
                    {STATUS_PEDIDO_LABEL[pedido.status]}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
