import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/store/uiStore";

const ATAJOS: { teclas: string; accion: string }[] = [
  { teclas: "Ctrl/⌘ + K", accion: "Abrir la paleta de comandos" },
  { teclas: "Shift + ?", accion: "Mostrar esta lista de atajos" },
  { teclas: "G luego I", accion: "Ir a inicio" },
  { teclas: "G luego D", accion: "Ir a digitalización" },
  { teclas: "G luego E", accion: "Ir a expedientes" },
  { teclas: "G luego O", accion: "Ir a documentos" },
  { teclas: "G luego F", accion: "Ir al archivo físico" },
  { teclas: "G luego C", accion: "Ir al catálogo documental" },
  { teclas: "G luego B", accion: "Ir a búsqueda avanzada" },
  { teclas: "G luego R", accion: "Ir a reportes" },
  { teclas: "Esc", accion: "Cerrar diálogos y paneles" },
];

export function DialogoAtajos() {
  const abiertos = useUiStore((s) => s.atajosAbiertos);
  const establecerAtajos = useUiStore((s) => s.establecerAtajos);

  return (
    <Dialog open={abiertos} onOpenChange={establecerAtajos}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Atajos de teclado</DialogTitle>
        </DialogHeader>
        <ul className="divide-y divide-border">
          {ATAJOS.map((atajo) => (
            <li key={atajo.teclas} className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-sm text-foreground">{atajo.accion}</span>
              <kbd className="rounded border border-border bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">
                {atajo.teclas}
              </kbd>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
