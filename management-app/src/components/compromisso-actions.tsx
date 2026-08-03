"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";

export function CompromissoActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleConcluir() {
    setLoading(true);
    await fetch(`/api/compromissos/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CONCLUIDO" }),
    });
    setLoading(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!window.confirm("Excluir este compromisso?")) return;
    setLoading(true);
    await fetch(`/api/compromissos/${id}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      {status === "AGENDADO" && (
        <button
          onClick={handleConcluir}
          disabled={loading}
          title="Marcar como concluído"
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
