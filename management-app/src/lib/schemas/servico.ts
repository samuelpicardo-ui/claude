import { z } from "zod";

export const servicoSchema = z.object({
  nome: z.string().min(1, "Informe o nome"),
  detalhes: z.string().optional(),
  precoUnitario: z.coerce.number().min(0, "Não pode ser negativo"),
  unidade: z.string().min(1, "Informe a unidade"),
  custo: z.coerce.number().min(0, "Não pode ser negativo"),
});

export type ServicoFormValues = z.infer<typeof servicoSchema>;

export const UNIDADES_SERVICO = ["un", "h", "m", "m²", "diária", "visita"];
