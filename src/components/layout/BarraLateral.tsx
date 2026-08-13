import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { NAVEGACION } from "@/lib/navegacion";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/uiStore";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function esRutaActiva(actual: string, ruta: string) {
  if (ruta === "/") return actual === "/";
  if (ruta === "/archivo") return actual === "/archivo";
  return actual === ruta || actual.startsWith(`${ruta}/`);
}

export function BarraLateral() {
  const colapsada = useUiStore((s) => s.sidebarColapsada);
  const alternar = useUiStore((s) => s.alternarSidebar);
  const actual = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
        colapsada ? "w-[68px]" : "w-64",
      )}
    >
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
          SG
        </span>
        {!colapsada && (
          <span className="min-w-0">
            <span className="block truncate font-display text-sm font-semibold text-sidebar-foreground">
              SIGED
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">INJUPEM</span>
          </span>
        )}
      </div>

      <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-2.5 py-4">
        {NAVEGACION.map((grupo) => (
          <div key={grupo.titulo} className="mb-5 last:mb-0">
            {!colapsada && (
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {grupo.titulo}
              </p>
            )}
            <ul className="space-y-0.5">
              {grupo.elementos.map((elemento) => {
                const activo = esRutaActiva(actual, elemento.ruta);
                const Icono = elemento.icono;
                const enlace = (
                  <Link
                    to={elemento.ruta as never}
                    aria-current={activo ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                      activo
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      colapsada && "justify-center px-0",
                    )}
                  >
                    <Icono className="size-4 shrink-0" aria-hidden="true" />
                    {!colapsada && <span className="truncate">{elemento.etiqueta}</span>}
                    {colapsada && <span className="sr-only">{elemento.etiqueta}</span>}
                  </Link>
                );

                return (
                  <li key={elemento.ruta}>
                    {colapsada ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{enlace}</TooltipTrigger>
                        <TooltipContent side="right">{elemento.etiqueta}</TooltipContent>
                      </Tooltip>
                    ) : (
                      enlace
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2.5">
        <button
          type="button"
          onClick={alternar}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            colapsada && "justify-center px-0",
          )}
        >
          {colapsada ? (
            <ChevronsRight className="size-4" aria-hidden="true" />
          ) : (
            <ChevronsLeft className="size-4" aria-hidden="true" />
          )}
          {!colapsada && <span>Contraer menú</span>}
          <span className="sr-only">
            {colapsada ? "Expandir menú lateral" : "Contraer menú lateral"}
          </span>
        </button>
      </div>
    </aside>
  );
}
