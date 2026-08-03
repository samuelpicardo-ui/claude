"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { compromissoSchema, CompromissoFormValues } from "@/lib/schemas/compromisso";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

type Cliente = { id: string; nome: string };

export function CompromissoForm({
  compromissoId,
  defaultValues,
}: {
  compromissoId?: string;
  defaultValues?: Partial<CompromissoFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);

  useEffect(() => {
    fetch("/api/clientes").then((r) => r.json()).then(setClientes);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof compromissoSchema>, unknown, CompromissoFormValues>({
    resolver: zodResolver(compromissoSchema),
    defaultValues: {
      titulo: "",
      dataHora: "",
      duracaoMinutos: 60,
      ...defaultValues,
    },
  });

  async function onSubmit(values: CompromissoFormValues) {
    setServerError(null);

    const res = await fetch(
      compromissoId ? `/api/compromissos/${compromissoId}` : "/api/compromissos",
      {
        method: compromissoId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      }
    );

    if (!res.ok) {
      setServerError("Não foi possível salvar.");
      return;
    }

    router.push("/agenda");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Título" required error={errors.titulo?.message} className="sm:col-span-2">
            <input className={inputClassName()} {...register("titulo")} />
          </Field>
          <Field label="Data e hora" required error={errors.dataHora?.message}>
            <input type="datetime-local" className={inputClassName()} {...register("dataHora")} />
          </Field>
          <Field label="Duração (minutos)">
            <input type="number" className={inputClassName()} {...register("duracaoMinutos")} />
          </Field>
          <Field label="Cliente">
            <select className={inputClassName()} {...register("clienteId")}>
              <option value="">—</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Local">
            <input className={inputClassName()} {...register("local")} />
          </Field>
          <Field label="Notas" className="sm:col-span-2">
            <textarea rows={3} className={inputClassName()} {...register("notas")} />
          </Field>
        </div>
      </section>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar compromisso"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
