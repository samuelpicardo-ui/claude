import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getMargemDoPeriodo } from "@/lib/margem";
import { STATUS_PEDIDO_LABEL, STATUS_PEDIDO_COLOR } from "@/lib/schemas/pedido";

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function adjacentMonth(chave: string, delta: number) {
  const [ano, mes] = chave.split("-").map(Number);
  const date = new Date(ano, mes - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function margemClass(margem: number) {
  if (margem < 15) return "text-danger";
  if (margem < 30) return "text-warning";
  return "text-emerald-600";
}

export default async function RelatorioMargemPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const { chave, linhas, porPedido, totalVenda, totalCusto, lucroTotal, margemMedia } =
    await getMargemDoPeriodo(mes);

  const [ano, mesNum] = chave.split("-").map(Number);
  const labelMes = new Date(ano, mesNum - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Relatório de margem</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted">
            <Link href={`/relatorios/margem?mes=${adjacentMonth(chave, -1)}`} className="p-1 hover:text-foreground">
              <ChevronLeft size={16} />
            </Link>
            <span className="capitalize font-medium text-foreground">{labelMes}</span>
            <Link href={`/relatorios/margem?mes=${adjacentMonth(chave, 1)}`} className="p-1 hover:text-foreground">
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-surface border border-border rounded-2xl p-4">
          <div className="text-xs text-muted mb-1">Total vendido</div>
          <div className="text-lg font-semibold">{fmt(totalVenda)}</div>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4">
          <div className="text-xs text-muted mb-1">Total custo</div>
          <div className="text-lg font-semibold">{fmt(totalCusto)}</div>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4">
          <div className="text-xs text-muted mb-1">Lucro</div>
          <div className={`text-lg font-semibold ${lucroTotal < 0 ? "text-danger" : ""}`}>
            {fmt(lucroTotal)}
          </div>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4">
          <div className="text-xs text-muted mb-1">Margem média</div>
          <div className={`text-lg font-semibold ${margemClass(margemMedia)}`}>
            {margemMedia.toFixed(1)}%
          </div>
        </div>
      </div>

      <section className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
          Por pedido
        </h2>
        {porPedido.length === 0 ? (
          <p className="text-sm text-muted">Nenhum pedido neste período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted border-b border-border">
                  <th className="pb-2 font-medium">Pedido</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Venda</th>
                  <th className="pb-2 font-medium text-right">Custo</th>
                  <th className="pb-2 font-medium text-right">Lucro</th>
                  <th className="pb-2 font-medium text-right">Margem</th>
                </tr>
              </thead>
              <tbody>
                {porPedido.map((p) => (
                  <tr key={p.pedidoId} className="border-b border-border last:border-0">
                    <td className="py-2 pr-2">
                      <Link href={`/pedidos/${p.pedidoId}`} className="hover:underline">
                        #{p.numero} · {p.cliente}
                      </Link>
                    </td>
                    <td className="py-2 pr-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_PEDIDO_COLOR[p.status]}`}>
                        {STATUS_PEDIDO_LABEL[p.status]}
                      </span>
                    </td>
                    <td className="py-2 pr-2 text-right">{fmt(p.venda)}</td>
                    <td className="py-2 pr-2 text-right">{fmt(p.custo)}</td>
                    <td className="py-2 pr-2 text-right">{fmt(p.lucro)}</td>
                    <td className={`py-2 text-right font-medium ${margemClass(p.margem)}`}>
                      {p.margem.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
          Por item
        </h2>
        {linhas.length === 0 ? (
          <p className="text-sm text-muted">Nenhum item neste período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted border-b border-border">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium">Pedido</th>
                  <th className="pb-2 font-medium text-right">Venda</th>
                  <th className="pb-2 font-medium text-right">Custo</th>
                  <th className="pb-2 font-medium text-right">Lucro</th>
                  <th className="pb-2 font-medium text-right">Margem</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={l.id} className="border-b border-border last:border-0">
                    <td className="py-2 pr-2">
                      <div className="font-medium">{l.descricao}</div>
                      <div className="text-xs text-muted">
                        {l.tipo === "PRODUTO" ? "Produto" : "Serviço"}
                      </div>
                    </td>
                    <td className="py-2 pr-2 text-muted">
                      <Link href={`/pedidos/${l.pedidoId}`} className="hover:underline">
                        #{l.pedidoNumero}
                      </Link>
                    </td>
                    <td className="py-2 pr-2 text-right">{fmt(l.venda)}</td>
                    <td className="py-2 pr-2 text-right">{fmt(l.custo)}</td>
                    <td className="py-2 pr-2 text-right">{fmt(l.lucro)}</td>
                    <td className={`py-2 text-right font-medium ${margemClass(l.margem)}`}>
                      {l.margem.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
