import { createFileRoute, useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, Box, ScanLine } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { EmptyState } from "@/components/comunes/EmptyState";
import { ListaDatos } from "@/components/comunes/ListaDatos";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { HojaRuta } from "@/components/digitalizacion/HojaRuta";
import { Button } from "@/components/ui/button";
import { estadosLote } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { useDatosStore, useLote } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export const Route = createFileRoute("/_panel/digitalizacion/$id")({
  head: () => ({
    meta: [
      { title: "Detalle de lote · SIGED INPREMA" },
      { name: "description", content: "Hoja de ruta y avance del lote de digitalización." },
      { property: "og:title", content: "Detalle de lote · SIGED INPREMA" },
      { property: "og:description", content: "Hoja de ruta y avance del lote de digitalización." },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const { id } = useParams({ from: "/_panel/digitalizacion/$id" });
  const lote = useLote(id);
  const avanzarLote = useDatosStore((s) => s.avanzarLote);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombre = useSesionStore((s) => s.nombre);
  const rol = useSesionStore((s) => s.rol);

  if (!lote) {
    return (
      <EmptyState
        icono={ScanLine}
        titulo="Lote no encontrado"
        descripcion="El lote solicitado no existe o fue retirado del sistema."
      />
    );
  }

  const enCurso = lote.pasos.find((p) => p.estado === "en_curso");
  const avance = Math.round((lote.fichasDigitalizadas / lote.fichasRequeridas) * 100);

  const avanzar = () => {
    if (!enCurso) return;
    avanzarLote(lote.id);
    registrarAuditoria({
      usuario: nombre,
      rol,
      accion: "modificacion",
      modulo: "Digitalización",
      entidad: "Lote",
      entidadId: lote.id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Estación ${enCurso.estacion} completada.`,
    });
    toast.success(`Estación ${enCurso.estacion} completada`, {
      description: "La hoja de ruta avanzó a la siguiente estación.",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        titulo={`Lote ${lote.id}`}
        descripcion={`${lote.municipio}, ${lote.departamento} · Sede ${lote.sede}`}
        migas={[
          { etiqueta: "Digitalización", href: "/digitalizacion" },
          { etiqueta: lote.id },
        ]}
        acciones={
          <>
            <StatusBadge estado={lote.estado} catalogo={estadosLote} />
            <Button variant="institucional" onClick={avanzar} disabled={!enCurso}>
              <ArrowRight className="size-4" aria-hidden="true" />
              Completar estación
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-5 font-display text-base font-semibold text-foreground">
            Hoja de ruta documental
          </h2>
          <HojaRuta pasos={lote.pasos} />
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 font-display text-base font-semibold text-foreground">
              Avance del lote
            </h2>
            <p className="num font-display text-3xl font-bold text-foreground">{avance}%</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${avance}%` }} />
            </div>
            <p className="num mt-2 text-xs text-muted-foreground">
              {formatearNumero(lote.fichasDigitalizadas)} de{" "}
              {formatearNumero(lote.fichasRequeridas)} fichas
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-foreground">
              <Box className="size-4" aria-hidden="true" />
              Datos del lote
            </h2>
            <ListaDatos
              columnas={1}
              datos={[
                { etiqueta: "Caja asignada", valor: <span className="num">{lote.cajaId}</span> },
                { etiqueta: "Creado por", valor: lote.creadoPor },
                {
                  etiqueta: "Fecha de creación",
                  valor: <span className="num">{formatearFecha(lote.fechaCreacion)}</span>,
                },
                { etiqueta: "Estación actual", valor: enCurso?.estacion ?? "Finalizado" },
                { etiqueta: "Observaciones", valor: lote.observaciones },
              ]}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
