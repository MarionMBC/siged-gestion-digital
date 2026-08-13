import { Link } from "@tanstack/react-router";
import { CalendarClock, GripVertical } from "lucide-react";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosPrioridad } from "@/lib/estados";
import { formatearFecha, formatearLempiras } from "@/lib/formato";
import type { Tramite } from "@/types/dominio";
import { IndicadorSla } from "./IndicadorSla";

interface TarjetaTramiteProps {
  tramite: Tramite;
  onArrastrar: (id: string) => void;
}

export function TarjetaTramite({ tramite, onArrastrar }: TarjetaTramiteProps) {
  return (
    <article
      draggable
      onDragStart={(evento) => {
        evento.dataTransfer.setData("text/plain", tramite.id);
        evento.dataTransfer.effectAllowed = "move";
        onArrastrar(tramite.id);
      }}
      className="group cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm transition-colors hover:border-primary/40 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          to="/tramites/$id"
          params={{ id: tramite.id }}
          className="num text-xs font-semibold text-primary hover:underline"
        >
          {tramite.id}
        </Link>
        <GripVertical
          className="size-4 shrink-0 text-muted-foreground/50 group-hover:text-muted-foreground"
          aria-hidden="true"
        />
      </div>
      <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground">{tramite.tipo}</p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{tramite.afiliadoNombre}</p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <StatusBadge estado={tramite.prioridad} catalogo={estadosPrioridad} />
        {tramite.montoEstimado !== undefined && (
          <span className="num text-xs text-muted-foreground">
            {formatearLempiras(tramite.montoEstimado, false)}
          </span>
        )}
      </div>

      <div className="mt-2.5 space-y-1.5">
        <IndicadorSla porcentaje={tramite.slaPorcentaje} />
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          <span className="num">Vence {formatearFecha(tramite.fechaLimite)}</span>
        </p>
      </div>
    </article>
  );
}
