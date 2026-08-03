import { z } from "zod";

export const clienteSchema = z.object({
  nome: z.string().min(1, "Informe o nome"),
  origem: z.string().optional(),
  tipo: z.enum(["PESSOA_FISICA", "PESSOA_JURIDICA"]),
  documento: z.string().optional(),
  email: z.union([z.literal(""), z.string().email("E-mail inválido")]).optional(),
  telefones: z.array(z.string()),
  cep: z.string().optional(),
  logradouro: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  aniversario: z.string().optional(),
  anotacoes: z.string().optional(),
});

export type ClienteFormValues = z.infer<typeof clienteSchema>;

export const TIPO_CLIENTE_LABEL: Record<string, string> = {
  PESSOA_FISICA: "Pessoa física",
  PESSOA_JURIDICA: "Pessoa jurídica",
};
