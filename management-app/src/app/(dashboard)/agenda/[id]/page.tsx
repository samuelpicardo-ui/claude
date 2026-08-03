import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CompromissoForm } from "@/components/compromisso-form";
import { DeleteButton } from "@/components/delete-button";

function toLocalInputValue(date: Date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

export default async function EditarCompromissoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const compromisso = await prisma.compromisso.findUnique({ where: { id } });

  if (!compromisso) notFound();

  const defaultValues = {
    titulo: compromisso.titulo,
    dataHora: toLocalInputValue(compromisso.dataHora),
    duracaoMinutos: compromisso.duracaoMinutos,
    local: compromisso.local ?? "",
    notas: compromisso.notas ?? "",
    clienteId: compromisso.clienteId ?? "",
    pedidoId: compromisso.pedidoId ?? "",
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{compromisso.titulo}</h1>
        <DeleteButton
          url={`/api/compromissos/${compromisso.id}`}
          redirectTo="/agenda"
          confirmMessage="Excluir este compromisso?"
        />
      </div>
      <CompromissoForm compromissoId={compromisso.id} defaultValues={defaultValues} />
    </div>
  );
}
