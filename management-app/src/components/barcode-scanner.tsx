"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine, X } from "lucide-react";

export function BarcodeScannerButton({
  onDetected,
}: {
  onDetected: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 rounded-lg border border-border px-3 text-muted hover:text-brand hover:border-brand"
        aria-label="Escanear código de barras"
        title="Escanear código de barras"
      >
        <ScanLine size={16} />
      </button>
      {open && (
        <ScannerModal
          onDetected={(code) => {
            onDetected(code);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function ScannerModal({
  onDetected,
  onClose,
}: {
  onDetected: (code: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let controls: { stop: () => void } | undefined;
    let cancelled = false;

    import("@zxing/browser")
      .then(async ({ BrowserMultiFormatReader }) => {
        if (cancelled || !videoRef.current) return;
        const reader = new BrowserMultiFormatReader();
        controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result) => {
            if (result) onDetected(result.getText());
          }
        );
      })
      .catch(() => setError("Não foi possível acessar a câmera."));

    return () => {
      cancelled = true;
      controls?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl overflow-hidden w-full max-w-md">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="font-medium text-sm">Escanear código de barras</span>
          <button onClick={onClose} aria-label="Fechar" className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>
        <div className="aspect-square bg-black relative">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm p-4 text-center">
              {error}
            </div>
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          )}
        </div>
      </div>
    </div>
  );
}
