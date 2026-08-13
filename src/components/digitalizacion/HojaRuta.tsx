import { Check, Circle, Loader2 } from "lucide-react";
import type { PasoRuta } from "@/types/dominio";
import { formatearFechaHora } from "@/lib/formato";
import { TIEMPO_ESTANDAR_ESTACION } from "@/data/catalogos";
import { cn } from "@/lib/utils";

export function HojaRuta({ pasos }: { pasos: PasoRuta[] }) {
  return (
    <ol className="relative space-y-5 border-l border-border pl-6">
      {pasos.map((paso) => {
        const estandar = TIEMPO_ESTANDAR_ESTACION[paso.estacion] ?? 8;
        const excedido = (paso.duracionHoras ?? 0) > estandar;
        const Icono = paso.estado === "completado" ? Check : paso.estado === "en_curso" ? Loader2 : Circle;
        return (
          <li key={paso.estacion} className="relative">
            <span
              className={cn(
                "absolute -left-[31px] flex size-5 items-center justify-center rounded-full border",
                paso.estado === "completado"
                  ? "border-success bg-success text-success-foreground"
                  : paso.estado === "en_curso"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted text-muted-foreground",
              )}
            >
              <Icono
                className={cn("size-3", paso.estado === "en_curso" && "animate-spin")}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sm font-medium text-foreground">{paso.estacion}</p>
                <span className="text-xs text-muted-foreground">{paso.responsable}</span>
                {paso.duracionHoras !== undefined && (
                  <span
                    className={cn(
                      "num text-xs font-medium",
                      excedido ? "text-destructive" : "text-success",
                    )}
                  >
                    {paso.duracionHoras} h · estándar {estandar} h
                  </span>
                )}
              </div>
              <p className="num text-xs text-muted-foreground">
                Inicio {formatearFechaHora(paso.fechaInicio)}
                {paso.fechaFin ? ` · Fin ${formatearFechaHora(paso.fechaFin)}` : ""}
              </p>
              {paso.observaciones && (
                <p className="text-xs text-muted-foreground">{paso.observaciones}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
