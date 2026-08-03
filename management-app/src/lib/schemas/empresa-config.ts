import { z } from "zod";

export const empresaConfigSchema = z.object({
  nome: z.string().min(1, "Informe o nome da empresa"),
  cnpj: z.string().optional(),
  endereco: z.string().optional(),
  telefone: z.string().optional(),
  email: z.string().optional(),
  logo: z.string().optional(),
  meiosPagamento: z.string().optional(),
  garantiaPadrao: z.string().optional(),
});

export type EmpresaConfigFormValues = z.infer<typeof empresaConfigSchema>;
