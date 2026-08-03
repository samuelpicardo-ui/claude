"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Plus, X, Loader2 } from "lucide-react";
import { clienteSchema, ClienteFormValues } from "@/lib/schemas/cliente";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

const ESTADOS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB",
  "PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

export function ClienteForm({
  clienteId,
  defaultValues,
}: {
  clienteId?: string;
  defaultValues?: Partial<ClienteFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [cepLoading, setCepLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      nome: "",
      tipo: "PESSOA_FISICA",
      telefones: [""],
      ...defaultValues,
    },
  });

  const tipo = watch("tipo");
  const telefones = watch("telefones") ?? [];

  async function buscarCep(cep: string) {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return;

    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setValue("logradouro", data.logradouro || "");
        setValue("bairro", data.bairro || "");
        setValue("cidade", data.localidade || "");
        setValue("estado", data.uf || "");
      }
    } catch {
      // busca de CEP é apenas um atalho; falha silenciosa não bloqueia o cadastro
    } finally {
      setCepLoading(false);
    }
  }

  async function onSubmit(values: ClienteFormValues) {
    setServerError(null);
    const payload = {
      ...values,
      telefones: values.telefones.filter((t) => t.trim().length > 0),
    };

    const res = await fetch(clienteId ? `/api/clientes/${clienteId}` : "/api/clientes", {
      method: clienteId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setServerError("Não foi possível salvar. Verifique os dados e tente novamente.");
      return;
    }

    router.push("/clientes");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Dados gerais
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nome" required error={errors.nome?.message} className="sm:col-span-2">
            <input className={inputClassName()} {...register("nome")} />
          </Field>

          <Field label="Tipo">
            <select className={inputClassName()} {...register("tipo")}>
              <option value="PESSOA_FISICA">Pessoa física</option>
              <option value="PESSOA_JURIDICA">Pessoa jurídica</option>
            </select>
          </Field>

          <Field label={tipo === "PESSOA_JURIDICA" ? "CNPJ" : "CPF"}>
            <input className={inputClassName()} {...register("documento")} />
          </Field>

          <Field label="Origem do cliente" className="sm:col-span-2">
            <input
              className={inputClassName()}
              placeholder="Ex: indicação, site, Instagram..."
              {...register("origem")}
            />
          </Field>

          <Field label="E-mail" error={errors.email?.message}>
            <input type="email" className={inputClassName()} {...register("email")} />
          </Field>

          <Field label="Aniversário">
            <input type="date" className={inputClassName()} {...register("aniversario")} />
          </Field>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Telefones
        </h2>
        <div className="space-y-2">
          {telefones.map((_, index) => (
            <div key={index} className="flex gap-2">
              <input
                className={inputClassName()}
                placeholder="(21) 99999-9999"
                {...register(`telefones.${index}` as const)}
              />
              <button
                type="button"
                onClick={() =>
                  setValue(
                    "telefones",
                    telefones.filter((_, i) => i !== index)
                  )
                }
                className="shrink-0 rounded-lg border border-border px-3 text-muted hover:text-danger hover:border-danger"
                aria-label="Remover telefone"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setValue("telefones", [...telefones, ""])}
          className="inline-flex items-center gap-1.5 text-sm text-brand font-medium hover:underline"
        >
          <Plus size={16} /> Adicionar telefone
        </button>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
            Endereço
          </h2>
          {cepLoading && <Loader2 size={16} className="animate-spin text-muted" />}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="CEP">
            <Controller
              control={control}
              name="cep"
              render={({ field }) => (
                <input
                  className={inputClassName()}
                  {...field}
                  onBlur={(e) => {
                    field.onBlur();
                    buscarCep(e.target.value);
                  }}
                />
              )}
            />
          </Field>
          <Field label="Logradouro" className="sm:col-span-2">
            <input className={inputClassName()} {...register("logradouro")} />
          </Field>
          <Field label="Número">
            <input className={inputClassName()} {...register("numero")} />
          </Field>
          <Field label="Complemento">
            <input className={inputClassName()} {...register("complemento")} />
          </Field>
          <Field label="Bairro">
            <input className={inputClassName()} {...register("bairro")} />
          </Field>
          <Field label="Cidade">
            <input className={inputClassName()} {...register("cidade")} />
          </Field>
          <Field label="Estado">
            <select className={inputClassName()} {...register("estado")}>
              <option value="">—</option>
              {ESTADOS.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Anotações internas
        </h2>
        <textarea
          rows={4}
          className={inputClassName()}
          placeholder="Visível apenas para você — não aparece no orçamento do cliente"
          {...register("anotacoes")}
        />
      </section>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar cliente"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
