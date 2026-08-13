import { useEffect, useRef, useState } from "react";
import { Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { BarraLateral } from "@/components/layout/BarraLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { DialogoAtajos } from "@/components/layout/DialogoAtajos";
import { PaletaComandos } from "@/components/layout/PaletaComandos";
import { TooltipProvider } from "@/components/ui/tooltip";
import { moduloDeRuta } from "@/lib/navegacion";
import { ETIQUETA_MODULO, puede, ROLES } from "@/nucleo/permisos";
import { registrarAccesoDenegado } from "@/nucleo/repositorio";
import { contextoActual, useSesionStore } from "@/store/sesionStore";
import { useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel")({
  component: LayoutPanel,
});

const DESTINOS: Record<string, string> = {
  i: "/",
  d: "/digitalizacion",
  e: "/expedientes",
  o: "/documentos",
  f: "/archivo",
  c: "/catalogo",
  b: "/busqueda",
  r: "/reportes",
};

function LayoutPanel() {
  const navegar = useNavigate();
  const esperandoG = useRef(false);
  const [montado, setMontado] = useState(false);
  const autenticado = useSesionStore((s) => s.autenticado);
  const rol = useSesionStore((s) => s.rol);
  const hidratar = useSigedStore((s) => s.hidratar);
  const hidratado = useSigedStore((s) => s.hidratado);
  const refrescar = useSigedStore((s) => s.refrescar);
  const ruta = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setMontado(true);
    // La semilla es determinística, así que servidor y cliente coinciden en el
    // primer render; el estado persistido se aplica después del montaje.
    if (!hidratado) hidratar();
  }, [hidratar, hidratado]);

  useEffect(() => {
    if (montado && !autenticado) void navegar({ to: "/login" });
  }, [montado, autenticado, navegar]);

  useEffect(() => {
    const manejar = (evento: KeyboardEvent) => {
      const destino = evento.target as HTMLElement | null;
      const escribiendo =
        destino instanceof HTMLInputElement ||
        destino instanceof HTMLTextAreaElement ||
        destino?.isContentEditable;
      if (escribiendo || evento.metaKey || evento.ctrlKey || evento.altKey) return;

      const tecla = evento.key.toLowerCase();
      if (esperandoG.current && DESTINOS[tecla]) {
        esperandoG.current = false;
        void navegar({ to: DESTINOS[tecla] as never });
        return;
      }
      esperandoG.current = tecla === "g";
    };
    document.addEventListener("keydown", manejar);
    return () => document.removeEventListener("keydown", manejar);
  }, [navegar]);

  const modulo = moduloDeRuta(ruta);
  const autorizado = puede(rol, modulo, "ver");

  // El bloqueo por navegación también deja rastro: si no, la auditoría solo
  // vería los intentos que llegaron a ejecutar una operación.
  useEffect(() => {
    if (montado && autenticado && !autorizado) {
      registrarAccesoDenegado(contextoActual(), modulo);
      refrescar();
    }
  }, [autorizado, autenticado, modulo, montado, refrescar]);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen bg-background">
        <BarraLateral />
        <div className="flex min-w-0 flex-1 flex-col">
          <BarraSuperior />
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
            {autorizado ? <Outlet /> : <SinAcceso modulo={modulo} rol={rol} />}
          </main>
        </div>
      </div>
      <PaletaComandos />
      <DialogoAtajos />
    </TooltipProvider>
  );
}

/**
 * Segunda barrera: aunque la barra lateral no muestre el módulo, entrar por URL
 * tampoco sirve. La tercera barrera está en el repositorio.
 */
function SinAcceso({ modulo, rol }: { modulo: string; rol: keyof typeof ROLES }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
      <ShieldAlert className="size-8 text-destructive" aria-hidden="true" />
      <h1 className="font-display text-lg font-semibold text-foreground">Acceso no autorizado</h1>
      <p className="text-sm text-muted-foreground">
        El rol <strong>{ROLES[rol].nombre}</strong> no tiene acceso al módulo{" "}
        <strong>{ETIQUETA_MODULO[modulo as keyof typeof ETIQUETA_MODULO]}</strong>. El intento quedó
        registrado en la auditoría.
      </p>
    </div>
  );
}
