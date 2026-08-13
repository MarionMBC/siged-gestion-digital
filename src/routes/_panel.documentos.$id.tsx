import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FolderPlus,
  Gauge,
  History,
  Link2,
  MapPin,
  MessageSquarePlus,
  PenLine,
  ScanText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { BadgeClasificacion, Dato, Seccion } from "@/components/comunes/Piezas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { estadosDocumento } from "@/lib/estados";
import {
  formatearFecha,
  formatearFechaHora,
  formatearNumero,
  formatearTamano,
} from "@/lib/formato";
import {
  codigoUbicacion,
  nombreNodo,
  nombrePerfil,
  nombreTipoDocumental,
  nombreUnidad,
  rutaUbicacion,
} from "@/nucleo/consultas";
import {
  CLASIFICACIONES,
  ETIQUETA_ACCION,
  ETIQUETA_CLASIFICACION,
  ETIQUETA_TIPO_CAMPO,
  type Clasificacion,
  type DefinicionCampo,
  type ExtraccionOCR,
} from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import {
  actualizarDocumento,
  asociarDocumento,
  enviarAControlCalidad,
  guardarMetadatos,
  nuevaVersion,
  registrarDescarga,
  visibleDocumento,
} from "@/nucleo/repositorio";
import { contextoActual, useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/documentos/$id")({
  component: VisorDocumento,
  head: () => ({
    meta: [
      { title: "Documento · SIGED" },
      {
        name: "description",
        content: "Visor de documento con metadatos, OCR, versiones y auditoría.",
      },
    ],
  }),
});

