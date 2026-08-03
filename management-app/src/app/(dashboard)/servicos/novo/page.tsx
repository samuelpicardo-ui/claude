import { ServicoForm } from "@/components/servico-form";

export default function NovoServicoPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Novo serviço</h1>
      <ServicoForm />
    </div>
  );
}
