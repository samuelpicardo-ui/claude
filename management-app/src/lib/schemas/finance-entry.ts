import { z } from "zod";

export const financeEntrySchema = z.object({
  tipo: z.enum(["RECEITA", "CUSTO"]),
  descricao: z.string().min(1, "Informe a descrição"),
  valor: z.coerce.number().gt(0, "Valor deve ser maior que zero"),
  dataVencimento: z.string().min(1, "Informe a data"),
});

export type FinanceEntryFormValues = z.infer<typeof financeEntrySchema>;
