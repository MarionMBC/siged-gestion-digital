import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, ScanLine } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { Seccion } from "@/components/comunes/Piezas";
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
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { estadosLote, estadosPrioridad } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { codigoUbicacion, nombreNodo, nombrePerfil, nombreUnidad } from "@/nucleo/consultas";
import {
  ESTADOS_LOTE,
  PRIORIDADES,
  type LoteDigitalizacion,
  type Prioridad,
} from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { crearLote } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/digitalizacion/")({
  component: Digitalizacion,
  head: () => ({
    meta: [
      { title: "Digitalización · SIGED" },
      { name: "description", content: "Lotes de digitalización, carga de archivos y avance." },
    ],
  }),
});

function Digitalizacion() {
  const base = useBase((b) => b);
  const navegar = useNavigate();
  const rol = useSesionStore((s) => s.rol);

  const documentosPorLote = new Map<string, number>();
  for (const documento of base.documentos) {
    if (!documento.loteId) continue;
    documentosPorLote.set(documento.loteId, (documentosPorLote.get(documento.loteId) ?? 0) + 1);
  }

  const columnas: Array<ColumnaTabla<LoteDigitalizacion>> = [
    {
      clave: "codigo",
      titulo: "Lote",
      orden: (l) => l.codigo,
      celda: (l) => <span className="num text-xs font-medium">{l.codigo}</span>,
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (l) => ESTADOS_LOTE.indexOf(l.estado),
      celda: (l) => <StatusBadge estado={l.estado} catalogo={estadosLote} />,
    },
    {
      clave: "avance",
      titulo: "Avance",
      orden: (l) => (documentosPorLote.get(l.id) ?? 0) / Math.max(1, l.documentosEsperados),
      celda: (l) => {
        const cargados = documentosPorLote.get(l.id) ?? 0;
        const porcentaje = Math.min(
          100,
          Math.round((cargados / Math.max(1, l.documentosEsperados)) * 100),
        );
        return (
          <div className="flex items-center gap-2">
            <Progress value={porcentaje} className="h-1.5 w-24" />
            <span className="num text-xs text-muted-foreground">
              {cargados}/{l.documentosEsperados}
            </span>
          </div>
        );
      },
    },
    {
      clave: "prioridad",
      titulo: "Prioridad",
      compacta: true,
      orden: (l) => l.prioridad,
      celda: (l) => <StatusBadge estado={l.prioridad} catalogo={estadosPrioridad} />,
    },
    {
      clave: "unidad",
      titulo: "Área origen",
      compacta: true,
      celda: (l) => <span className="text-xs">{nombreUnidad(base, l.unidadOrigenId)}</span>,
    },
    {
      clave: "serie",
      titulo: "Serie",
      compacta: true,
      celda: (l) => <span className="text-xs">{nombreNodo(base, l.nodoClasificacionId)}</span>,
    },
    {
      clave: "ubicacion",
      titulo: "Ubicación",
      compacta: true,
      celda: (l) => (
        <span className="num text-xs text-muted-foreground">
          {codigoUbicacion(base, l.ubicacionId)}
        </span>
      ),
    },
    {
      clave: "responsable",
      titulo: "Responsable",
      compacta: true,
      celda: (l) => <span className="text-xs">{nombrePerfil(base, l.responsableId)}</span>,
    },
    {
      clave: "fecha",
      titulo: "Fecha",
      alineacion: "derecha",
      orden: (l) => l.fecha,
      celda: (l) => (
        <span className="num text-xs text-muted-foreground">{formatearFecha(l.fecha)}</span>
      ),
    },
  ];

  const enCurso = base.lotes.filter((l) => l.estado !== "archivado");

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Digitalización"
        descripcion="Un solo flujo de entrada: el lote define de dónde viene el papel y a dónde vuelve."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Digitalización" }]}
        acciones={puede(rol, "digitalizacion", "crear") ? <DialogoNuevoLote /> : undefined}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Seccion titulo="Lotes en curso" descripcion="Sin archivar todavía.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(enCurso.length)}
          </p>
        </Seccion>
        <Seccion titulo="Documentos cargados" descripcion="Total en todos los lotes.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(base.documentos.filter((d) => d.loteId).length)}
          </p>
        </Seccion>
        <Seccion titulo="Pendientes de indexación" descripcion="Requieren metadatos.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(
              base.documentos.filter(
                (d) => d.estado === "pendiente_indexacion" || d.estado === "cargado",
              ).length,
            )}
          </p>
        </Seccion>
      </div>

      <TablaDatos
        filas={base.lotes}
        columnas={columnas}
        claveFila={(l) => l.id}
        onFila={(l) => void navegar({ to: `/digitalizacion/${l.id}` as never })}
        ordenInicial={{ clave: "fecha", ascendente: false }}
        vacio={{ titulo: "Sin lotes", descripcion: "Cree un lote para comenzar a digitalizar." }}
      />

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ScanLine className="size-3.5" aria-hidden="true" />
        Formatos admitidos: {base.configuraciones[0]?.formatosPermitidos.join(", ")} · Tamaño máximo{" "}
        {base.configuraciones[0]?.tamanoMaximoMB} MB por archivo.
      </p>
    </div>
  );
}

function DialogoNuevoLote() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [unidad, setUnidad] = useState("");
  const [serie, setSerie] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [responsable, setResponsable] = useState(base.perfiles[0]?.id ?? "");
  const [prioridad, setPrioridad] = useState<Prioridad>("normal");
  const [esperados, setEsperados] = useState(20);
  const [observaciones, setObservaciones] = useState("");

  const series = base.clasificacion.filter((c) => c.nivel === "serie" || c.nivel === "subserie");
  const cajas = base.ubicaciones.filter((u) => u.nivel === "caja");
  const correlativo = base.lotes.length + 1;

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo lote
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo lote de digitalización</DialogTitle>
          <DialogDescription>
            El lote registra de dónde salió el papel y dónde debe volver al terminar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Área origen</Label>
            <Select value={unidad} onValueChange={setUnidad}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {base.unidades.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Serie documental</Label>
            <Select value={serie} onValueChange={setSerie}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {series.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Ubicación de origen</Label>
            <Select value={ubicacion} onValueChange={setUbicacion}>
              <SelectTrigger>
                <SelectValue placeholder="Caja" />
              </SelectTrigger>
              <SelectContent>
                {cajas.slice(0, 100).map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.codigoCompleto}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Responsable</Label>
            <Select value={responsable} onValueChange={setResponsable}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {base.perfiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Prioridad</Label>
            <Select value={prioridad} onValueChange={(v) => setPrioridad(v as Prioridad)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORIDADES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {estadosPrioridad[p]?.etiqueta ?? p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="esperados">Documentos esperados</Label>
            <Input
              id="esperados"
              type="number"
              min={1}
              value={esperados}
              onChange={(e) => setEsperados(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="obs-lote">Observaciones</Label>
            <Textarea
              id="obs-lote"
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              ejecutar(
                (c) =>
                  crearLote(c, {
                    codigo: `LOT-2026-${String(correlativo).padStart(3, "0")}`,
                    fecha: new Date().toISOString(),
                    unidadOrigenId: unidad || undefined,
                    responsableId: responsable,
                    nodoClasificacionId: serie || undefined,
                    ubicacionId: ubicacion || undefined,
                    prioridad,
                    documentosEsperados: esperados,
                    observaciones,
                  }),
                "Lote creado",
              );
              setAbierto(false);
            }}
          >
            Crear lote
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
