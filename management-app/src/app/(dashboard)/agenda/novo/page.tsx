import { CompromissoForm } from "@/components/compromisso-form";

export default function NovoCompromissoPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold mb-6">Novo compromisso</h1>
      <CompromissoForm />
    </div>
  );
}
