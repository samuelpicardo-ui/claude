import { z } from "zod";

export const STATUS_PEDIDO_ORDER = [
  "PENDENTE",
  "AGUARDANDO_APROVACAO",
  "APROVADO",
  "EM_ANDAMENTO",
  "AGUARDANDO_PAGAMENTO",
  "CONCLUIDO",
  "GARANTIA",
  "CANCELADO",
] as const;

export const STATUS_PEDIDO_LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  AGUARDANDO_APROVACAO: "Aguardando aprovação",
  APROVADO: "Aprovado",
  EM_ANDAMENTO: "Em andamento",
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  CONCLUIDO: "Concluído",
  GARANTIA: "Garantia",
  CANCELADO: "Cancelado",
};

export const STATUS_PEDIDO_COLOR: Record<string, string> = {
  PENDENTE: "bg-gray-100 text-gray-700",
  AGUARDANDO_APROVACAO: "bg-amber-100 text-amber-700",
  APROVADO: "bg-blue-100 text-blue-700",
  EM_ANDAMENTO: "bg-indigo-100 text-indigo-700",
  AGUARDANDO_PAGAMENTO: "bg-orange-100 text-orange-700",
  CONCLUIDO: "bg-emerald-100 text-emerald-700",
  GARANTIA: "bg-teal-100 text-teal-700",
  CANCELADO: "bg-red-100 text-red-700",
};

export const pedidoItemSchema = z.object({
  id: z.string().optional(),
  tipo: z.enum(["SERVICO", "PRODUTO"]),
  produtoId: z.string().optional(),
  servicoId: z.string().optional(),
  descricao: z.string().min(1, "Informe a descrição do item"),
  subItens: z.array(z.string()),
  unidade: z.string().min(1),
  precoUnitario: z.coerce.number().min(0),
  custoUnitario: z.coerce.number().min(0),
  quantidade: z.coerce.number().gt(0, "Quantidade deve ser maior que zero"),
});

export const pedidoSchema = z.object({
  clienteId: z.string().min(1, "Selecione um cliente"),
  dataPedido: z.string().optional(),
  formaPagamento: z.string().optional(),
  garantia: z.string().optional(),
  enderecoInstalacao: z.string().optional(),
  observacoes: z.string().optional(),
  itens: z.array(pedidoItemSchema).min(1, "Adicione ao menos um item"),
});

export type PedidoItemFormValues = z.infer<typeof pedidoItemSchema>;
export type PedidoFormValues = z.infer<typeof pedidoSchema>;
