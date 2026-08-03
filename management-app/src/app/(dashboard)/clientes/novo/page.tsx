import { ClienteForm } from "@/components/cliente-form";

export default function NovoClientePage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Novo cliente</h1>
      <ClienteForm />
    </div>
  );
}