function VisorDocumento() {
  const { id } = useParams({ from: "/_panel/documentos/$id" });
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const navegar = useNavigate();
  const [pagina, setPagina] = useState(1);

  const documento = base.documentos.find((d) => d.id === id);
  const ctx = contextoActual();

  if (!documento) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">El documento solicitado no existe.</p>
      </div>
    );
  }

  if (!visibleDocumento(ctx, documento)) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-destructive/50 py-16 text-center">
        <ShieldCheck className="mx-auto mb-3 size-8 text-destructive" aria-hidden="true" />
        <p className="font-display text-sm font-semibold">Documento no autorizado</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Su rol no alcanza la clasificación {ETIQUETA_CLASIFICACION[documento.clasificacion]}.
        </p>
      </div>
    );
  }

  const expediente = base.expedientes.find((e) => e.id === documento.expedienteId);
  const versiones = base.versiones
    .filter((v) => v.documentoId === documento.id)
    .sort((a, b) => b.version - a.version);
  const extraccion = base.extracciones.find((e) => e.documentoId === documento.id);
  const revisiones = base.revisiones.filter((r) => r.documentoId === documento.id);
  const eventos = base.auditoria.filter(
    (a) => a.entidad === "Documento" && a.entidadId === documento.id,
  );
  const ruta = rutaUbicacion(base, documento.ubicacionId);
  const definiciones = base.definicionesCampo.filter(
    (d) => d.activo && (!d.tipoDocumentalId || d.tipoDocumentalId === documento.tipoDocumentalId),
  );
  const valores = base.valoresMetadato.filter((v) => v.documentoId === documento.id);
  const puedeEditar = puede(rol, "documentos", "editar");

  return (
    <div className="space-y-5">
      <PageHeader
        titulo={documento.titulo}
        descripcion={`${documento.codigo} · ${nombreTipoDocumental(base, documento.tipoDocumentalId)}`}
        migas={[
          { etiqueta: "Inicio", href: "/" },
          { etiqueta: "Documentos", href: "/documentos" },
          { etiqueta: documento.codigo },
        ]}
        acciones={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() =>
                ejecutar(
                  (c) => registrarDescarga(c, documento.id),
                  "Descarga registrada en auditoría (URL firmada de un solo uso)",
                )
              }
            >
              <Download className="size-4" aria-hidden="true" />
              Descargar
            </Button>
            {puedeEditar && documento.estado !== "pendiente_qc" && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() =>
                  ejecutar(
                    (c) => enviarAControlCalidad(c, documento.id),
                    "Enviado a control de calidad",
                  )
                }
              >
                <Gauge className="size-4" aria-hidden="true" />
                Enviar a QC
              </Button>
            )}
            {puedeEditar && (
              <DialogoNuevaVersion documentoId={documento.id} paginas={documento.paginas} />
            )}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Panel izquierdo: visor */}
        <section className="space-y-3 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-sm font-semibold">Visor</p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => p - 1)}
                aria-label="Página anterior"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="num px-2 text-xs text-muted-foreground">
                {pagina} / {documento.paginas}
              </span>
              <Button
                variant="outline"
                size="icon"
                disabled={pagina >= documento.paginas}
                onClick={() => setPagina((p) => p + 1)}
                aria-label="Página siguiente"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-center rounded-lg bg-muted/50 p-4">
            <article className="aspect-[1/1.294] w-full max-w-lg space-y-4 rounded-sm bg-white p-8 text-[#111] shadow-lg">
              <header className="flex items-start justify-between border-b border-neutral-300 pb-3">
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-wider">
                    {base.organizaciones[0]?.siglas}
                  </p>
                  <p className="text-[10px] text-neutral-500">
                    {nombreTipoDocumental(base, documento.tipoDocumentalId)}
                  </p>
                </div>
                <p className="font-mono text-[10px] text-neutral-500">
                  {documento.codigo} · v{documento.versionActual}
                </p>
              </header>
              <p className="text-sm font-semibold">{documento.titulo}</p>
              <p className="text-[11px] leading-relaxed text-neutral-700">
                {documento.descripcion}
              </p>
              <div className="space-y-1.5 pt-2">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-1.5 rounded-full bg-neutral-200"
                    style={{ width: `${100 - ((i * 7 + pagina * 3) % 35)}%` }}
                  />
                ))}
              </div>
              <footer className="pt-4 text-[10px] text-neutral-400">
                Representación del folio {pagina} de {documento.paginas} — entorno demostrativo, sin
                archivo binario asociado.
              </footer>
            </article>
          </div>

          <p className="text-[11px] text-muted-foreground">
            El archivo real se sirve desde almacenamiento privado mediante URL firmada de corta
            duración. Ruta lógica:{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono">{documento.rutaArchivo}</code>
          </p>
        </section>

        {/* Panel derecho: información y acciones */}
        <aside className="space-y-4">
          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge estado={documento.estado} catalogo={estadosDocumento} />
              <BadgeClasificacion valor={documento.clasificacion} />
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <Dato etiqueta="Código">{documento.codigo}</Dato>
              <Dato etiqueta="Versión">v{documento.versionActual}</Dato>
              <Dato etiqueta="Tipo documental">
                {nombreTipoDocumental(base, documento.tipoDocumentalId)}
              </Dato>
              <Dato etiqueta="Serie">{nombreNodo(base, documento.nodoClasificacionId)}</Dato>
              <Dato etiqueta="Área responsable">{nombreUnidad(base, documento.unidadId)}</Dato>
              <Dato etiqueta="Digitalizador">{nombrePerfil(base, documento.digitalizadorId)}</Dato>
              <Dato etiqueta="Fecha del documento">{formatearFecha(documento.fechaDocumento)}</Dato>
              <Dato etiqueta="Digitalizado">{formatearFecha(documento.fechaDigitalizacion)}</Dato>
              <Dato etiqueta="Páginas">{formatearNumero(documento.paginas)}</Dato>
              <Dato etiqueta="Formato / tamaño">
                {documento.formato} · {formatearTamano(documento.tamanoKB)}
              </Dato>
              <Dato etiqueta="Checksum" className="col-span-2">
                <code className="font-mono text-[11px]">{documento.checksum}</code>
              </Dato>
            </dl>

            <div className="space-y-1 border-t border-border pt-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Expediente
              </p>
              {expediente ? (
                <Link
                  to={`/expedientes/${expediente.id}` as never}
                  className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <FolderPlus className="size-3.5" aria-hidden="true" />
                  {expediente.codigo} — {expediente.titulo}
                </Link>
              ) : (
                <DialogoAsociar documentoId={documento.id} />
              )}
            </div>

            <div className="space-y-1 border-t border-border pt-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Ubicación del original
              </p>
              {ruta.length > 0 ? (
                <>
                  <p className="num text-sm">{codigoUbicacion(base, documento.ubicacionId)}</p>
                  <p className="text-xs text-muted-foreground">
                    {ruta.map((u) => u.nombre).join(" › ")}
                  </p>
                  <Link
                    to={`/archivo?ubicacion=${documento.ubicacionId}` as never}
                    className="inline-flex items-center gap-1 pt-1 text-xs text-primary hover:underline"
                  >
                    <MapPin className="size-3" aria-hidden="true" />
                    Ver ubicación física
                  </Link>
                </>
              ) : (
                <p className="text-xs text-warning">Sin ubicación física registrada.</p>
              )}
              {puedeEditar && (
                <DialogoUbicacion documentoId={documento.id} actual={documento.ubicacionId} />
              )}
            </div>

            {puedeEditar && (
              <div className="space-y-1.5 border-t border-border pt-3">
                <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Clasificación de seguridad
                </Label>
                <Select
                  value={documento.clasificacion}
                  onValueChange={(valor) =>
                    ejecutar(
                      (c) =>
                        actualizarDocumento(c, documento.id, {
                          clasificacion: valor as Clasificacion,
                        }),
                      "Clasificación actualizada y registrada en auditoría",
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASIFICACIONES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {ETIQUETA_CLASIFICACION[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </section>

          {documento.observaciones && (
            <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs">
              <p className="font-medium">Observación vigente</p>
              <p className="text-muted-foreground">{documento.observaciones}</p>
            </div>
          )}
        </aside>
      </div>

      <Tabs defaultValue="metadatos">
        <TabsList className="flex-wrap">
          <TabsTrigger value="metadatos" className="gap-1.5">
            <PenLine className="size-3.5" aria-hidden="true" />
            Metadatos
          </TabsTrigger>
          <TabsTrigger value="ocr" className="gap-1.5">
            <ScanText className="size-3.5" aria-hidden="true" />
            OCR / Texto
          </TabsTrigger>
          <TabsTrigger value="versiones" className="gap-1.5">
            <History className="size-3.5" aria-hidden="true" />
            Versiones ({versiones.length})
          </TabsTrigger>
          <TabsTrigger value="relaciones" className="gap-1.5">
            <Link2 className="size-3.5" aria-hidden="true" />
            Relaciones
          </TabsTrigger>
          <TabsTrigger value="auditoria" className="gap-1.5">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Auditoría ({eventos.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="metadatos" className="pt-4">
          <FormularioMetadatos
            documentoId={documento.id}
            definiciones={definiciones}
            valores={Object.fromEntries(valores.map((v) => [v.definicionId, v.valor]))}
            editable={puedeEditar}
          />
        </TabsContent>

        <TabsContent value="ocr" className="pt-4">
          <Seccion
            titulo="Texto reconocido"
            descripcion="El texto se conserva para alimentar la búsqueda de texto completo."
          >
            {documento.textoOCR ? (
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-4 font-mono text-xs leading-relaxed">
                {documento.textoOCR}
              </pre>
            ) : (
              <p className="text-sm text-muted-foreground">
                Este documento no tiene texto reconocido.
              </p>
            )}
          </Seccion>

          <div className="pt-4">
            <PanelExtraccion documentoId={documento.id} extraccion={extraccion} />
          </div>
        </TabsContent>

        <TabsContent value="versiones" className="pt-4">
          <Seccion
            titulo="Historial de versiones"
            descripcion="Ninguna versión se sobrescribe: cada carga genera un registro nuevo."
          >
            <ul className="divide-y divide-border">
              {versiones.map((version) => (
                <li key={version.id} className="flex flex-wrap items-start gap-3 py-3">
                  <span className="num flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold">
                    v{version.version}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground">{version.motivo}</p>
                    {version.observaciones && (
                      <p className="text-xs text-muted-foreground">{version.observaciones}</p>
                    )}
                    <p className="pt-0.5 text-[11px] text-muted-foreground">
                      {nombrePerfil(base, version.creadaPor)} ·{" "}
                      {formatearFechaHora(version.creadaEn)} · {formatearNumero(version.paginas)}{" "}
                      págs. · {formatearTamano(version.tamanoKB)}
                    </p>
                    <p className="pt-0.5 font-mono text-[10px] text-muted-foreground">
                      {version.checksum}
                    </p>
                  </div>
                  {version.version === documento.versionActual && (
                    <StatusBadge estado="validado" catalogo={estadosDocumento} sinIcono />
                  )}
                </li>
              ))}
            </ul>
          </Seccion>
        </TabsContent>

        <TabsContent value="relaciones" className="pt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Seccion titulo="Expediente" descripcion="Expediente al que pertenece el documento.">
              {expediente ? (
                <Link
                  to={`/expedientes/${expediente.id}` as never}
                  className="text-sm text-primary hover:underline"
                >
                  {expediente.codigo} — {expediente.titulo}
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">Sin expediente asociado.</p>
              )}
            </Seccion>
            <Seccion titulo="Lote de origen" descripcion="Lote de digitalización del que proviene.">
              {documento.loteId ? (
                <Link
                  to={`/digitalizacion/${documento.loteId}` as never}
                  className="text-sm text-primary hover:underline"
                >
                  {base.lotes.find((l) => l.id === documento.loteId)?.codigo ?? documento.loteId}
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">Sin lote asociado.</p>
              )}
            </Seccion>
            <Seccion titulo="Revisiones de calidad" descripcion="Resultados registrados.">
              {revisiones.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin revisiones.</p>
              ) : (
                <ul className="space-y-2">
                  {revisiones.map((r) => (
                    <li key={r.id} className="flex items-center gap-2 text-sm">
                      <StatusBadge estado={r.resultado} />
                      <span className="text-xs text-muted-foreground">
                        {nombrePerfil(base, r.revisorId)} · {formatearFecha(r.revisadaEn)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Seccion>
            <Seccion titulo="Etiquetas" descripcion="Marcas transversales del documento.">
              {documento.etiquetas.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin etiquetas.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {documento.etiquetas.map((e) => (
                    <span key={e} className="rounded-md bg-muted px-2 py-1 text-xs">
                      {e}
                    </span>
                  ))}
                </div>
              )}
            </Seccion>
          </div>
        </TabsContent>

        <TabsContent value="auditoria" className="pt-4">
          <Seccion
            titulo="Auditoría del documento"
            descripcion="Todo lo ocurrido sobre este registro."
          >
            <ul className="divide-y divide-border">
              {eventos.map((evento) => (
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
              {eventos.length === 0 && (
                <li className="py-6 text-center text-sm text-muted-foreground">
                  Sin eventos registrados.
                </li>
              )}
            </ul>
          </Seccion>
        </TabsContent>
      </Tabs>

      <Button variant="ghost" size="sm" onClick={() => void navegar({ to: "/documentos" })}>
        <ChevronLeft className="size-4" aria-hidden="true" />
        Volver a documentos
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------

function FormularioMetadatos({
  documentoId,
  definiciones,
  valores,
  editable,
}: {
  documentoId: string;
  definiciones: DefinicionCampo[];
  valores: Record<string, string>;
  editable: boolean;
}) {
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [borrador, setBorrador] = useState<Record<string, string>>(valores);
  const faltantes = definiciones.filter((d) => d.requerido && !(borrador[d.id] ?? "").trim());

  return (
    <Seccion
      titulo="Metadatos indexados"
      descripcion="Los campos los define el administrador por tipo documental; no están fijados en el código."
      acciones={
        editable && (
          <Button
            size="sm"
            onClick={() =>
              ejecutar((c) => guardarMetadatos(c, documentoId, borrador), "Metadatos guardados")
            }
          >
            Guardar metadatos
          </Button>
        )
      }
    >
      {faltantes.length > 0 && (
        <p className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
          Faltan {faltantes.length} campos obligatorios:{" "}
          {faltantes.map((f) => f.etiqueta).join(", ")}.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {definiciones.map((definicion) => (
          <div key={definicion.id} className="space-y-1.5">
            <Label htmlFor={definicion.id} className="flex items-center gap-1.5">
              {definicion.etiqueta}
              {definicion.requerido && <span className="text-destructive">*</span>}
              <span className="text-[10px] font-normal text-muted-foreground">
                {ETIQUETA_TIPO_CAMPO[definicion.tipo]}
              </span>
            </Label>
            {definicion.tipo === "texto_largo" ? (
              <Textarea
                id={definicion.id}
                rows={3}
                disabled={!editable}
                value={borrador[definicion.id] ?? ""}
                onChange={(e) => setBorrador((b) => ({ ...b, [definicion.id]: e.target.value }))}
              />
            ) : definicion.tipo === "seleccion" || definicion.tipo === "seleccion_multiple" ? (
              <Select
                value={borrador[definicion.id] ?? ""}
                onValueChange={(valor) => setBorrador((b) => ({ ...b, [definicion.id]: valor }))}
                disabled={!editable}
              >
                <SelectTrigger id={definicion.id}>
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  {definicion.opciones.map((opcion) => (
                    <SelectItem key={opcion} value={opcion}>
                      {opcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : definicion.tipo === "booleano" ? (
              <div className="flex h-9 items-center">
                <Switch
                  id={definicion.id}
                  disabled={!editable}
                  checked={borrador[definicion.id] === "true"}
                  onCheckedChange={(v) =>
                    setBorrador((b) => ({ ...b, [definicion.id]: v ? "true" : "false" }))
                  }
                />
              </div>
            ) : (
              <Input
                id={definicion.id}
                type={
                  definicion.tipo === "numero"
                    ? "number"
                    : definicion.tipo === "fecha"
                      ? "date"
                      : "text"
                }
                disabled={!editable}
                value={
                  definicion.tipo === "fecha"
                    ? (borrador[definicion.id] ?? "").slice(0, 10)
                    : (borrador[definicion.id] ?? "")
                }
                onChange={(e) => setBorrador((b) => ({ ...b, [definicion.id]: e.target.value }))}
              />
            )}
            {definicion.ayuda && (
              <p className="text-[11px] text-muted-foreground">{definicion.ayuda}</p>
            )}
          </div>
        ))}
      </div>
    </Seccion>
  );
}

function PanelExtraccion({
  documentoId,
  extraccion,
}: {
  documentoId: string;
  extraccion: ExtraccionOCR | undefined;
}) {
  const configuracion = useBase((b) => b.configuraciones[0]!);

  if (!configuracion.iaHabilitada) {
    return (
      <Seccion
        titulo="Extracción automática"
        descripcion="Sugerencias de campos a partir del contenido del documento."
      >
        <div className="flex items-start gap-2 rounded-md border border-dashed border-border px-3 py-4 text-sm">
          <Sparkles className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Extracción automática no configurada</p>
            <p className="text-xs text-muted-foreground">
              Actívela en Configuración cuando disponga de un proveedor. El resto del sistema
              funciona con normalidad sin ella: la indexación se hace a mano.
            </p>
          </div>
        </div>
      </Seccion>
    );
  }

  if (!extraccion) {
    return (
      <Seccion titulo="Extracción automática" descripcion="Sin sugerencias para este documento.">
        <p className="text-sm text-muted-foreground">No se ha ejecutado ninguna extracción.</p>
      </Seccion>
    );
  }

  return (
    <Seccion
      titulo="Sugerencias de extracción"
      descripcion="Nada se aplica solo: cada valor exige confirmación explícita."
    >
      <ul className="divide-y divide-border">
        {extraccion.sugerencias.map((sugerencia) => (
          <li key={sugerencia.clave} className="flex flex-wrap items-center gap-3 py-2.5">
            <span className="min-w-40 text-sm font-medium">{sugerencia.etiqueta}</span>
            <span className="num flex-1 text-sm">{sugerencia.valor}</span>
            <span className="num text-xs text-muted-foreground">
              {Math.round(sugerencia.confianza * 100)}% de confianza
            </span>
            {sugerencia.sensible && (
              <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                Dato sensible
              </span>
            )}
            <Button size="sm" variant="outline" data-documento={documentoId}>
              Confirmar
            </Button>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

function DialogoAsociar({ documentoId }: { documentoId: string }) {
  const expedientes = useBase((b) => b.expedientes);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState("");

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <FolderPlus className="size-3.5" aria-hidden="true" />
          Asociar a expediente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Asociar a expediente</DialogTitle>
          <DialogDescription>
            Al asociarlo se recalcula la completitud del expediente de destino.
          </DialogDescription>
        </DialogHeader>
        <Select value={seleccion} onValueChange={setSeleccion}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccione un expediente" />
          </SelectTrigger>
          <SelectContent>
            {expedientes.slice(0, 60).map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.codigo} — {e.titulo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <Button
            disabled={!seleccion}
            onClick={() => {
              ejecutar((c) => asociarDocumento(c, seleccion, documentoId), "Documento asociado");
              setAbierto(false);
            }}
          >
            Asociar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogoUbicacion({
  documentoId,
  actual,
}: {
  documentoId: string;
  actual: string | undefined;
}) {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState(actual ?? "");

  const contenedores = useMemo(
    () => base.ubicaciones.filter((u) => u.nivel === "caja" || u.nivel === "carpeta"),
    [base.ubicaciones],
  );

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="mt-1 h-7 gap-1.5 px-2 text-xs">
          <MapPin className="size-3" aria-hidden="true" />
          Cambiar ubicación
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ubicación del original</DialogTitle>
          <DialogDescription>
            Indique la caja o carpeta donde permanece físicamente el documento.
          </DialogDescription>
        </DialogHeader>
        <Select value={seleccion} onValueChange={setSeleccion}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccione una ubicación" />
          </SelectTrigger>
          <SelectContent>
            {contenedores.slice(0, 120).map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.codigoCompleto}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <Button
            disabled={!seleccion}
            onClick={() => {
              ejecutar(
                (c) => actualizarDocumento(c, documentoId, { ubicacionId: seleccion }),
                "Ubicación actualizada",
              );
              setAbierto(false);
            }}
          >
            Guardar ubicación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogoNuevaVersion({ documentoId, paginas }: { documentoId: string; paginas: number }) {
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [total, setTotal] = useState(paginas);

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <MessageSquarePlus className="size-4" aria-hidden="true" />
          Nueva versión
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar nueva versión</DialogTitle>
          <DialogDescription>
            La versión anterior se conserva íntegra con su checksum.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="motivo-version">Motivo</Label>
            <Input
              id="motivo-version"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Redigitalización por folios ilegibles"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="obs-version">Observaciones</Label>
            <Textarea
              id="obs-version"
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pag-version">Páginas</Label>
            <Input
              id="pag-version"
              type="number"
              min={1}
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!motivo.trim()}
            onClick={() => {
              ejecutar(
                (c) =>
                  nuevaVersion(c, documentoId, {
                    motivo,
                    observaciones,
                    paginas: total,
                    tamanoKB: total * 220,
                  }),
                "Nueva versión registrada",
              );
              setAbierto(false);
              setMotivo("");
              setObservaciones("");
            }}
          >
            Registrar versión
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
