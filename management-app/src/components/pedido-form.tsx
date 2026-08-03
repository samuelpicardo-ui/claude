"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Plus } from "lucide-react";
import { pedidoSchema, PedidoFormValues } from "@/lib/schemas/pedido";
import { Field, inputClassName } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PedidoItemRow } from "@/components/pedido-item-row";

type Cliente = { id: string; nome: string };
type CatalogItem = { id: string; nome: string; precoUnitario: number; custo: number; unidade: string };

function novoItem(tipo: "SERVICO" | "PRODUTO") {
  return {
    tipo,
    produtoId: "",
    servicoId: "",
    descricao: "",
    subItens: [],
    unidade: "un",
    precoUnitario: 0,
    custoUnitario: 0,
    quantidade: 1,
  };
}

export function PedidoForm({
  pedidoId,
  defaultValues,
}: {
  pedidoId?: string;
  defaultValues?: Partial<PedidoFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<CatalogItem[]>([]);
  const [servicos, setServicos] = useState<CatalogItem[]>([]);

  useEffect(() => {
    fetch("/api/clientes").then((r) => r.json()).then(setClientes);
    fetch("/api/produtos").then((r) => r.json()).then(setProdutos);
    fetch("/api/servicos").then((r) => r.json()).then(setServicos);
  }, []);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof pedidoSchema>, unknown, PedidoFormValues>({
    resolver: zodResolver(pedidoSchema),
    defaultValues: {
      clienteId: "",
      itens: [novoItem("SERVICO")],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "itens" });
  const itens = watch("itens");

  const totalServicos = itens
    .filter((i) => i.tipo === "SERVICO")
    .reduce((sum, i) => sum + (Number(i.precoUnitario) || 0) * (Number(i.quantidade) || 0), 0);
  const totalProdutos = itens
    .filter((i) => i.tipo === "PRODUTO")
    .reduce((sum, i) => sum + (Number(i.precoUnitario) || 0) * (Number(i.quantidade) || 0), 0);
  const totalGeral = totalServicos + totalProdutos;

  async function onSubmit(values: PedidoFormValues) {
    setServerError(null);

    const res = await fetch(pedidoId ? `/api/pedidos/${pedidoId}` : "/api/pedidos", {
      method: pedidoId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      setServerError("Não foi possível salvar. Verifique os dados e tente novamente.");
      return;
    }

    const pedido = await res.json();
    router.push(`/pedidos/${pedido.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wide">
          Cliente e condições
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Cliente" required error={errors.clienteId?.message}>
            <select className={inputClassName()} {...register("clienteId")}>
              <option value="">Selecione...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Data do pedido">
            <input type="date" className={inputClassName()} {...register("dataPedido")} />
          </Field>
          <Field label="Forma de pagamento">
            <input
              className={inputClassName()}
              placeholder="Ex: Pix, cartão em 3x..."
              {...register("formaPagamento")}
            />
          </Field>
          <Field label="Garantia">
            <input
              className={inputClassName()}
              placeholder="Ex: 12 meses"
              {...register("garantia")}
            />
          </Field>
          <Field label="Endereço de instalação" className="sm:col-span-2">
            <input className={inputClassName()} {...register("enderecoInstalacao")} />
          </Field>
          <Field label="Observações" className="sm:col-span-2">
            <textarea rows={2} className={inputClassName()} {...register("observacoes")} />
          </Field>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-sm text-muted uppercase tracking-wide">Itens</h2>
        </div>

        {errors.itens?.message && (
          <p className="text-sm text-danger">{errors.itens.message}</p>
        )}

        <div className="space-y-3">
          {fields.map((field, index) => (
            <PedidoItemRow
              key={field.id}
              index={index}
              register={register}
              control={control}
              setValue={setValue}
              produtos={produtos}
              servicos={servicos}
              tipo={itens[index]?.tipo ?? "SERVICO"}
              subItensText={(itens[index]?.subItens ?? []).join("\n")}
              onSubItensChange={(text) =>
                setValue(
                  `itens.${index}.subItens`,
                  text.split("\n").filter((l) => l.trim().length > 0)
                )
              }
              onRemove={() => remove(index)}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => append(novoItem("SERVICO"))}
            className="inline-flex items-center gap-1.5 text-sm text-brand font-medium hover:underline"
          >
            <Plus size={16} /> Adicionar serviço
          </button>
          <span className="text-border">|</span>
          <button
            type="button"
            onClick={() => append(novoItem("PRODUTO"))}
            className="inline-flex items-center gap-1.5 text-sm text-brand font-medium hover:underline"
          >
            <Plus size={16} /> Adicionar produto
          </button>
        </div>

        <div className="border-t border-border pt-4 flex flex-wrap gap-8">
          <div>
            <div className="text-xs text-muted">Total serviços</div>
            <div className="font-semibold">
              {totalServicos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Total produtos</div>
            <div className="font-semibold">
              {totalProdutos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Total geral</div>
            <div className="font-semibold text-brand text-lg">
              {totalGeral.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </div>
          </div>
        </div>
      </section>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar pedido"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
