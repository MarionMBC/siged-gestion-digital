import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu, Search, MapPin } from "lucide-react";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { ToggleTema } from "@/components/comunes/ToggleTema";
import { PanelNotificaciones } from "@/components/layout/PanelNotificaciones";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAVEGACION, tituloDeRuta } from "@/lib/navegacion";
import { SEDES } from "@/data/catalogos";
import { useSesionStore } from "@/store/sesionStore";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

export function BarraSuperior() {
  const establecerPaleta = useUiStore((s) => s.establecerPaleta);
  const sede = useUiStore((s) => s.sede);
  const establecerSede = useUiStore((s) => s.establecerSede);
  const nombre = useSesionStore((s) => s.nombre);
  const rol = useSesionStore((s) => s.rol);
  const correo = useSesionStore((s) => s.correo);
  const cerrarSesion = useSesionStore((s) => s.cerrarSesion);
  const navegar = useNavigate();
  const actual = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menú">
            <Menu className="size-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 overflow-y-auto p-0">
          <SheetTitle className="border-b border-border px-4 py-4 font-display text-sm">
            SIGED · INJUPEM
          </SheetTitle>
          <nav aria-label="Navegación móvil" className="px-2.5 py-4">
            {NAVEGACION.map((grupo) => (
              <div key={grupo.titulo} className="mb-5">
                <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {grupo.titulo}
                </p>
                <ul className="space-y-0.5">
                  {grupo.elementos.map((elemento) => {
                    const Icono = elemento.icono;
                    const activo =
                      elemento.ruta === "/" ? actual === "/" : actual.startsWith(elemento.ruta);
                    return (
                      <li key={elemento.ruta}>
                        <Link
                          to={elemento.ruta as never}
                          className={cn(
                            "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium",
                            activo
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:bg-accent/60",
                          )}
                        >
                          <Icono className="size-4" aria-hidden="true" />
                          {elemento.etiqueta}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <p className="hidden font-display text-sm font-semibold text-foreground md:block">
        {tituloDeRuta(actual)}
      </p>

      <button
        type="button"
        onClick={() => establecerPaleta(true)}
        className="ml-auto flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-input bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="truncate">Buscar en SIGED</span>
        <kbd className="ml-auto hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] sm:block">
          Ctrl K
        </kbd>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="hidden gap-1.5 md:inline-flex">
            <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
            {sede}
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Sede activa</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {SEDES.map((s) => (
            <DropdownMenuItem key={s} onSelect={() => establecerSede(s)}>
              {s}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <PanelNotificaciones />
      <ToggleTema />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 rounded-md p-1 transition-colors hover:bg-accent"
            aria-label="Menú de la cuenta"
          >
            <AvatarUser nombre={nombre} tamano="sm" />
            <span className="hidden text-left lg:block">
              <span className="block max-w-[10rem] truncate text-xs font-medium text-foreground">
                {nombre}
              </span>
              <span className="block text-[11px] text-muted-foreground">{rol}</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>
            <span className="block text-sm">{nombre}</span>
            <span className="block text-xs font-normal text-muted-foreground">{correo}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void navegar({ to: "/admin/usuarios" })}>
            Usuarios y roles
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => useUiStore.getState().establecerAtajos(true)}>
            Atajos de teclado
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => {
              cerrarSesion();
              void navegar({ to: "/login" });
            }}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
