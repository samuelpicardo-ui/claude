"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeleteButton({
  url,
  redirectTo,
  confirmMessage = "Tem certeza que deseja excluir?",
  label = "Excluir",
}: {
  url: string;
  redirectTo: string;
  confirmMessage?: string;
  label?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!window.confirm(confirmMessage)) return;
    setLoading(true);
    setError(null);

    const res = await fetch(url, { method: "DELETE" });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Não foi possível excluir.");
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <div>
      <Button type="button" variant="danger" onClick={handleDelete} disabled={loading}>
        <Trash2 size={16} /> {loading ? "Excluindo..." : label}
      </Button>
      {error && <p className="text-sm text-danger mt-2">{error}</p>}
    </div>
  );
}
