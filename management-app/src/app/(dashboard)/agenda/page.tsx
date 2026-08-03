import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/button";
import { Plus, Clock, MapPin } from "lucide-react";
import { CompromissoActions } from "@/components/compromisso-actions";
import { STATUS_COMPROMISSO_LABEL } from "@/lib/schemas/compromisso";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const compromissos = await prisma.compromisso.findMany({
    where: { status: "AGENDADO" },
    include: { cliente: true },
    orderBy: { dataHora: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Agenda</h1>
          <p className="text-sm text-muted mt-1">
            {compromissos.length} {compromissos.length === 1 ? "compromisso agendado" : "compromissos agendados"}
          </p>
        </div>
        <LinkButton href="/agenda/novo">
          <Plus size={16} /> Novo compromisso
        </LinkButton>
      </div>

      {compromissos.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center text-muted">
          Nenhum compromisso agendado.
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {compromissos.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <Link href={`/agenda/${c.id}`} className="min-w-0 flex-1">
                <div className="font-medium truncate">{c.titulo}</div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted mt-1">
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} />
                    {new Date(c.dataHora).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                  {c.local && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={13} /> {c.local}
                    </span>
                  )}
                  {c.cliente && <span>{c.cliente.nome}</span>}
                </div>
              </Link>
              <span className="text-xs text-muted shrink-0">
                {STATUS_COMPROMISSO_LABEL[c.status]}
              </span>
              <CompromissoActions id={c.id} status={c.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
