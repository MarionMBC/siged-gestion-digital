import { Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatearTiempoRelativo } from "@/lib/formato";
import { marcarNotificacion, marcarTodasLeidas } from "@/nucleo/repositorio";
import { useBase, useSigedStore } from "@/store/sigedStore";
import { cn } from "@/lib/utils";

const TONO: Record<string, string> = {
  documento_rechazado: "bg-destructive",
  correccion_solicitada: "bg-warning",
  prestamo_vencido: "bg-destructive",
  prestamo_por_vencer: "bg-warning",
  expediente_incompleto: "bg-warning",
  documento_aprobado: "bg-success",
  lote_terminado: "bg-success",
  retencion_proxima: "bg-info",
};

export function PanelNotificaciones() {
  const notificaciones = useBase((b) => b.notificaciones);
  const refrescar = useSigedStore((s) => s.refrescar);
  const sinLeer = notificaciones.filter((n) => !n.leida).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notificaciones">
          <Bell className="size-4" aria-hidden="true" />
          {sinLeer > 0 && (
            <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {sinLeer > 9 ? "9+" : sinLeer}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <p className="font-display text-sm font-semibold">Notificaciones</p>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={() => {
              marcarTodasLeidas();
              refrescar();
            }}
          >
            <CheckCheck className="size-3.5" aria-hidden="true" />
            Marcar todas
          </Button>
        </div>
        <ScrollArea className="max-h-96">
          <ul className="divide-y divide-border">
            {notificaciones.slice(0, 20).map((notificacion) => (
              <li key={notificacion.id}>
                <Link
                  to={(notificacion.ruta ?? "/") as never}
                  onClick={() => {
                    marcarNotificacion(notificacion.id);
                    refrescar();
                  }}
                  className={cn(
                    "flex gap-2.5 px-3 py-2.5 transition-colors hover:bg-accent/50",
                    !notificacion.leida && "bg-accent/25",
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      TONO[notificacion.tipo] ?? "bg-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {notificacion.titulo}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {notificacion.descripcion}
                    </span>
                    <span className="block pt-0.5 text-[11px] text-muted-foreground">
                      {formatearTiempoRelativo(notificacion.creadaEn)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {notificaciones.length === 0 && (
              <li className="px-3 py-8 text-center text-xs text-muted-foreground">
                No hay notificaciones.
              </li>
            )}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
