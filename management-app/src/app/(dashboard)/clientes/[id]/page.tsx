import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClienteForm } from "@/components/cliente-form";
import { DeleteButton } from "@/components/delete-button";

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id } });

  if (!cliente) notFound();

  const defaultValues = {
    nome: cliente.nome,
    origem: cliente.origem ?? "",
    tipo: cliente.tipo,
    documento: cliente.documento ?? "",
    email: cliente.email ?? "",
    telefones: cliente.telefones ? JSON.parse(cliente.telefones) : [""],
    cep: cliente.cep ?? "",
    logradouro: cliente.logradouro ?? "",
    numero: cliente.numero ?? "",
    complemento: cliente.complemento ?? "",
    bairro: cliente.bairro ?? "",
    cidade: cliente.cidade ?? "",
    estado: cliente.estado ?? "",
    aniversario: cliente.aniversario
      ? cliente.aniversario.toISOString().slice(0, 10)
      : "",
    anotacoes: cliente.anotacoes ?? "",
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{cliente.nome}</h1>
        <DeleteButton
          url={`/api/clientes/${cliente.id}`}
          redirectTo="/clientes"
          confirmMessage={`Excluir o cliente "${cliente.nome}"?`}
        />
      </div>
      <ClienteForm clienteId={cliente.id} defaultValues={defaultValues} />
    </div>
  );
}
