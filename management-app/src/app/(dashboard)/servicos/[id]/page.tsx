import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ServicoForm } from "@/components/servico-form";
import { DeleteButton } from "@/components/delete-button";

export default async function EditarServicoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const servico = await prisma.servico.findUnique({ where: { id } });

  if (!servico) notFound();

  const defaultValues = {
    nome: servico.nome,
    detalhes: servico.detalhes ?? "",
    precoUnitario: servico.precoUnitario,
    unidade: servico.unidade,
    custo: servico.custo,
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{servico.nome}</h1>
        <DeleteButton
          url={`/api/servicos/${servico.id}`}
          redirectTo="/servicos"
          confirmMessage={`Excluir o serviço "${servico.nome}"?`}
        />
      </div>
      <ServicoForm servicoId={servico.id} defaultValues={defaultValues} />
    </div>
  );
}
