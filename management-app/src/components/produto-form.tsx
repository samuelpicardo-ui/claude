"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { produtoSchema, ProdutoFormValues, UNIDADES } from "@/lib/schemas/produto";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PhotoInput } from "@/components/photo-input";
import { BarcodeScannerButton } from "@/components/barcode-scanner";

export function ProdutoForm({
  produtoId,
  defaultValues,
}: {
  produtoId?: string;
  defaultValues?: Partial<ProdutoFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof produtoSchema>, unknown, ProdutoFormValues>({
    resolver: zodResolver(produtoSchema),
    defaultValues: {
      nome: "",
      unidade: "un",
      precoUnitario: 0,
      custo: 0,
      estoqueQuantidade: 0,
      ...defaultValues,
    },
  });

  const preco = Number(watch("precoUnitario")) || 0;
  const custo = Number(watch("custo")) || 0;
  const lucro = preco - custo;
  const margem = preco > 0 ? (lucro / preco) * 100 : 0;

  async function onSubmit(values: ProdutoFormValues) {
    setServerError(null);

    const res = await fetch(produtoId ? `/api/produtos/${produtoId}` : "/api/produtos", {
      method: produtoId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setServerError(
        typeof data?.error === "string"
          ? data.error
          : "Não foi possível salvar. Verifique os dados e tente novamente."
      );
      return;
    }

    router.push("/produtos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">Foto</h2>
        <Controller
          control={control}
          name="foto"
          render={({ field }) => (
            <PhotoInput value={field.value} onChange={field.onChange} />
          )}
        />
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Dados gerais
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nome" required error={errors.nome?.message} className="sm:col-span-2">
            <input className={inputClassName()} {...register("nome")} />
          </Field>

          <Field label="Detalhes" className="sm:col-span-2">
            <textarea rows={3} className={inputClassName()} {...register("detalhes")} />
          </Field>

          <Field label="Código de barras">
            <div className="flex gap-2">
              <input className={inputClassName()} {...register("codigoBarras")} />
              <BarcodeScannerButton
                onDetected={(code) => setValue("codigoBarras", code)}
              />
            </div>
          </Field>

          <Field label="Código interno">
            <input className={inputClassName()} {...register("codigoInterno")} />
          </Field>

          <Field label="Unidade de medida" required>
            <input
              list="unidades-produto"
              className={inputClassName()}
              {...register("unidade")}
            />
            <datalist id="unidades-produto">
              {UNIDADES.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </Field>

          <Field label="Estoque disponível">
            <input
              type="number"
              step="0.01"
              className={inputClassName()}
              {...register("estoqueQuantidade")}
            />
          </Field>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Preço de venda
        </h2>
        <Field label="Preço unitário" required error={errors.precoUnitario?.message}>
          <input
            type="number"
            step="0.01"
            className={inputClassName("max-w-xs")}
            {...register("precoUnitario")}
          />
        </Field>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Custo &amp; lucro
        </h2>
        <Field label="Custo" required error={errors.custo?.message}>
          <input
            type="number"
            step="0.01"
            className={inputClassName("max-w-xs")}
            {...register("custo")}
          />
        </Field>
        <div className="flex gap-8 pt-2 border-t border-border">
          <div>
            <div className="text-xs text-muted">Lucro por unidade</div>
            <div className={`text-lg font-semibold ${lucro < 0 ? "text-danger" : ""}`}>
              {lucro.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Margem</div>
            <div className={`text-lg font-semibold ${margem < 0 ? "text-danger" : ""}`}>
              {margem.toFixed(1)}%
            </div>
          </div>
        </div>
      </section>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar produto"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
