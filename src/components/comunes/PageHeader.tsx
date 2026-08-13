import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface MigaPan {
  etiqueta: string;
  href?: string;
}

interface PageHeaderProps {
  titulo: string;
  descripcion?: string;
  migas?: MigaPan[];
  acciones?: ReactNode;
}

export function PageHeader({ titulo, descripcion, migas, acciones }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 space-y-1.5">
        {migas && migas.length > 0 && (
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
              {migas.map((miga, indice) => (
                <li key={miga.etiqueta} className="flex items-center gap-1">
                  {indice > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                  {miga.href ? (
                    <Link
                      to={miga.href as never}
                      className="transition-colors hover:text-foreground"
                    >
                      {miga.etiqueta}
                    </Link>
                  ) : (
                    <span className="text-foreground">{miga.etiqueta}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-foreground">
          {titulo}
        </h1>
        {descripcion && <p className="max-w-3xl text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </header>
  );
}
