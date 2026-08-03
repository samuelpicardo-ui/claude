import { PedidoForm } from "@/components/pedido-form";

export default function NovoPedidoPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Novo pedido</h1>
      <PedidoForm />
    </div>
  );
}
