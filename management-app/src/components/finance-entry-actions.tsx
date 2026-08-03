"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";

export function FinanceEntryActions({
  id,
  liquidado,
  liquidarLabel,
}: {
  id: string;
  liquidado: boolean;
  liquidarLabel: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLiquidar() {
    setLoading(true);
    await fetch(`/api/financeiro/${id}/liquidar`, { method: "PATCH" });
    setLoading(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!window.confirm("Excluir este lançamento?")) return;
    setLoading(true);
    await fetch(`/api/financeiro/${id}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      {!liquidado && (
        <button
          onClick={handleLiquidar}
          disabled={loading}
          title={liquidarLabel}
          className="p-1.5 rounded-md text-muted hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
        >
          <Check size={16} />
        </button>
      )}
      <button
        onClick={handleDelete}
        disabled={loading}
        title="Excluir"
        className="p-1.5 rounded-md text-muted hover:text-danger hover:bg-red-50 disabled:opacity-50"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
