import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TarjetaGraficaProps {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function TarjetaGrafica({
  titulo,
  descripcion,
  acciones,
  children,
  className,
}: TarjetaGraficaProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-border bg-card p-5 shadow-institucional-sm",
        className,
      )}
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-card-foreground">{titulo}</h2>
          {descripcion && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{descripcion}</p>
          )}
        </div>
        {acciones}
      </header>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}
