import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getFinanceiroDoPeriodo } from "@/lib/financeiro";
import { NovoLancamentoForm } from "@/components/novo-lancamento-form";
import { FinanceEntryActions } from "@/components/finance-entry-actions";

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function adjacentMonth(chave: string, delta: number) {
  const [ano, mes] = chave.split("-").map(Number);
  const date = new Date(ano, mes - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default async function FinanceiroPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes } = await searchParams;
  const { chave, entries, receita, custo, resultado } = await getFinanceiroDoPeriodo(mes);

  const [ano, mesNum] = chave.split("-").map(Number);
  const labelMes = new Date(ano, mesNum - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  const receitas = entries.filter((e) => e.tipo === "RECEITA");
  const custos = entries.filter((e) => e.tipo === "CUSTO");

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Financeiro</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted">
            <Link
              href={`/financeiro?mes=${adjacentMonth(chave, -1)}`}
              className="p-1 hover:text-foreground"
            >
              <ChevronLeft size={16} />
            </Link>
            <span className="capitalize font-medium text-foreground">{labelMes}</span>
            <Link
              href={`/financeiro?mes=${adjacentMonth(chave, 1)}`}
              className="p-1 hover:text-foreground"
            >
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
        <NovoLancamentoForm />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h2 className="text-sm font-medium text-muted mb-3">Receita</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Recebido" value={receita.recebido} />
            <Row label="A receber" value={receita.aReceber} />
            <Row label="Em atraso" value={receita.emAtraso} warn={receita.emAtraso > 0} />
            <Row label="Total" value={receita.total} bold />
          </dl>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h2 className="text-sm font-medium text-muted mb-3">Custos</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Pago" value={custo.pago} />
            <Row label="Previsto" value={custo.previsto} />
            <Row label="Em atraso" value={custo.emAtraso} warn={custo.emAtraso > 0} />
            <Row label="Total" value={custo.total} bold />
          </dl>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-center items-center text-center">
          <h2 className="text-sm font-medium text-muted mb-2">Resultado</h2>
          <div className={`text-3xl font-semibold ${resultado < 0 ? "text-danger" : "text-brand"}`}>
            {fmt(resultado)}
          </div>
          <p className="text-xs text-muted mt-1">Receita total − Custo total</p>
        </div>
      </div>

      <section className="bg-surface border border-border rounded-2xl p-5 mb-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
          Receitas
        </h2>
        <EntriesList
          entries={receitas.map((e) => ({
            id: e.id,
            descricao: e.pedido ? `${e.descricao} (Pedido #${e.pedido.numero})` : e.descricao,
            valor: e.valor,
            dataVencimento: e.dataVencimento,
            liquidado: e.statusReceita === "RECEBIDO",
          }))}
          liquidarLabel="Marcar como recebido"
          emptyLabel="Nenhuma receita neste período."
        />
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide mb-3">
          Custos
        </h2>
        <EntriesList
          entries={custos.map((e) => ({
            id: e.id,
            descricao: e.pedido ? `${e.descricao} (Pedido #${e.pedido.numero})` : e.descricao,
            valor: e.valor,
            dataVencimento: e.dataVencimento,
            liquidado: e.statusCusto === "PAGO",
          }))}
          liquidarLabel="Marcar como pago"
          emptyLabel="Nenhum custo neste período."
        />
      </section>
    </div>
  );
}

function Row({ label, value, bold, warn }: { label: string; value: number; bold?: boolean; warn?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={warn ? "text-danger" : "text-muted"}>{label}</dt>
      <dd className={`${bold ? "font-semibold" : ""} ${warn ? "text-danger" : ""}`}>{fmt(value)}</dd>
    </div>
  );
}

function EntriesList({
  entries,
  liquidarLabel,
  emptyLabel,
}: {
  entries: { id: string; descricao: string; valor: number; dataVencimento: Date; liquidado: boolean }[];
  liquidarLabel: string;
  emptyLabel: string;
}) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }

  return (
    <div className="divide-y divide-border">
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <div className="text-sm truncate">{entry.descricao}</div>
            <div className="text-xs text-muted">
              {new Date(entry.dataVencimento).toLocaleDateString("pt-BR")}
              {entry.liquidado && " · liquidado"}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm font-medium">{fmt(entry.valor)}</span>
            <FinanceEntryActions
              id={entry.id}
              liquidado={entry.liquidado}
              liquidarLabel={liquidarLabel}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
