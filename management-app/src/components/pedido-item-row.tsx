"use client";

import { Control, Controller, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { Field, inputClassName } from "@/components/ui/field";
import { pedidoSchema } from "@/lib/schemas/pedido";

type PedidoFormInput = z.input<typeof pedidoSchema>;

type CatalogItem = {
  id: string;
  nome: string;
  precoUnitario: number;
  custo: number;
  unidade: string;
};

export function PedidoItemRow({
  index,
  register,
  control,
  setValue,
  produtos,
  servicos,
  tipo,
  subItensText,
  onSubItensChange,
  onRemove,
}: {
  index: number;
  register: UseFormRegister<PedidoFormInput>;
  control: Control<PedidoFormInput>;
  setValue: UseFormSetValue<PedidoFormInput>;
  produtos: CatalogItem[];
  servicos: CatalogItem[];
  tipo: "SERVICO" | "PRODUTO";
  subItensText: string;
  onSubItensChange: (text: string) => void;
  onRemove: () => void;
}) {
  const catalog = tipo === "PRODUTO" ? produtos : servicos;

  function handleCatalogSelect(id: string) {
    if (!id) return;
    const item = catalog.find((c) => c.id === id);
    if (!item) return;

    setValue(`itens.${index}.descricao`, item.nome);
    setValue(`itens.${index}.unidade`, item.unidade);
    setValue(`itens.${index}.precoUnitario`, item.precoUnitario);
    setValue(`itens.${index}.custoUnitario`, item.custo);
    if (tipo === "PRODUTO") {
      setValue(`itens.${index}.produtoId`, id);
      setValue(`itens.${index}.servicoId`, "");
    } else {
      setValue(`itens.${index}.servicoId`, id);
      setValue(`itens.${index}.produtoId`, "");
    }
  }

  return (
    <div className="border border-border rounded-xl p-4 space-y-3 bg-background">
      <div className="flex items-center justify-between gap-2">
        <Controller
          control={control}
          name={`itens.${index}.tipo`}
          render={({ field }) => (
            <div className="flex rounded-lg border border-border overflow-hidden text-xs font-medium">
              <button
                type="button"
                onClick={() => field.onChange("SERVICO")}
                className={`px-3 py-1.5 ${
                  field.value === "SERVICO" ? "bg-brand text-white" : "bg-surface text-muted"
                }`}
              >
                Serviço
              </button>
              <button
                type="button"
                onClick={() => field.onChange("PRODUTO")}
                className={`px-3 py-1.5 ${
                  field.value === "PRODUTO" ? "bg-brand text-white" : "bg-surface text-muted"
                }`}
              >
                Produto
              </button>
            </div>
          )}
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-muted hover:text-danger"
          aria-label="Remover item"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {catalog.length > 0 && (
        <select
          className={inputClassName()}
          defaultValue=""
          onChange={(e) => handleCatalogSelect(e.target.value)}
        >
          <option value="">
            {tipo === "PRODUTO" ? "Selecionar produto do catálogo..." : "Selecionar serviço do catálogo..."}
          </option>
          {catalog.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      )}

      <Field label="Descrição" required>
        <input className={inputClassName()} {...register(`itens.${index}.descricao`)} />
      </Field>

      <Field label="Sub-itens / detalhes (um por linha)">
        <textarea
          rows={2}
          className={inputClassName()}
          value={subItensText}
          onChange={(e) => onSubItensChange(e.target.value)}
          placeholder={"Ex:\nModelo XYZ\nCor branca"}
        />
      </Field>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Field label="Unidade">
          <input className={inputClassName()} {...register(`itens.${index}.unidade`)} />
        </Field>
        <Field label="Qtd.">
          <input
            type="number"
            step="0.01"
            className={inputClassName()}
            {...register(`itens.${index}.quantidade`)}
          />
        </Field>
        <Field label="Preço unit.">
          <input
            type="number"
            step="0.01"
            className={inputClassName()}
            {...register(`itens.${index}.precoUnitario`)}
          />
        </Field>
        <Field label="Custo unit.">
          <input
            type="number"
            step="0.01"
            className={inputClassName()}
            {...register(`itens.${index}.custoUnitario`)}
          />
        </Field>
      </div>
    </div>
  );
}
