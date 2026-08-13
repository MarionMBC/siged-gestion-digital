import { useEffect, useRef, useState } from "react";
import { useSesionStore } from "@/store/sesionStore";
import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { BarraLateral } from "@/components/layout/BarraLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { DialogoAtajos } from "@/components/layout/DialogoAtajos";
import { PaletaComandos } from "@/components/layout/PaletaComandos";
import { TooltipProvider } from "@/components/ui/tooltip";

export const Route = createFileRoute("/_panel")({
  component: LayoutPanel,
});

const DESTINOS: Record<string, string> = {
  p: "/",
  a: "/afiliados",
  e: "/expedientes",
  t: "/tramites",
  v: "/ventanilla",
  b: "/busqueda",
};

function LayoutPanel() {
  const navegar = useNavigate();
  const esperandoG = useRef(false);
  const [montado, setMontado] = useState(false);
  const autenticado = useSesionStore((s) => s.autenticado);

  useEffect(() => {
    setMontado(true);
  }, []);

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

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen bg-background">
        <BarraLateral />
        <div className="flex min-w-0 flex-1 flex-col">
          <BarraSuperior />
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </main>
        </div>
      </div>
      <PaletaComandos />
      <DialogoAtajos />
    </TooltipProvider>
  );
}
