import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileStack } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { BadgeClasificacion } from "@/components/comunes/Piezas";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { estadosDocumento } from "@/lib/estados";
import { formatearFecha, formatearNumero, formatearTamano } from "@/lib/formato";
import { codigoUbicacion, nombreTipoDocumental, nombreUnidad } from "@/nucleo/consultas";
import { ESTADOS_DOCUMENTO, type Documento } from "@/nucleo/modelo";
import { visibleDocumento } from "@/nucleo/repositorio";
import { contextoActual } from "@/store/sesionStore";
import { useBase } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/documentos/")({
  component: Documentos,
  head: () => ({
    meta: [
      { title: "Documentos · SIGED" },
      {
        name: "description",
        content: "Documentos digitales con metadatos, clasificación, ubicación física y versiones.",
      },
    ],
  }),
});

const TODOS = "__todos__";

function Documentos() {
  const base = useBase((b) => b);
  const navegar = useNavigate();
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState(TODOS);
  const [tipo, setTipo] = useState(TODOS);
  const [unidad, setUnidad] = useState(TODOS);

  const ctx = contextoActual();

  const filas = useMemo(() => {
    const termino = texto.trim().toLowerCase();
    return (
      base.documentos
        // El filtrado por visibilidad replica lo que hará la política RLS.
        .filter((d) => visibleDocumento(ctx, d))
        .filter((d) => (estado === TODOS ? true : d.estado === estado))
        .filter((d) => (tipo === TODOS ? true : d.tipoDocumentalId === tipo))
        .filter((d) => (unidad === TODOS ? true : d.unidadId === unidad))
        .filter((d) =>
          termino === ""
            ? true
            : d.titulo.toLowerCase().includes(termino) ||
              d.codigo.toLowerCase().includes(termino) ||
              d.descripcion.toLowerCase().includes(termino),
        )
    );
  }, [base.documentos, ctx, estado, texto, tipo, unidad]);

  const columnas: Array<ColumnaTabla<Documento>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (d) => d.codigo,
      celda: (d) => <span className="num text-xs font-medium">{d.codigo}</span>,
    },
    {
      clave: "titulo",
      titulo: "Documento",
      orden: (d) => d.titulo,
      celda: (d) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{d.titulo}</p>
          <p className="truncate text-xs text-muted-foreground">
            {nombreTipoDocumental(base, d.tipoDocumentalId)} · v{d.versionActual}
          </p>
        </div>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (d) => d.estado,
      celda: (d) => <StatusBadge estado={d.estado} catalogo={estadosDocumento} />,
    },
    {
      clave: "clasificacion",
      titulo: "Clasificación",
      orden: (d) => d.clasificacion,
      compacta: true,
      celda: (d) => <BadgeClasificacion valor={d.clasificacion} />,
    },
    {
      clave: "unidad",
      titulo: "Área",
      compacta: true,
      orden: (d) => nombreUnidad(base, d.unidadId),
      celda: (d) => <span className="text-xs">{nombreUnidad(base, d.unidadId)}</span>,
    },
    {
      clave: "ubicacion",
      titulo: "Ubicación física",
      compacta: true,
      celda: (d) => (
        <span className="num text-xs text-muted-foreground">
          {codigoUbicacion(base, d.ubicacionId)}
        </span>
      ),
    },
    {
      clave: "paginas",
      titulo: "Págs.",
      alineacion: "derecha",
      compacta: true,
      orden: (d) => d.paginas,
      celda: (d) => <span className="num text-xs">{formatearNumero(d.paginas)}</span>,
    },
    {
      clave: "tamano",
      titulo: "Tamaño",
      alineacion: "derecha",
      compacta: true,
      orden: (d) => d.tamanoKB,
      celda: (d) => <span className="num text-xs">{formatearTamano(d.tamanoKB)}</span>,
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

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Documentos"
        descripcion={`${formatearNumero(filas.length)} documentos visibles para su rol y clasificación.`}
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Documentos" }]}
      />

      <div className="grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Buscar por título, código o descripción"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-label="Buscar documentos"
        />
        <Select value={estado} onValueChange={setEstado}>
          <SelectTrigger aria-label="Filtrar por estado">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos los estados</SelectItem>
            {ESTADOS_DOCUMENTO.map((e) => (
              <SelectItem key={e} value={e}>
                {estadosDocumento[e]?.etiqueta ?? e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tipo} onValueChange={setTipo}>
          <SelectTrigger aria-label="Filtrar por tipo documental">
            <SelectValue placeholder="Tipo documental" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos los tipos</SelectItem>
            {base.tiposDocumentales.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={unidad} onValueChange={setUnidad}>
          <SelectTrigger aria-label="Filtrar por área">
            <SelectValue placeholder="Área" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todas las áreas</SelectItem>
            {base.unidades.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <TablaDatos
        filas={filas}
        columnas={columnas}
        claveFila={(d) => d.id}
        onFila={(d) => void navegar({ to: `/documentos/${d.id}` as never })}
        ordenInicial={{ clave: "fecha", ascendente: false }}
        vacio={{
          titulo: "Sin documentos",
          descripcion:
            "Ningún documento coincide con los filtros, o su rol no alcanza la clasificación de los que existen.",
        }}
      />

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <FileStack className="size-3.5" aria-hidden="true" />
        La lista ya viene filtrada por clasificación de seguridad y ámbito de unidad del rol activo.
      </p>
    </div>
  );
}
