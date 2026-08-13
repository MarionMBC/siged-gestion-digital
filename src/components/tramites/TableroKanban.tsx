import { useState } from "react";
import { toast } from "sonner";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";
import { cn } from "@/lib/utils";
import type { Tramite } from "@/types/dominio";
import { COLUMNAS_KANBAN } from "./columnas";
import { TarjetaTramite } from "./TarjetaTramite";

interface TableroKanbanProps {
  tramites: Tramite[];
}

export function TableroKanban({ tramites }: TableroKanbanProps) {
  const moverTramite = useDatosStore((s) => s.moverTramite);
  const usuario = useSesionStore((s) => s.nombre);
  const [arrastrado, setArrastrado] = useState<string | null>(null);
  const [columnaActiva, setColumnaActiva] = useState<string | null>(null);

  const soltar = (columnaId: string) => {
    setColumnaActiva(null);
    if (!arrastrado) return;
    const columna = COLUMNAS_KANBAN.find((c) => c.id === columnaId);
    const tramite = tramites.find((t) => t.id === arrastrado);
    setArrastrado(null);
    if (!columna || !tramite) return;
    if (columna.estados.includes(tramite.estado)) return;
    moverTramite(tramite.id, columna.estadoDestino, usuario, `Movido a ${columna.titulo}.`);
    toast.success("Trámite actualizado", {
      description: `${tramite.id} pasó a ${columna.titulo.toLowerCase()}.`,
    });
  };

  return (
    <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
      {COLUMNAS_KANBAN.map((columna) => {
        const items = tramites.filter((t) => columna.estados.includes(t.estado));
        return (
          <section
            key={columna.id}
            onDragOver={(evento) => {
              evento.preventDefault();
              setColumnaActiva(columna.id);
            }}
            onDragLeave={() => setColumnaActiva((actual) => (actual === columna.id ? null : actual))}
            onDrop={() => soltar(columna.id)}
            className={cn(
              "flex w-72 shrink-0 flex-col rounded-xl border border-border bg-muted/40 transition-colors",
              columnaActiva === columna.id && "border-primary/60 bg-primary/5",
            )}
          >
            <header className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
              <h2 className="text-sm font-semibold text-foreground">{columna.titulo}</h2>
              <span className="num rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {items.length}
              </span>
            </header>
            <div className="flex max-h-[62vh] flex-col gap-2.5 overflow-y-auto p-2.5">
              {items.length === 0 && (
                <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                  Sin trámites en esta etapa
                </p>
              )}
              {items.map((tramite) => (
                <TarjetaTramite key={tramite.id} tramite={tramite} onArrastrar={setArrastrado} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
