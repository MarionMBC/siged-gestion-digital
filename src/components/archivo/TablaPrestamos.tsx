import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Undo2 } from "lucide-react";
import type { Prestamo } from "@/types/dominio";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { estadosGenericos } from "@/lib/estados";
import { formatearFecha } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export function TablaPrestamos({ prestamos }: { prestamos: Prestamo[] }) {
  const devolverPrestamo = useDatosStore((s) => s.devolverPrestamo);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombre = useSesionStore((s) => s.nombre);
  const rol = useSesionStore((s) => s.rol);

  const devolver = (prestamo: Prestamo) => {
    devolverPrestamo(prestamo.id);
    registrarAuditoria({
      usuario: nombre,
      rol,
      accion: "modificacion",
      modulo: "Archivo",
      entidad: "Préstamo",
      entidadId: prestamo.id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Devolución del expediente ${prestamo.expedienteId}.`,
    });
    toast.success(`Préstamo ${prestamo.id} devuelto`, {
      description: `Expediente ${prestamo.expedienteId} reintegrado al archivo.`,
    });
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">Préstamo</th>
            <th className="px-4 py-2.5 font-medium">Expediente</th>
            <th className="px-4 py-2.5 font-medium">Solicitante</th>
            <th className="px-4 py-2.5 font-medium">Motivo</th>
            <th className="px-4 py-2.5 font-medium">Salida</th>
            <th className="px-4 py-2.5 font-medium">Compromiso</th>
            <th className="px-4 py-2.5 font-medium">Estado</th>
            <th className="px-4 py-2.5 text-right font-medium">Acción</th>
          </tr>
        </thead>
        <tbody>
          {prestamos.map((p) => (
            <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
              <td className="num px-4 py-2.5 font-medium text-foreground">{p.id}</td>
              <td className="px-4 py-2.5">
                <Link
                  to="/expedientes/$id"
                  params={{ id: p.expedienteId }}
                  className="num text-primary hover:underline"
                >
                  {p.expedienteId}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{p.afiliadoNombre}</p>
              </td>
              <td className="px-4 py-2.5 text-muted-foreground">{p.solicitante}</td>
              <td className="max-w-56 truncate px-4 py-2.5 text-muted-foreground">{p.motivo}</td>
              <td className="num px-4 py-2.5 text-muted-foreground">{formatearFecha(p.fechaSalida)}</td>
              <td className="num px-4 py-2.5 text-muted-foreground">
                {formatearFecha(p.fechaCompromiso)}
              </td>
              <td className="px-4 py-2.5">
                <StatusBadge estado={p.estado} catalogo={estadosGenericos} />
              </td>
              <td className="px-4 py-2.5 text-right">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={p.estado === "devuelto"}
                  onClick={() => devolver(p)}
                >
                  <Undo2 className="size-4" aria-hidden="true" />
                  Devolver
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
