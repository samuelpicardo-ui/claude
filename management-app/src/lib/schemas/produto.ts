import { z } from "zod";

export const produtoSchema = z.object({
  foto: z.string().optional(),
  nome: z.string().min(1, "Informe o nome"),
  detalhes: z.string().optional(),
  codigoBarras: z.string().optional(),
  codigoInterno: z.string().optional(),
  precoUnitario: z.coerce.number().min(0, "Não pode ser negativo"),
  unidade: z.string().min(1, "Informe a unidade"),
  custo: z.coerce.number().min(0, "Não pode ser negativo"),
  estoqueQuantidade: z.coerce.number(),
});

export type ProdutoFormValues = z.infer<typeof produtoSchema>;

export const UNIDADES = ["un", "m", "m²", "kg", "cx", "pç", "rl", "par"];
