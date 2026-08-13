import type { ReactNode } from "react";
import { FlaskConical, Lock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosClasificacion } from "@/lib/estados";
import { ETIQUETA_CLASIFICACION, type Clasificacion } from "@/nucleo/modelo";
import { cn } from "@/lib/utils";

/** Aviso permanente de que los datos en pantalla son ficticios. */
export function AvisoDemo({ compacto }: { compacto?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border border-warning/40 bg-warning/10 text-warning-foreground",
        compacto ? "px-2.5 py-1 text-[11px]" : "px-3 py-2 text-xs",
      )}
      role="status"
    >
      <FlaskConical className={compacto ? "size-3.5" : "size-4"} aria-hidden="true" />
      <span className="font-medium">Entorno demostrativo — Datos ficticios</span>
    </div>
  );
}

export function BadgeClasificacion({ valor }: { valor: Clasificacion }) {
  return <StatusBadge estado={valor} catalogo={estadosClasificacion} />;
}

export function TextoClasificacion({ valor }: { valor: Clasificacion }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Lock className="size-3" aria-hidden="true" />
      {ETIQUETA_CLASIFICACION[valor]}
    </span>
  );
}

/** Barra de completitud del expediente, con el número siempre visible. */
export function BarraCompletitud({
  valor,
  className,
  compacta,
}: {
  valor: number;
  className?: string;
  compacta?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Progress
        value={valor}
        className={cn("h-2 w-full", compacta && "h-1.5 w-20")}
        indicatorClassName={
          valor === 100 ? "bg-success" : valor >= 60 ? "bg-warning" : "bg-destructive"
        }
      />
      <span className="num shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
        {valor}%
      </span>
    </div>
  );
}

/** Par etiqueta/valor para las fichas de detalle. */
export function Dato({
  etiqueta,
  children,
  className,
}: {
  etiqueta: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 space-y-0.5", className)}>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {etiqueta}
      </dt>
      <dd className="truncate text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function Seccion({
  titulo,
  descripcion,
  acciones,
  children,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-institucional-sm">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-foreground">{titulo}</h2>
          {descripcion && <p className="text-xs text-muted-foreground">{descripcion}</p>}
        </div>
        {acciones}
      </header>
      {children}
    </section>
  );
}
