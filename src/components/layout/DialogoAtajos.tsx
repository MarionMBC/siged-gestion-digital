import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/store/uiStore";

const ATAJOS: { teclas: string; accion: string }[] = [
  { teclas: "Ctrl/⌘ + K", accion: "Abrir la paleta de comandos" },
  { teclas: "Shift + ?", accion: "Mostrar esta lista de atajos" },
  { teclas: "G luego P", accion: "Ir al panel de control" },
  { teclas: "G luego A", accion: "Ir a afiliados" },
  { teclas: "G luego E", accion: "Ir a expedientes" },
  { teclas: "G luego T", accion: "Ir a trámites" },
  { teclas: "G luego V", accion: "Ir a ventanilla" },
  { teclas: "G luego B", accion: "Ir a búsqueda avanzada" },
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
