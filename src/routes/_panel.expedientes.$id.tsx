import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  FileStack,
  History,
  Link2,
  MapPin,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { QrCode } from "@/components/comunes/QrCode";
import { BadgeClasificacion, BarraCompletitud, Dato, Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { estadosDocumento, estadosExpediente } from "@/lib/estados";
import { formatearFecha, formatearFechaHora, formatearIdentidad } from "@/lib/formato";
import {
  checklistDe,
  codigoUbicacion,
  documentosDeExpediente,
  nombrePerfil,
  nombreTipoExpediente,
  nombreUnidad,
  rutaUbicacion,
} from "@/nucleo/consultas";
import {
  ESTADOS_EXPEDIENTE,
  ETIQUETA_ACCION,
  ETIQUETA_EXIGENCIA,
  type Documento,
  type EstadoExpediente,
} from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { actualizarExpediente, visibleExpediente } from "@/nucleo/repositorio";
import { contextoActual, useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/expedientes/$id")({
  component: DetalleExpediente,
  head: () => ({
    meta: [
      { title: "Expediente · SIGED" },
      { name: "description", content: "Resumen, documentos, checklist, cronología y ubicación." },
    ],
  }),
});

function DetalleExpediente() {
  const { id } = useParams({ from: "/_panel/expedientes/$id" });
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const ctx = contextoActual();

  const expediente = base.expedientes.find((e) => e.id === id);
  if (!expediente) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">El expediente solicitado no existe.</p>
      </div>
    );
  }
  if (!visibleExpediente(ctx, expediente)) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-destructive/50 py-16 text-center">
        <ShieldCheck className="mx-auto mb-3 size-8 text-destructive" aria-hidden="true" />
        <p className="font-display text-sm font-semibold">Expediente no autorizado</p>
      </div>
    );
  }

  const tipo = base.tiposExpediente.find((t) => t.id === expediente.tipoExpedienteId);
  const documentos = documentosDeExpediente(base, expediente.id);
  const checklist = checklistDe(base, expediente);
  const ruta = rutaUbicacion(base, expediente.ubicacionId);
  const movimientos = base.movimientos.filter((m) => m.objetoId === expediente.id);
  const eventos = base.auditoria.filter(
    (a) =>
      (a.entidad === "Expediente" && a.entidadId === expediente.id) ||
      documentos.some((d) => d.id === a.entidadId),
  );
  const puedeEditar = puede(rol, "expedientes", "editar");

  const columnasDocs: Array<ColumnaTabla<Documento>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (d) => d.codigo,
      celda: (d) => <span className="num text-xs">{d.codigo}</span>,
    },
    {
      clave: "titulo",
      titulo: "Documento",
      orden: (d) => d.titulo,
      celda: (d) => (
        <Link
          to={`/documentos/${d.id}` as never}
          className="text-sm font-medium text-primary hover:underline"
        >
          {d.titulo}
        </Link>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (d) => d.estado,
      celda: (d) => <StatusBadge estado={d.estado} catalogo={estadosDocumento} />,
    },
    {
      clave: "paginas",
      titulo: "Págs.",
      alineacion: "derecha",
      compacta: true,
      orden: (d) => d.paginas,
      celda: (d) => <span className="num text-xs">{d.paginas}</span>,
    },
    {
      clave: "fecha",
      titulo: "Digitalizado",
      alineacion: "derecha",
      orden: (d) => d.fechaDigitalizacion,
      celda: (d) => (
        <span className="num text-xs text-muted-foreground">
          {formatearFecha(d.fechaDigitalizacion)}
        </span>
      ),
    },
  ];

  const urlFicha = `https://siged.inprema.gob.hn/expedientes/${expediente.id}`;

  return (
    <div className="space-y-5">
      <PageHeader
        titulo={expediente.titulo}
        descripcion={`${expediente.codigo} · ${nombreTipoExpediente(base, expediente.tipoExpedienteId)}`}
        migas={[
          { etiqueta: "Inicio", href: "/" },
          { etiqueta: "Expedientes", href: "/expedientes" },
          { etiqueta: expediente.codigo },
        ]}
        acciones={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge estado={expediente.estado} catalogo={estadosExpediente} />
            <BadgeClasificacion valor={expediente.clasificacion} />
            {puedeEditar && (
              <Select
                value={expediente.estado}
                onValueChange={(valor) =>
                  ejecutar(
                    (c) =>
                      actualizarExpediente(c, expediente.id, {
                        estado: valor as EstadoExpediente,
                        fechaCierre: valor === "cerrado" ? new Date().toISOString() : undefined,
                      }),
                    "Estado del expediente actualizado",
                  )
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_EXPEDIENTE.map((e) => (
                    <SelectItem key={e} value={e}>
                      {estadosExpediente[e]?.etiqueta ?? e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        }
      />

      <Tabs defaultValue="resumen">
        <TabsList className="flex-wrap">
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="documentos" className="gap-1.5">
            <FileStack className="size-3.5" aria-hidden="true" />
            Documentos ({documentos.length})
          </TabsTrigger>
          <TabsTrigger value="checklist" className="gap-1.5">
            <ClipboardList className="size-3.5" aria-hidden="true" />
            Checklist
          </TabsTrigger>
          <TabsTrigger value="cronologia" className="gap-1.5">
            <History className="size-3.5" aria-hidden="true" />
            Cronología
          </TabsTrigger>
          <TabsTrigger value="ubicacion" className="gap-1.5">
            <MapPin className="size-3.5" aria-hidden="true" />
            Ubicación física
          </TabsTrigger>
          <TabsTrigger value="relaciones" className="gap-1.5">
            <Link2 className="size-3.5" aria-hidden="true" />
            Relaciones
          </TabsTrigger>
          <TabsTrigger value="auditoria" className="gap-1.5">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Auditoría
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resumen" className="space-y-4 pt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Seccion titulo="Datos del expediente">
                <dl className="grid gap-4 sm:grid-cols-3">
                  <Dato etiqueta="Código">{expediente.codigo}</Dato>
                  <Dato etiqueta="Tipo">
                    {nombreTipoExpediente(base, expediente.tipoExpedienteId)}
                  </Dato>
                  <Dato etiqueta="Asunto">{expediente.asunto}</Dato>
                  <Dato etiqueta="Titular">{expediente.personaNombre ?? "—"}</Dato>
                  <Dato etiqueta="Identidad">
                    {expediente.personaIdentidad
                      ? formatearIdentidad(expediente.personaIdentidad)
                      : "—"}
                  </Dato>
                  <Dato etiqueta="RTN">{expediente.personaRtn ?? "—"}</Dato>
                  <Dato etiqueta="Número de afiliado">{expediente.numeroAfiliado ?? "—"}</Dato>
                  <Dato etiqueta="Centro de trabajo">{expediente.centroTrabajo ?? "—"}</Dato>
                  <Dato etiqueta="Área">{nombreUnidad(base, expediente.unidadId)}</Dato>
                  <Dato etiqueta="Responsable">{nombrePerfil(base, expediente.responsableId)}</Dato>
                  <Dato etiqueta="Apertura">{formatearFecha(expediente.fechaApertura)}</Dato>
                  <Dato etiqueta="Cierre">
                    {expediente.fechaCierre ? formatearFecha(expediente.fechaCierre) : "—"}
                  </Dato>
                  <Dato etiqueta="Descripción" className="sm:col-span-3">
                    <span className="whitespace-normal">{expediente.descripcion}</span>
                  </Dato>
                </dl>
              </Seccion>
            </div>

            <div className="space-y-4">
              <Seccion
                titulo="Completitud"
                descripcion="Sobre los requisitos obligatorios del tipo."
              >
                <BarraCompletitud valor={expediente.completitud} />
                <p className="pt-2 text-xs text-muted-foreground">
                  {checklist.filter((c) => c.exigencia === "obligatorio" && c.cumplido).length} de{" "}
                  {checklist.filter((c) => c.exigencia === "obligatorio").length} documentos
                  obligatorios incorporados.
                </p>
              </Seccion>

              <Seccion titulo="Etiqueta del expediente" descripcion="QR hacia esta ficha interna.">
                <div className="flex items-center gap-3">
                  <QrCode valor={urlFicha} tamano={104} />
                  <div className="min-w-0 space-y-1">
                    <p className="num text-xs font-medium">{expediente.codigo}</p>
                    <p className="num text-[11px] text-muted-foreground">
                      {codigoUbicacion(base, expediente.ubicacionId)}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => window.print()}
                    >
                      <Printer className="size-3.5" aria-hidden="true" />
                      Imprimir
                    </Button>
                  </div>
                </div>
              </Seccion>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="documentos" className="pt-4">
          <TablaDatos
            filas={documentos}
            columnas={columnasDocs}
            claveFila={(d) => d.id}
            vacio={{
              titulo: "Sin documentos",
              descripcion: "Este expediente todavía no tiene documentos incorporados.",
            }}
          />
        </TabsContent>

        <TabsContent value="checklist" className="pt-4">
          <Seccion
            titulo={`Checklist — ${tipo?.nombre ?? ""}`}
            descripcion="Definido en Administración → Tipos de expediente. No está fijado en el código."
          >
            <ul className="divide-y divide-border">
              {checklist.map((fila) => (
                <li key={fila.requisitoId} className="flex flex-wrap items-center gap-3 py-3">
                  {fila.cumplido ? (
                    <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Circle
                      className={
                        fila.exigencia === "obligatorio"
                          ? "size-4 shrink-0 text-destructive"
                          : "size-4 shrink-0 text-muted-foreground"
                      }
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 flex-1 text-sm text-foreground">
                    {fila.tipoDocumental}
                    {fila.condicion && (
                      <span className="block text-xs text-muted-foreground">{fila.condicion}</span>
                    )}
                  </span>
                  <StatusBadge estado={fila.exigencia} sinIcono />
                  {fila.documentoId ? (
                    <Link
                      to={`/documentos/${fila.documentoId}` as never}
                      className="text-xs text-primary hover:underline"
                    >
                      Ver documento
                    </Link>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {ETIQUETA_EXIGENCIA[fila.exigencia]} — pendiente
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Seccion>
        </TabsContent>

        <TabsContent value="cronologia" className="pt-4">
          <Seccion titulo="Cronología" descripcion="Etapas del flujo definidas para este tipo.">
            <ol className="space-y-3">
              {(tipo?.flujo ?? []).map((etapa, i) => {
                const alcanzada =
                  expediente.estado === "cerrado" ||
                  i <= Math.floor(((tipo?.flujo.length ?? 1) - 1) * (expediente.completitud / 100));
                return (
                  <li key={etapa} className="flex items-start gap-3">
                    <span
                      className={
                        alcanzada
                          ? "mt-1 size-2.5 shrink-0 rounded-full bg-primary"
                          : "mt-1 size-2.5 shrink-0 rounded-full bg-muted"
                      }
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">{etapa}</p>
                      <p className="text-xs text-muted-foreground">
                        {alcanzada ? "Etapa alcanzada" : "Pendiente"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Seccion>
        </TabsContent>

        <TabsContent value="ubicacion" className="pt-4">
          <Seccion titulo="Ubicación del expediente físico">
            {ruta.length === 0 ? (
              <p className="text-sm text-warning">Sin ubicación física registrada.</p>
            ) : (
              <>
                <p className="num text-lg font-semibold">
                  {codigoUbicacion(base, expediente.ubicacionId)}
                </p>
                <ol className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
                  {ruta.map((u) => (
                    <li
                      key={u.id}
                      className="after:ml-1.5 after:content-['›'] last:after:content-['']"
                    >
                      {u.nombre}
                    </li>
                  ))}
                </ol>
                <Link
                  to={`/archivo?ubicacion=${expediente.ubicacionId}` as never}
                  className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <MapPin className="size-3" aria-hidden="true" />
                  Abrir en el árbol de archivo
                </Link>
              </>
            )}
          </Seccion>
        </TabsContent>

        <TabsContent value="relaciones" className="pt-4">
          <Seccion
            titulo="Préstamos y movimientos"
            descripcion="Salidas registradas de este expediente."
          >
            {movimientos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin movimientos registrados.</p>
            ) : (
              <ul className="divide-y divide-border">
                {movimientos.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center gap-2 py-2.5">
                    <StatusBadge estado={m.estado} />
                    <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                      {m.motivo}
                    </span>
                    <span className="text-xs">{nombrePerfil(base, m.solicitanteId)}</span>
                    <span className="num text-[11px] text-muted-foreground">
                      {formatearFecha(m.fechaSolicitud)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Seccion>
        </TabsContent>

        <TabsContent value="auditoria" className="pt-4">
          <Seccion titulo="Auditoría" descripcion="Eventos del expediente y de sus documentos.">
            <ul className="divide-y divide-border">
              {eventos.slice(0, 60).map((evento) => (
                <li key={evento.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <StatusBadge estado={evento.resultado} />
                  <span className="text-sm">{ETIQUETA_ACCION[evento.accion]}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                    {evento.contexto}
                  </span>
                  <span className="text-xs text-muted-foreground">{evento.usuarioNombre}</span>
                  <span className="num text-[11px] text-muted-foreground">
                    {formatearFechaHora(evento.fecha)}
                  </span>
                </li>
              ))}
            </ul>
          </Seccion>
        </TabsContent>
      </Tabs>
    </div>
  );
}
