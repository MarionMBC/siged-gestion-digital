import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookmarkPlus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { BadgeClasificacion, Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { estadosDocumento } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import {
  buscar,
  codigoUbicacion,
  CRITERIOS_VACIOS,
  nombreTipoDocumental,
  type ResultadoBusqueda,
} from "@/nucleo/consultas";
import {
  CLASIFICACIONES,
  ESTADOS_DOCUMENTO,
  ETIQUETA_CLASIFICACION,
  type CriteriosBusqueda,
} from "@/nucleo/modelo";
import { eliminarBusqueda, guardarBusqueda, visibleDocumento } from "@/nucleo/repositorio";
import { contextoActual } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/busqueda")({
  component: Busqueda,
  head: () => ({
    meta: [
      { title: "Búsqueda avanzada · SIGED" },
      {
        name: "description",
        content: "Consulta transversal por expediente, persona, metadatos, ubicación y texto OCR.",
      },
    ],
  }),
});

const TODOS = "__todos__";

function Busqueda() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const refrescar = useSigedStore((s) => s.refrescar);
  const [criterios, setCriterios] = useState<CriteriosBusqueda>(CRITERIOS_VACIOS);
  const [nombreGuardado, setNombreGuardado] = useState("");
  const ctx = contextoActual();

  const resultados = useMemo(() => {
    const visibles = base.documentos.filter((d) => visibleDocumento(ctx, d));
    return buscar(base, criterios, visibles);
  }, [base, criterios, ctx]);

  const actualizar = (parcial: Partial<CriteriosBusqueda>) =>
    setCriterios((c) => ({ ...c, ...parcial }));

  const columnas: Array<ColumnaTabla<ResultadoBusqueda>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (r) => r.documento.codigo,
      celda: (r) => <span className="num text-xs">{r.documento.codigo}</span>,
    },
    {
      clave: "documento",
      titulo: "Documento",
      orden: (r) => r.documento.titulo,
      celda: (r) => (
        <div className="min-w-0">
          <Link
            to={`/documentos/${r.documento.id}` as never}
            className="text-sm font-medium text-primary hover:underline"
          >
            {r.documento.titulo}
          </Link>
          <p className="truncate text-xs text-muted-foreground">
            {nombreTipoDocumental(base, r.documento.tipoDocumentalId)}
          </p>
          {r.fragmento && (
            <p className="truncate pt-0.5 text-[11px] italic text-muted-foreground">
              …{r.fragmento}…
            </p>
          )}
        </div>
      ),
    },
    {
      clave: "expediente",
      titulo: "Expediente",
      compacta: true,
      celda: (r) =>
        r.expediente ? (
          <Link
            to={`/expedientes/${r.expediente.id}` as never}
            className="num text-xs text-primary hover:underline"
          >
            {r.expediente.codigo}
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      clave: "coincidencia",
      titulo: "Coincide por",
      compacta: true,
      celda: (r) => (
        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
          {r.coincidencia}
        </span>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (r) => r.documento.estado,
      celda: (r) => <StatusBadge estado={r.documento.estado} catalogo={estadosDocumento} />,
    },
    {
      clave: "clasificacion",
      titulo: "Clasificación",
      compacta: true,
      celda: (r) => <BadgeClasificacion valor={r.documento.clasificacion} />,
    },
    {
      clave: "ubicacion",
      titulo: "Ubicación",
      compacta: true,
      celda: (r) => (
        <span className="num text-xs text-muted-foreground">
          {codigoUbicacion(base, r.documento.ubicacionId)}
        </span>
      ),
    },
    {
      clave: "fecha",
      titulo: "Fecha",
      alineacion: "derecha",
      orden: (r) => r.documento.fechaDocumento,
      celda: (r) => (
        <span className="num text-xs text-muted-foreground">
          {formatearFecha(r.documento.fechaDocumento)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Búsqueda avanzada"
        descripcion="Los filtros se combinan entre sí y siempre respetan la clasificación autorizada para su rol."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Búsqueda avanzada" }]}
      />

      <Seccion titulo="Criterios" descripcion="Deje vacío lo que no quiera restringir.">
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="texto">Texto</Label>
            <Input
              id="texto"
              placeholder="Código, título, persona, identidad, RTN, metadato u OCR"
              value={criterios.texto}
              onChange={(e) => actualizar({ texto: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tipo documental</Label>
            <Select
              value={criterios.tipoDocumentalId || TODOS}
              onValueChange={(v) => actualizar({ tipoDocumentalId: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todos</SelectItem>
                {base.tiposDocumentales.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Serie / sección</Label>
            <Select
              value={criterios.nodoClasificacionId || TODOS}
              onValueChange={(v) => actualizar({ nodoClasificacionId: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todas</SelectItem>
                {base.clasificacion
                  .filter((n) => n.nivel !== "fondo")
                  .map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {n.nombre}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Área</Label>
            <Select
              value={criterios.unidadId || TODOS}
              onValueChange={(v) => actualizar({ unidadId: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todas</SelectItem>
                {base.unidades.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Clasificación</Label>
            <Select
              value={criterios.clasificacion || TODOS}
              onValueChange={(v) => actualizar({ clasificacion: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todas</SelectItem>
                {CLASIFICACIONES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {ETIQUETA_CLASIFICACION[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Estado</Label>
            <Select
              value={criterios.estado || TODOS}
              onValueChange={(v) => actualizar({ estado: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todos</SelectItem>
                {ESTADOS_DOCUMENTO.map((e) => (
                  <SelectItem key={e} value={e}>
                    {estadosDocumento[e]?.etiqueta ?? e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Ubicación</Label>
            <Select
              value={criterios.ubicacionId || TODOS}
              onValueChange={(v) => actualizar({ ubicacionId: v === TODOS ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todas</SelectItem>
                <SelectItem value="sin-ubicacion">Sin ubicación registrada</SelectItem>
                {base.ubicaciones
                  .filter((u) => u.nivel === "deposito" || u.nivel === "caja")
                  .slice(0, 80)
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.codigoCompleto}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desde">Desde</Label>
            <Input
              id="desde"
              type="date"
              value={criterios.desde}
              onChange={(e) => actualizar({ desde: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hasta">Hasta</Label>
            <Input
              id="hasta"
              type="date"
              value={criterios.hasta}
              onChange={(e) => actualizar({ hasta: e.target.value })}
            />
          </div>
          <div className="flex items-end gap-2 pb-1.5">
            <Switch
              id="ocr"
              checked={criterios.incluirOCR}
              onCheckedChange={(v) => actualizar({ incluirOCR: v })}
            />
            <Label htmlFor="ocr" className="text-xs">
              Buscar en texto OCR
            </Label>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2 border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={() => setCriterios(CRITERIOS_VACIOS)}>
            Limpiar
          </Button>
          <div className="flex items-end gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="nombre-busqueda" className="text-xs">
                Guardar esta búsqueda
              </Label>
              <Input
                id="nombre-busqueda"
                className="h-9 w-56"
                placeholder="Nombre"
                value={nombreGuardado}
                onChange={(e) => setNombreGuardado(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              disabled={!nombreGuardado.trim()}
              onClick={() => {
                ejecutar((c) => guardarBusqueda(c, nombreGuardado, criterios), "Búsqueda guardada");
                setNombreGuardado("");
              }}
            >
              <BookmarkPlus className="size-4" aria-hidden="true" />
              Guardar
            </Button>
          </div>
          <p className="num ml-auto text-sm text-muted-foreground">
            {formatearNumero(resultados.length)} resultados
          </p>
        </div>
      </Seccion>

      {base.busquedasGuardadas.length > 0 && (
        <Seccion titulo="Búsquedas guardadas">
          <ul className="flex flex-wrap gap-2">
            {base.busquedasGuardadas.map((busqueda) => (
              <li
                key={busqueda.id}
                className="flex items-center gap-1 rounded-md border border-border px-2 py-1"
              >
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-xs"
                  onClick={() => setCriterios(busqueda.criterios)}
                >
                  <Search className="size-3" aria-hidden="true" />
                  {busqueda.nombre}
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ${busqueda.nombre}`}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    eliminarBusqueda(busqueda.id);
                    refrescar();
                  }}
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <TablaDatos
        filas={resultados}
        columnas={columnas}
        claveFila={(r) => r.documento.id}
        porPagina={15}
        vacio={{
          titulo: "Sin coincidencias",
          descripcion: "Pruebe con menos filtros o active la búsqueda en texto OCR.",
        }}
      />
    </div>
  );
}
