import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { StatusChanger } from "@/components/status-changer";
import { FileDown, Pencil } from "lucide-react";

export default async function PedidoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: { cliente: true, itens: { orderBy: { ordem: "asc" } } },
  });

  if (!pedido) notFound();

  const servicos = pedido.itens.filter((i) => i.tipo === "SERVICO");
  const produtos = pedido.itens.filter((i) => i.tipo === "PRODUTO");
  const totalServicos = servicos.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const totalProdutos = produtos.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const totalCusto = pedido.itens.reduce((s, i) => s + i.custoUnitario * i.quantidade, 0);
  const totalGeral = totalServicos + totalProdutos;
  const lucro = totalGeral - totalCusto;

  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between mb-2 gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            Pedido #{pedido.numero} · {pedido.cliente.nome}
          </h1>
          <p className="text-sm text-muted mt-1">
            {new Date(pedido.dataPedido).toLocaleDateString("pt-BR")}
          </p>
        </div>
        <StatusChanger pedidoId={pedido.id} status={pedido.status} />
      </div>

      <div className="flex flex-wrap gap-3 my-5">
        <LinkButton href={`/pedidos/${pedido.id}/editar`} variant="secondary">
          <Pencil size={16} /> Editar
        </LinkButton>
        <LinkButton href={`/api/pedidos/${pedido.id}/pdf`} variant="secondary">
          <FileDown size={16} /> Gerar PDF do orçamento
        </LinkButton>
        <DeleteButton
          url={`/api/pedidos/${pedido.id}`}
          redirectTo="/pedidos"
          confirmMessage={`Excluir o pedido #${pedido.numero}? Isso também reverte baixa de estoque e lançamentos financeiros pendentes.`}
        />
      </div>

      {servicos.length > 0 && (
        <section className="bg-surface border border-border rounded-2xl p-5 mb-4">
          <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
            Serviços
          </h2>
          <ItemsTable itens={servicos} fmt={fmt} />
        </section>
      )}

      {produtos.length > 0 && (
        <section className="bg-surface border border-border rounded-2xl p-5 mb-4">
          <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
            Produtos
          </h2>
          <ItemsTable itens={produtos} fmt={fmt} />
        </section>
      )}

      <section className="bg-surface border border-border rounded-2xl p-5 mb-4">
        <div className="flex flex-wrap gap-8">
          <div>
            <div className="text-xs text-muted">Total serviços</div>
            <div className="font-semibold">{fmt(totalServicos)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Total produtos</div>
            <div className="font-semibold">{fmt(totalProdutos)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Total geral</div>
            <div className="font-semibold text-brand text-lg">{fmt(totalGeral)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Lucro estimado</div>
            <div className={`font-semibold ${lucro < 0 ? "text-danger" : ""}`}>{fmt(lucro)}</div>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-2 text-sm">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-2">
          Condições
        </h2>
        <p>
          <span className="text-muted">Forma de pagamento: </span>
          {pedido.formaPagamento || "—"}
        </p>
        <p>
          <span className="text-muted">Garantia: </span>
          {pedido.garantia || "—"}
        </p>
        <p>
          <span className="text-muted">Endereço de instalação: </span>
          {pedido.enderecoInstalacao || "—"}
        </p>
        {pedido.observacoes && (
          <p>
            <span className="text-muted">Observações: </span>
            {pedido.observacoes}
          </p>
        )}
      </section>
    </div>
  );
}

function ItemsTable({
  itens,
  fmt,
}: {
  itens: {
    id: string;
    descricao: string;
    subItens: string | null;
    unidade: string;
    precoUnitario: number;
    quantidade: number;
  }[];
  fmt: (v: number) => string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted border-b border-border">
            <th className="pb-2 font-medium">Descrição</th>
            <th className="pb-2 font-medium">Un.</th>
            <th className="pb-2 font-medium text-right">Preço</th>
            <th className="pb-2 font-medium text-right">Qtd.</th>
            <th className="pb-2 font-medium text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => {
            const subItens: string[] = item.subItens ? JSON.parse(item.subItens) : [];
            return (
              <tr key={item.id} className="border-b border-border last:border-0">
                <td className="py-2 pr-4">
                  <div className="font-medium">{item.descricao}</div>
                  {subItens.length > 0 && (
                    <ul className="mt-1 text-xs text-muted list-disc list-inside">
                      {subItens.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="py-2 pr-2">{item.unidade}</td>
                <td className="py-2 pr-2 text-right">{fmt(item.precoUnitario)}</td>
                <td className="py-2 pr-2 text-right">{item.quantidade}</td>
                <td className="py-2 text-right font-medium">
                  {fmt(item.precoUnitario * item.quantidade)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
