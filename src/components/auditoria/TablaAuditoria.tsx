import type { EventoAuditoria } from "@/types/dominio";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatearFechaHora } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";
import { ETIQUETAS_ACCION } from "@/lib/acciones";

interface Props {
  eventos: EventoAuditoria[];
  onVer: (evento: EventoAuditoria) => void;
}

export function TablaAuditoria({ eventos, onVer }: Props) {
  const montado = useMontado();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[980px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">Fecha y hora</th>
            <th className="px-4 py-2.5 font-medium">Usuario</th>
            <th className="px-4 py-2.5 font-medium">Acción</th>
            <th className="px-4 py-2.5 font-medium">Módulo</th>
            <th className="px-4 py-2.5 font-medium">Entidad</th>
            <th className="px-4 py-2.5 font-medium">Origen</th>
            <th className="px-4 py-2.5 font-medium">Resultado</th>
            <th className="px-4 py-2.5 text-right font-medium">Detalle</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((e) => (
            <tr key={e.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
              <td className="num whitespace-nowrap px-4 py-2.5 text-muted-foreground">
                {montado ? formatearFechaHora(e.fecha) : "—"}
              </td>
              <td className="px-4 py-2.5">
                <p className="font-medium text-foreground">{e.usuario}</p>
                <p className="text-xs text-muted-foreground">{e.rol}</p>
              </td>
              <td className="px-4 py-2.5 text-muted-foreground">{ETIQUETAS_ACCION[e.accion]}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{e.modulo}</td>
              <td className="px-4 py-2.5">
                <p className="text-foreground">{e.entidad}</p>
                <p className="num text-xs text-muted-foreground">{e.entidadId}</p>
              </td>
              <td className="num px-4 py-2.5 text-xs text-muted-foreground">{e.ip}</td>
              <td className="px-4 py-2.5">
                <StatusBadge estado={e.resultado} sinIcono />
              </td>
              <td className="px-4 py-2.5 text-right">
                <Button variant="ghost" size="sm" onClick={() => onVer(e)}>
                  Ver
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
