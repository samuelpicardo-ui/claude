import { prisma } from "@/lib/prisma";
import { EmpresaConfigForm } from "@/components/empresa-config-form";

export const dynamic = "force-dynamic";

export default async function ConfiguracoesPage() {
  const config = await prisma.empresaConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold mb-6">Configurações</h1>
      <EmpresaConfigForm
        defaultValues={{
          nome: config.nome,
          cnpj: config.cnpj ?? "",
          endereco: config.endereco ?? "",
          telefone: config.telefone ?? "",
          email: config.email ?? "",
          logo: config.logo ?? undefined,
          meiosPagamento: config.meiosPagamento ?? "",
          garantiaPadrao: config.garantiaPadrao ?? "",
        }}
      />
    </div>
  );
}
