import { Link, useRouterState } from "@tanstack/react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NAVEGACION } from "@/lib/navegacion";
import { puede } from "@/nucleo/permisos";
import { useConfiguracion, useOrganizacion } from "@/store/sigedStore";
import { useSesionStore } from "@/store/sesionStore";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

export function BarraLateral() {
  const colapsada = useUiStore((s) => s.sidebarColapsada);
  const alternar = useUiStore((s) => s.alternarSidebar);
  const actual = useRouterState({ select: (s) => s.location.pathname });
  const rol = useSesionStore((s) => s.rol);
  const configuracion = useConfiguracion();
  const organizacion = useOrganizacion();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
        colapsada ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
          {configuracion.monograma}
        </span>
        {!colapsada && (
          <span className="min-w-0">
            <span className="block truncate font-display text-sm font-semibold text-sidebar-foreground">
              {configuracion.nombreSistema}
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              {organizacion.siglas}
            </span>
          </span>
        )}
      </div>

      <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-2.5 py-4">
        {NAVEGACION.map((grupo) => {
          // Un módulo sin permiso de lectura no se lista: la barra refleja lo
          // que el rol puede hacer, no un menú fijo con opciones muertas.
          const visibles = grupo.elementos.filter((e) => puede(rol, e.modulo, "ver"));
          if (visibles.length === 0) return null;
          return (
            <div key={grupo.titulo} className="mb-5">
              {!colapsada && (
                <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {grupo.titulo}
                </p>
              )}
              <ul className="space-y-0.5">
                {visibles.map((elemento) => {
                  const Icono = elemento.icono;
                  const activo =
                    elemento.ruta === "/" ? actual === "/" : actual.startsWith(elemento.ruta);
                  const enlace = (
                    <Link
                      to={elemento.ruta as never}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                        colapsada && "justify-center px-0",
                        activo
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                      aria-current={activo ? "page" : undefined}
                    >
                      <Icono className="size-4 shrink-0" aria-hidden="true" />
                      {!colapsada && <span className="truncate">{elemento.etiqueta}</span>}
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
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-2.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={alternar}
          className="w-full justify-start gap-2 text-muted-foreground"
        >
          {colapsada ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="size-4" aria-hidden="true" />
              Contraer
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
