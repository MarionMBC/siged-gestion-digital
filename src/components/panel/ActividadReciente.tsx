import { useDatosStore } from "@/store/datosStore";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { formatearTiempoRelativo } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";
import { TarjetaGrafica } from "./TarjetaGrafica";

export function ActividadReciente() {
  const montado = useMontado();
  const auditoria = useDatosStore((s) => s.auditoria);

  const eventos = [...auditoria]
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 8);

  return (
    <TarjetaGrafica titulo="Actividad reciente" descripcion="Últimos movimientos registrados">
      <ol className="space-y-4">
        {eventos.map((evento) => (
          <li key={evento.id} className="flex gap-3">
            <AvatarUser nombre={evento.usuario} tamano="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{evento.usuario}</p>
              <p className="text-xs text-muted-foreground">
                {evento.detalle} <span className="num">{evento.entidadId}</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground/80">
                {evento.modulo}
                {montado ? ` · ${formatearTiempoRelativo(evento.fecha)}` : ""}

              </p>
            </div>
          </li>
        ))}
      </ol>
    </TarjetaGrafica>
  );
}
