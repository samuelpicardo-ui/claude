"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import { financeEntrySchema, FinanceEntryFormValues } from "@/lib/schemas/finance-entry";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function NovoLancamentoForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof financeEntrySchema>, unknown, FinanceEntryFormValues>({
    resolver: zodResolver(financeEntrySchema),
    defaultValues: { tipo: "RECEITA", descricao: "", valor: 0, dataVencimento: "" },
  });

  async function onSubmit(values: FinanceEntryFormValues) {
    setServerError(null);
    const res = await fetch("/api/financeiro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      setServerError("Não foi possível salvar o lançamento.");
      return;
    }

    reset();
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        <Plus size={16} /> Novo lançamento
      </Button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-surface border border-border rounded-2xl p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Novo lançamento manual
        </h2>
        <button type="button" onClick={() => setOpen(false)} className="text-muted hover:text-foreground">
          <X size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tipo">
          <select className={inputClassName()} {...register("tipo")}>
            <option value="RECEITA">Receita</option>
            <option value="CUSTO">Custo</option>
          </select>
        </Field>
        <Field label="Valor" required error={errors.valor?.message}>
          <input type="number" step="0.01" className={inputClassName()} {...register("valor")} />
        </Field>
        <Field label="Descrição" required error={errors.descricao?.message} className="sm:col-span-2">
          <input className={inputClassName()} {...register("descricao")} />
        </Field>
        <Field label="Vencimento" required error={errors.dataVencimento?.message}>
          <input type="date" className={inputClassName()} {...register("dataVencimento")} />
        </Field>
      </div>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar lançamento"}
      </Button>
    </form>
  );
}
