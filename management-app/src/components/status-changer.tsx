"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  STATUS_PEDIDO_ORDER,
  STATUS_PEDIDO_LABEL,
  STATUS_PEDIDO_COLOR,
} from "@/lib/schemas/pedido";

export function StatusChanger({
  pedidoId,
  status,
}: {
  pedidoId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(novoStatus: string) {
    if (novoStatus === status) return;
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/pedidos/${pedidoId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: novoStatus }),
    });

    setLoading(false);

    if (!res.ok) {
      setError("Não foi possível atualizar o status.");
      return;
    }

    router.refresh();
  }

  return (
    <div>
      <select
        value={status}
        disabled={loading}
        onChange={(e) => handleChange(e.target.value)}
        className={`rounded-full px-3 py-1.5 text-sm font-medium border-0 outline-none ${STATUS_PEDIDO_COLOR[status]}`}
      >
        {STATUS_PEDIDO_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_PEDIDO_LABEL[s]}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
