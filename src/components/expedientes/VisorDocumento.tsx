import { useEffect, useState } from "react";
import { Maximize2, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import type { Documento } from "@/types/dominio";
import { Button } from "@/components/ui/button";
import { HojaDocumento } from "./HojaDocumento";
import { formatearTamano } from "@/lib/formato";

interface VisorDocumentoProps {
  documento: Documento;
  onAnterior: () => void;
  onSiguiente: () => void;
}

export function VisorDocumento({ documento, onAnterior, onSiguiente }: VisorDocumentoProps) {
  const [zoom, setZoom] = useState(1);
  const [rotacion, setRotacion] = useState(0);

  useEffect(() => {
    setZoom(1);
    setRotacion(0);
  }, [documento.id]);

  useEffect(() => {
    const manejar = (evento: KeyboardEvent) => {
      const destino = evento.target as HTMLElement | null;
      if (
        destino instanceof HTMLInputElement ||
        destino instanceof HTMLTextAreaElement ||
        destino?.isContentEditable
      ) {
        return;
      }
      if (evento.key === "ArrowLeft") onAnterior();
      if (evento.key === "ArrowRight") onSiguiente();
      if (evento.key === "+") setZoom((z) => Math.min(2.4, z + 0.2));
      if (evento.key === "-") setZoom((z) => Math.max(0.6, z - 0.2));
      if (evento.key.toLowerCase() === "r") setRotacion((r) => (r + 90) % 360);
    };
    document.addEventListener("keydown", manejar);
    return () => document.removeEventListener("keydown", manejar);
  }, [onAnterior, onSiguiente]);

  return (
    <section className="flex min-h-[520px] flex-col rounded-xl border border-border bg-muted/30">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{documento.nombre}</p>
          <p className="num text-xs text-muted-foreground">
            {documento.formato} · {formatearTamano(documento.tamanoKB)} · {documento.calidadDPI} DPI
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Alejar"
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
          >
            <ZoomOut className="size-4" aria-hidden="true" />
          </Button>
          <span className="num w-12 text-center text-xs text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Acercar"
            onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))}
          >
            <ZoomIn className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Rotar"
            onClick={() => setRotacion((r) => (r + 90) % 360)}
          >
            <RotateCw className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Restablecer vista"
            onClick={() => {
              setZoom(1);
              setRotacion(0);
            }}
          >
            <Maximize2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div
          className="mx-auto w-full max-w-md origin-top shadow-institucional-sm transition-transform"
          style={{ transform: `scale(${zoom}) rotate(${rotacion}deg)` }}
        >
          <HojaDocumento documento={documento} />
        </div>
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
        <Button variant="ghost" size="sm" onClick={onAnterior}>
          ← Anterior
        </Button>
        <p className="text-xs text-muted-foreground">
          Use ← → para navegar, + / − para el zoom y R para rotar
        </p>
        <Button variant="ghost" size="sm" onClick={onSiguiente}>
          Siguiente →
        </Button>
      </footer>
    </section>
  );
}
