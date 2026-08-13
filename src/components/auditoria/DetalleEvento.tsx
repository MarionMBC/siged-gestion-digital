import type { EventoAuditoria } from "@/types/dominio";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatearFechaHora } from "@/lib/formato";
import { ETIQUETAS_ACCION } from "@/lib/acciones";

interface Props {
  evento: EventoAuditoria | null;
  onCerrar: () => void;
}

export function DetalleEvento({ evento, onCerrar }: Props) {
  return (
    <Sheet open={Boolean(evento)} onOpenChange={(abierto) => !abierto && onCerrar()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {evento && (
          <>
            <SheetHeader className="text-left">
              <SheetTitle className="num">{evento.id}</SheetTitle>
              <SheetDescription>{evento.detalle}</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              <StatusBadge estado={evento.resultado} />

              <ListaDatos
                datos={[
                  { etiqueta: "Fecha y hora", valor: <span className="num">{formatearFechaHora(evento.fecha)}</span> },
                  { etiqueta: "Usuario", valor: evento.usuario },
                  { etiqueta: "Rol", valor: evento.rol },
                  { etiqueta: "Acción", valor: ETIQUETAS_ACCION[evento.accion] },
                  { etiqueta: "Módulo", valor: evento.modulo },
                  { etiqueta: "Entidad", valor: `${evento.entidad} · ${evento.entidadId}` },
                  { etiqueta: "Dirección IP", valor: <span className="num">{evento.ip}</span> },
                  { etiqueta: "Dispositivo", valor: evento.dispositivo },
                ]}
              />

              {evento.antes && evento.despues && (
                <section>
                  <h3 className="mb-3 font-display text-sm font-semibold text-foreground">
                    Comparación de cambios
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                          <th className="px-3 py-2 font-medium">Campo</th>
                          <th className="px-3 py-2 font-medium">Antes</th>
                          <th className="px-3 py-2 font-medium">Después</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.keys(evento.antes).map((campo) => (
                          <tr key={campo} className="border-b border-border/60 last:border-0">
                            <td className="px-3 py-2 capitalize text-muted-foreground">{campo}</td>
                            <td className="px-3 py-2 text-destructive">
                              {String(evento.antes?.[campo] ?? "—")}
                            </td>
                            <td className="px-3 py-2 text-success">
                              {String(evento.despues?.[campo] ?? "—")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
