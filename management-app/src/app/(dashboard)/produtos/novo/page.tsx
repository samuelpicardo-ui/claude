import { ProdutoForm } from "@/components/produto-form";

export default function NovoProdutoPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Novo produto</h1>
      <ProdutoForm />
    </div>
  );
}
