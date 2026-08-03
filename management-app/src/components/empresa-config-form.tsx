"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { empresaConfigSchema, EmpresaConfigFormValues } from "@/lib/schemas/empresa-config";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PhotoInput } from "@/components/photo-input";

export function EmpresaConfigForm({
  defaultValues,
}: {
  defaultValues: Partial<EmpresaConfigFormValues>;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EmpresaConfigFormValues>({
    resolver: zodResolver(empresaConfigSchema),
    defaultValues,
  });

  async function onSubmit(values: EmpresaConfigFormValues) {
    setServerError(null);
    setSaved(false);

    const res = await fetch("/api/configuracoes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      setServerError("Não foi possível salvar.");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Logo (aparece no orçamento em PDF)
        </h2>
        <Controller
          control={control}
          name="logo"
          render={({ field }) => <PhotoInput value={field.value} onChange={field.onChange} />}
        />
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Dados da empresa
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nome" required error={errors.nome?.message} className="sm:col-span-2">
            <input className={inputClassName()} {...register("nome")} />
          </Field>
          <Field label="CNPJ">
            <input className={inputClassName()} {...register("cnpj")} />
          </Field>
          <Field label="Telefone">
            <input className={inputClassName()} {...register("telefone")} />
          </Field>
          <Field label="E-mail">
            <input className={inputClassName()} {...register("email")} />
          </Field>
          <Field label="Endereço" className="sm:col-span-2">
            <input className={inputClassName()} {...register("endereco")} />
          </Field>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Padrões do orçamento
        </h2>
        <Field label="Meios de pagamento aceitos">
          <textarea
            rows={2}
            className={inputClassName()}
            placeholder="Ex: Pix, cartão de crédito em até 6x, transferência bancária"
            {...register("meiosPagamento")}
          />
        </Field>
        <Field label="Garantia padrão">
          <input
            className={inputClassName("max-w-xs")}
            placeholder="Ex: 12 meses"
            {...register("garantiaPadrao")}
          />
        </Field>
      </section>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      {saved && <p className="text-sm text-emerald-600">Configurações salvas.</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar configurações"}
      </Button>
    </form>
  );
}
