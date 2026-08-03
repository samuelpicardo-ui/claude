"use client";

import { useRef } from "react";
import { Camera, X } from "lucide-react";

const MAX_DIMENSION = 900;
const JPEG_QUALITY = 0.82;

async function resizeToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");
  ctx.drawImage(bitmap, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

export function PhotoInput({
  value,
  onChange,
}: {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const dataUrl = await resizeToDataUrl(file);
    onChange(dataUrl);
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-24 w-24 rounded-xl overflow-hidden border border-border bg-background flex items-center justify-center shrink-0">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Foto do produto" className="h-full w-full object-cover" />
        ) : (
          <Camera size={24} className="text-muted" />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-background"
        >
          {value ? "Trocar foto" : "Adicionar foto"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-danger"
          >
            <X size={12} /> Remover
          </button>
        )}
      </div>
    </div>
  );
}
