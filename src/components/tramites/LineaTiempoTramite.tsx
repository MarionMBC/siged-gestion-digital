import { StatusBadge } from "@/components/comunes/StatusBadge";
import { formatearFechaHora } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";
import type { EventoTramite } from "@/types/dominio";

export function LineaTiempoTramite({ historial }: { historial: EventoTramite[] }) {
  const montado = useMontado();
  return (
    <ol className="relative space-y-6 border-l border-border pl-6">
      {historial.map((evento, indice) => (
        <li key={`${evento.fecha}-${indice}`} className="relative">
          <span
            className={`absolute -left-[1.9rem] top-1 size-3 rounded-full border-2 border-background ${
              evento.resultado === "en_curso"
                ? "bg-primary"
                : evento.resultado === "rechazado"
                  ? "bg-destructive"
                  : "bg-success"
            }`}
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{evento.etapa}</h3>
            <StatusBadge estado={evento.resultado} />
          </div>
          <p className="num mt-0.5 text-xs text-muted-foreground">
            {montado ? formatearFechaHora(evento.fecha) : ""} · {evento.usuario} ({evento.rol})
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{evento.comentario}</p>
          {evento.duracionHoras !== undefined && (
            <p className="num mt-1 text-xs text-muted-foreground/80">
              Duración: {evento.duracionHoras} h
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
