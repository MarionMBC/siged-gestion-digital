import { Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatearTiempoRelativo } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/uiStore";

const colorPorTipo: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

export function PanelNotificaciones() {
  const notificaciones = useUiStore((s) => s.notificaciones);
  const marcarLeida = useUiStore((s) => s.marcarLeida);
  const marcarTodasLeidas = useUiStore((s) => s.marcarTodasLeidas);
  const sinLeer = notificaciones.filter((n) => !n.leida).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notificaciones">
          <Bell className="size-4" />
          {sinLeer > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {sinLeer}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-display text-sm font-semibold">Notificaciones</p>
          <Button variant="ghost" size="sm" onClick={marcarTodasLeidas} className="h-7 gap-1.5 text-xs">
            <CheckCheck className="size-3.5" aria-hidden="true" />
            Marcar todas
          </Button>
        </div>
        <ScrollArea className="max-h-80">
          <ul className="divide-y divide-border">
            {notificaciones.map((notificacion) => (
              <li key={notificacion.id}>
                <Link
                  to={notificacion.ruta as never}
                  onClick={() => marcarLeida(notificacion.id)}
                  className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      colorPorTipo[notificacion.tipo] ?? "bg-muted-foreground",
                      notificacion.leida && "opacity-30",
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-sm",
                        notificacion.leida ? "text-muted-foreground" : "font-medium text-foreground",
                      )}
                    >
                      {notificacion.titulo}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {notificacion.descripcion}
                    </span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {formatearTiempoRelativo(notificacion.fecha)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
