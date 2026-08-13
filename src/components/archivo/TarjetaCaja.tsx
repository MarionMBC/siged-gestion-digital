import type { Caja } from "@/types/dominio";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosGenericos } from "@/lib/estados";
import { cn } from "@/lib/utils";

export function TarjetaCaja({ caja }: { caja: Caja }) {
  const ocupacion = Math.round((caja.ocupacion / caja.capacidad) * 100);
  const color =
    ocupacion >= 100 ? "bg-destructive" : ocupacion >= 85 ? "bg-warning" : "bg-success";

  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="num text-sm font-semibold text-foreground">{caja.id}</p>
          <p className="truncate text-xs text-muted-foreground">
            {caja.sede} · {caja.deposito}
          </p>
        </div>
        <StatusBadge estado={caja.estado} catalogo={estadosGenericos} sinIcono />
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Estante {caja.estante} · Nivel {caja.nivel}
          </span>
          <span className="num font-medium text-foreground">{ocupacion}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-all", color)}
            style={{ width: `${Math.min(ocupacion, 100)}%` }}
          />
        </div>
        <p className="num text-xs text-muted-foreground">
          {caja.ocupacion} de {caja.capacidad} expedientes
        </p>
      </div>
    </article>
  );
}
