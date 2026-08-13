import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, PenLine, XCircle } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Seccion } from "@/components/comunes/Piezas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { estadosDocumento } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { nombrePerfil, nombreTipoDocumental, resumenCalidad } from "@/nucleo/consultas";
import { CRITERIOS_QC, ETIQUETA_CRITERIO, type CriterioQC } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { revisarCalidad } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/calidad")({
  component: ControlCalidad,
  head: () => ({
    meta: [
      { title: "Control de calidad · SIGED" },
      {
        name: "description",
        content: "Revisión, aprobación y devolución de documentos digitalizados.",
      },
    ],
  }),
});

const CRITERIOS_INICIALES = Object.fromEntries(CRITERIOS_QC.map((c) => [c, true])) as Record<
  CriterioQC,
  boolean
>;

function ControlCalidad() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const puedeRevisar = puede(rol, "calidad", "editar");

  const cola = base.documentos.filter((d) => d.estado === "pendiente_qc");
  const [seleccionado, setSeleccionado] = useState<string | undefined>(cola[0]?.id);
  const [criterios, setCriterios] = useState<Record<CriterioQC, boolean>>(CRITERIOS_INICIALES);
  const [motivo, setMotivo] = useState("");

  const documento = base.documentos.find((d) => d.id === seleccionado) ?? cola[0];
  const resumen = resumenCalidad(base);

  const revisar = (resultado: "aprobado" | "rechazado" | "correccion_solicitada") => {
    if (!documento) return;
    ejecutar(
      (c) => revisarCalidad(c, documento.id, resultado, criterios, motivo),
      resultado === "aprobado"
        ? "Documento aprobado"
        : resultado === "rechazado"
          ? "Documento rechazado"
          : "Corrección solicitada",
    );
    setMotivo("");
    setCriterios(CRITERIOS_INICIALES);
    setSeleccionado(undefined);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Control de calidad"
        descripcion="Nada se aprueba en bloque: cada documento se revisa contra los nueve criterios."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Control de calidad" }]}
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <Seccion titulo="En cola" descripcion="Pendientes de revisión.">
          <p className="num font-display text-3xl font-semibold">{formatearNumero(cola.length)}</p>
        </Seccion>
        <Seccion titulo="Aprobados" descripcion="Revisiones favorables.">
          <p className="num font-display text-3xl font-semibold text-success">
            {formatearNumero(resumen.aprobados)}
          </p>
        </Seccion>
        <Seccion titulo="Rechazados" descripcion="Devueltos a digitalización.">
          <p className="num font-display text-3xl font-semibold text-destructive">
            {formatearNumero(resumen.rechazados)}
          </p>
        </Seccion>
        <Seccion titulo="Tasa de aprobación" descripcion="Sobre el total revisado.">
          <p className="num font-display text-3xl font-semibold">{resumen.tasaAprobacion}%</p>
        </Seccion>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <Seccion titulo={`Cola de revisión (${cola.length})`}>
          {cola.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hay documentos pendientes de revisión.
            </p>
          ) : (
            <ul className="max-h-[28rem] space-y-1 overflow-y-auto pr-1">
              {cola.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => setSeleccionado(d.id)}
                    className={
                      documento?.id === d.id
                        ? "w-full rounded-md bg-accent px-2.5 py-2 text-left"
                        : "w-full rounded-md px-2.5 py-2 text-left hover:bg-accent/50"
                    }
                  >
                    <span className="block truncate text-sm font-medium">{d.titulo}</span>
                    <span className="num block text-xs text-muted-foreground">
                      {d.codigo} · {d.paginas} págs. · {formatearFecha(d.fechaDigitalizacion)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Seccion>

        {documento ? (
          <Seccion
            titulo={documento.titulo}
            descripcion={`${documento.codigo} · ${nombreTipoDocumental(base, documento.tipoDocumentalId)} · digitalizado por ${nombrePerfil(base, documento.digitalizadorId)}`}
            acciones={<StatusBadge estado={documento.estado} catalogo={estadosDocumento} />}
          >
            <div className="space-y-4">
              <Link
                to={`/documentos/${documento.id}` as never}
                className="text-xs text-primary hover:underline"
              >
                Abrir el visor completo del documento
              </Link>

              <fieldset className="space-y-2" disabled={!puedeRevisar}>
                <legend className="pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Criterios de revisión
                </legend>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {CRITERIOS_QC.map((criterio) => (
                    <label key={criterio} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={criterios[criterio]}
                        onCheckedChange={(v) =>
                          setCriterios((c) => ({ ...c, [criterio]: v === true }))
                        }
                      />
                      {ETIQUETA_CRITERIO[criterio]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor="motivo-qc">
                  Motivo <span className="text-muted-foreground">(obligatorio al rechazar)</span>
                </Label>
                <Textarea
                  id="motivo-qc"
                  rows={3}
                  disabled={!puedeRevisar}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Folios 3 a 7 con orientación incorrecta; falta el metadato de fecha de emisión."
                />
              </div>

              {puedeRevisar ? (
                <div className="flex flex-wrap gap-2">
                  <Button className="gap-1.5" onClick={() => revisar("aprobado")}>
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Aprobar
                  </Button>
                  <Button
                    variant="destructive"
                    className="gap-1.5"
                    onClick={() => revisar("rechazado")}
                  >
                    <XCircle className="size-4" aria-hidden="true" />
                    Rechazar
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => revisar("correccion_solicitada")}
                  >
                    <PenLine className="size-4" aria-hidden="true" />
                    Solicitar corrección
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Su rol puede consultar la cola, pero no registrar revisiones.
                </p>
              )}
            </div>
          </Seccion>
        ) : (
          <Seccion titulo="Cola vacía">
            <p className="text-sm text-muted-foreground">
              No hay nada pendiente. Los documentos llegan aquí cuando se envían a control de
              calidad.
            </p>
          </Seccion>
        )}
      </div>

      <Seccion titulo="Revisiones recientes" descripcion="Con su revisor y su motivo.">
        <ul className="divide-y divide-border">
          {base.revisiones.slice(0, 15).map((revision) => {
            const doc = base.documentos.find((d) => d.id === revision.documentoId);
            return (
              <li key={revision.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <StatusBadge estado={revision.resultado} />
                <Link
                  to={`/documentos/${revision.documentoId}` as never}
                  className="min-w-0 flex-1 truncate text-sm text-primary hover:underline"
                >
                  {doc?.titulo ?? revision.documentoId}
                </Link>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {revision.motivo || "Sin observaciones"}
                </span>
                <span className="text-xs">{nombrePerfil(base, revision.revisorId)}</span>
                <span className="num text-[11px] text-muted-foreground">
                  {formatearFecha(revision.revisadaEn)}
                </span>
              </li>
            );
          })}
        </ul>
      </Seccion>
    </div>
  );
}
