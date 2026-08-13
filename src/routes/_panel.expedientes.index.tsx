import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import { BadgeClasificacion, BarraCompletitud } from "@/components/comunes/Piezas";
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
import { Textarea } from "@/components/ui/textarea";
import { estadosExpediente } from "@/lib/estados";
import { formatearFecha, formatearIdentidad, formatearNumero } from "@/lib/formato";
import { codigoUbicacion, nombreTipoExpediente, nombreUnidad } from "@/nucleo/consultas";
import { ESTADOS_EXPEDIENTE, type Expediente } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { crearExpediente, visibleExpediente } from "@/nucleo/repositorio";
import { contextoActual, useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/expedientes/")({
  component: Expedientes,
  head: () => ({
    meta: [
      { title: "Expedientes · SIGED" },
      {
        name: "description",
        content: "Expedientes electrónicos con checklist, completitud y ubicación del original.",
      },
    ],
  }),
});

const TODOS = "__todos__";

function Expedientes() {
  const base = useBase((b) => b);
  const navegar = useNavigate();
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState(TODOS);
  const [tipo, setTipo] = useState(TODOS);
  const rol = useSesionStore((s) => s.rol);
  const ctx = contextoActual();

  const filas = useMemo(() => {
    const termino = texto.trim().toLowerCase();
    return base.expedientes
      .filter((e) => visibleExpediente(ctx, e))
      .filter((e) => (estado === TODOS ? true : e.estado === estado))
      .filter((e) => (tipo === TODOS ? true : e.tipoExpedienteId === tipo))
      .filter((e) =>
        termino === ""
          ? true
          : [
              e.codigo,
              e.titulo,
              e.personaNombre ?? "",
              e.personaIdentidad ?? "",
              e.numeroAfiliado ?? "",
            ]
              .join(" ")
              .toLowerCase()
              .includes(termino),
      );
  }, [base.expedientes, ctx, estado, texto, tipo]);

  const columnas: Array<ColumnaTabla<Expediente>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (e) => e.codigo,
      celda: (e) => <span className="num text-xs font-medium">{e.codigo}</span>,
    },
    {
      clave: "titulo",
      titulo: "Expediente",
      orden: (e) => e.titulo,
      celda: (e) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{e.titulo}</p>
          <p className="truncate text-xs text-muted-foreground">
            {nombreTipoExpediente(base, e.tipoExpedienteId)}
          </p>
        </div>
      ),
    },
    {
      clave: "persona",
      titulo: "Titular",
      compacta: true,
      orden: (e) => e.personaNombre ?? "",
      celda: (e) => (
        <div className="min-w-0">
          <p className="truncate text-xs">{e.personaNombre ?? "—"}</p>
          <p className="num truncate text-[11px] text-muted-foreground">
            {e.personaIdentidad ? formatearIdentidad(e.personaIdentidad) : ""}
          </p>
        </div>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (e) => e.estado,
      celda: (e) => <StatusBadge estado={e.estado} catalogo={estadosExpediente} />,
    },
    {
      clave: "completitud",
      titulo: "Completitud",
      orden: (e) => e.completitud,
      celda: (e) => <BarraCompletitud valor={e.completitud} compacta />,
    },
    {
      clave: "clasificacion",
      titulo: "Clasificación",
      compacta: true,
      orden: (e) => e.clasificacion,
      celda: (e) => <BadgeClasificacion valor={e.clasificacion} />,
    },
    {
      clave: "unidad",
      titulo: "Área",
      compacta: true,
      celda: (e) => <span className="text-xs">{nombreUnidad(base, e.unidadId)}</span>,
    },
    {
      clave: "ubicacion",
      titulo: "Ubicación",
      compacta: true,
      celda: (e) => (
        <span className="num text-xs text-muted-foreground">
          {codigoUbicacion(base, e.ubicacionId)}
        </span>
      ),
    },
    {
      clave: "apertura",
      titulo: "Apertura",
      alineacion: "derecha",
      orden: (e) => e.fechaApertura,
      celda: (e) => (
        <span className="num text-xs text-muted-foreground">{formatearFecha(e.fechaApertura)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Expedientes"
        descripcion={`${formatearNumero(filas.length)} expedientes visibles para su rol.`}
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Expedientes" }]}
        acciones={puede(rol, "expedientes", "crear") ? <DialogoNuevoExpediente /> : undefined}
      />

      <div className="grid gap-3 md:grid-cols-3">
        <Input
          placeholder="Buscar por código, título, titular o identidad"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-label="Buscar expedientes"
        />
        <Select value={estado} onValueChange={setEstado}>
          <SelectTrigger aria-label="Filtrar por estado">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos los estados</SelectItem>
            {ESTADOS_EXPEDIENTE.map((e) => (
              <SelectItem key={e} value={e}>
                {estadosExpediente[e]?.etiqueta ?? e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tipo} onValueChange={setTipo}>
          <SelectTrigger aria-label="Filtrar por tipo de expediente">
            <SelectValue placeholder="Tipo de expediente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos los tipos</SelectItem>
            {base.tiposExpediente.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <TablaDatos
        filas={filas}
        columnas={columnas}
        claveFila={(e) => e.id}
        onFila={(e) => void navegar({ to: `/expedientes/${e.id}` as never })}
        ordenInicial={{ clave: "apertura", ascendente: false }}
        vacio={{
          titulo: "Sin expedientes",
          descripcion: "Ningún expediente coincide con los filtros aplicados.",
        }}
      />
    </div>
  );
}

function DialogoNuevoExpediente() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const navegar = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [tipoId, setTipoId] = useState(base.tiposExpediente[0]?.id ?? "");
  const [persona, setPersona] = useState("");
  const [identidad, setIdentidad] = useState("");
  const [descripcion, setDescripcion] = useState("");

  const tipo = base.tiposExpediente.find((t) => t.id === tipoId);

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo expediente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Abrir expediente</DialogTitle>
          <DialogDescription>
            El tipo determina el checklist de documentos y la clasificación inicial.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Tipo de expediente</Label>
            <Select value={tipoId} onValueChange={setTipoId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {base.tiposExpediente.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="persona-exp">Titular o asunto</Label>
            <Input
              id="persona-exp"
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              placeholder="María Ejemplo López"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="identidad-exp">Identidad (opcional)</Label>
            <Input
              id="identidad-exp"
              value={identidad}
              onChange={(e) => setIdentidad(e.target.value)}
              placeholder="0801-1985-01234"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desc-exp">Descripción</Label>
            <Textarea
              id="desc-exp"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!tipo || !persona.trim()}
            onClick={() => {
              if (!tipo) return;
              const creado = ejecutar(
                (c) =>
                  crearExpediente(c, {
                    codigo: "",
                    tipoExpedienteId: tipo.id,
                    titulo: `${tipo.nombre} — ${persona}`,
                    asunto: tipo.nombre,
                    personaNombre: persona,
                    personaIdentidad: identidad || undefined,
                    unidadId: tipo.unidadId,
                    estado: "abierto",
                    clasificacion: tipo.clasificacionPorDefecto,
                    descripcion,
                    etiquetas: [],
                    fechaApertura: new Date().toISOString(),
                  }),
                "Expediente abierto",
              );
              setAbierto(false);
              setPersona("");
              setIdentidad("");
              setDescripcion("");
              if (creado) void navegar({ to: `/expedientes/${creado.id}` as never });
            }}
          >
            Abrir expediente
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
