import { z } from "zod";

export const compromissoSchema = z.object({
  titulo: z.string().min(1, "Informe o título"),
  dataHora: z.string().min(1, "Informe a data e hora"),
  duracaoMinutos: z.coerce.number().min(0),
  local: z.string().optional(),
  notas: z.string().optional(),
  clienteId: z.string().optional(),
  pedidoId: z.string().optional(),
});

export type CompromissoFormValues = z.infer<typeof compromissoSchema>;

export const STATUS_COMPROMISSO_LABEL: Record<string, string> = {
  AGENDADO: "Agendado",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};
