import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aplicarTemaAlDocumento, useTemaStore } from "@/store/temaStore";

/** Sincroniza la clase .dark del documento con el tema guardado. */
export function useSincronizarTema() {
  const tema = useTemaStore((s) => s.tema);
  useEffect(() => {
    aplicarTemaAlDocumento(tema);
  }, [tema]);
}

export function ToggleTema() {
  const tema = useTemaStore((s) => s.tema);
  const alternarTema = useTemaStore((s) => s.alternarTema);
  useSincronizarTema();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={alternarTema}
      aria-label={tema === "claro" ? "Activar modo oscuro" : "Activar modo claro"}
      title={tema === "claro" ? "Modo oscuro" : "Modo claro"}
    >
      {tema === "claro" ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </Button>
  );
}
