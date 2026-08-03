import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ClipboardList, Wallet, Users, Package } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [pedidosAbertos, clientes, produtos, receitaAReceber] = await Promise.all([
    prisma.pedido.count({
      where: { status: { notIn: ["CONCLUIDO", "CANCELADO", "GARANTIA"] } },
    }),
    prisma.cliente.count(),
    prisma.produto.count(),
    prisma.financeEntry.aggregate({
      where: { tipo: "RECEITA", statusReceita: { in: ["A_RECEBER", "EM_ATRASO"] } },
      _sum: { valor: true },
    }),
  ]);

  const cards = [
    {
      label: "Pedidos em aberto",
      value: pedidosAbertos,
      href: "/pedidos",
      icon: ClipboardList,
    },
    {
      label: "A receber",
      value: (receitaAReceber._sum.valor ?? 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      }),
      href: "/financeiro",
      icon: Wallet,
    },
    { label: "Clientes cadastrados", value: clientes, href: "/clientes", icon: Users },
    { label: "Produtos cadastrados", value: produtos, href: "/produtos", icon: Package },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">Visão geral</h1>
      <p className="text-sm text-muted mb-6">Resumo rápido do seu negócio</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-surface border border-border rounded-2xl p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted">{card.label}</span>
                <Icon size={18} className="text-brand" />
              </div>
              <div className="text-2xl font-semibold">{card.value}</div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/pedidos/novo"
          className="bg-brand text-white rounded-2xl p-5 hover:bg-brand-dark transition-colors"
        >
          <div className="font-medium mb-1">+ Novo pedido</div>
          <div className="text-sm text-white/80">Criar orçamento ou ordem de serviço</div>
        </Link>
        <Link
          href="/relatorios/margem"
          className="bg-surface border border-border rounded-2xl p-5 hover:shadow-md transition-shadow"
        >
          <div className="font-medium mb-1">Relatório de margem</div>
          <div className="text-sm text-muted">Custo x venda por item e pedido</div>
        </Link>
      </div>
    </div>
  );
}
