import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Truck } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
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
import { estadosMovimiento } from "@/lib/estados";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { codigoUbicacion, nombrePerfil, nombreUnidad } from "@/nucleo/consultas";
import { type MovimientoFisico, type TipoObjetoPrestamo } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { cambiarEstadoMovimiento, crearMovimiento } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/prestamos")({
  component: Prestamos,
  head: () => ({
    meta: [
      { title: "Préstamos y movimientos · SIGED" },
      { name: "description", content: "Salidas del archivo, responsables y devoluciones." },
    ],
  }),
});

function Prestamos() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const puedeOperar = puede(rol, "prestamos", "editar");

  const activos = base.movimientos.filter((m) =>
    ["solicitado", "autorizado", "entregado"].includes(m.estado),
  );
  const vencidos = base.movimientos.filter((m) => m.estado === "vencido");
  const fuera = base.movimientos.filter((m) => m.estado === "entregado");

  const columnas: Array<ColumnaTabla<MovimientoFisico>> = [
    {
      clave: "objeto",
      titulo: "Objeto prestado",
      orden: (m) => m.objetoDescripcion,
      celda: (m) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{m.objetoDescripcion}</p>
          <p className="text-xs text-muted-foreground">
            {m.tipoObjeto} · origen {codigoUbicacion(base, m.ubicacionOrigenId)}
          </p>
        </div>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (m) => m.estado,
      celda: (m) => <StatusBadge estado={m.estado} catalogo={estadosMovimiento} />,
    },
    {
      clave: "solicitante",
      titulo: "Solicitado por",
      compacta: true,
      celda: (m) => <span className="text-xs">{nombrePerfil(base, m.solicitanteId)}</span>,
    },
    {
      clave: "entrega",
      titulo: "Entregado por",
      compacta: true,
      celda: (m) => (
        <span className="text-xs">
          {m.entregadoPorId ? nombrePerfil(base, m.entregadoPorId) : "—"}
        </span>
      ),
    },
    {
      clave: "unidad",
      titulo: "Área",
      compacta: true,
      celda: (m) => <span className="text-xs">{nombreUnidad(base, m.unidadId)}</span>,
    },
    {
      clave: "salida",
      titulo: "Salida",
      compacta: true,
      orden: (m) => m.fechaSalida ?? "",
      celda: (m) => (
        <span className="num text-xs text-muted-foreground">
          {m.fechaSalida ? formatearFecha(m.fechaSalida) : "—"}
        </span>
      ),
    },
    {
      clave: "compromiso",
      titulo: "Devolución esperada",
      orden: (m) => m.fechaCompromiso,
      celda: (m) => (
        <span className="num text-xs text-muted-foreground">
          {formatearFecha(m.fechaCompromiso)}
        </span>
      ),
    },
    {
      clave: "devolucion",
      titulo: "Devuelto",
      compacta: true,
      celda: (m) => (
        <span className="num text-xs text-muted-foreground">
          {m.fechaDevolucion ? formatearFecha(m.fechaDevolucion) : "—"}
        </span>
      ),
    },
    {
      clave: "acciones",
      titulo: "",
      alineacion: "derecha",
      celda: (m) =>
        puedeOperar ? (
          <div className="flex justify-end gap-1">
            {m.estado === "solicitado" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  ejecutar(
                    (c) => cambiarEstadoMovimiento(c, m.id, "autorizado"),
                    "Préstamo autorizado",
                  )
                }
              >
                Autorizar
              </Button>
            )}
            {m.estado === "autorizado" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  ejecutar(
                    (c) => cambiarEstadoMovimiento(c, m.id, "entregado"),
                    "Entrega registrada",
                  )
                }
              >
                Entregar
              </Button>
            )}
            {(m.estado === "entregado" || m.estado === "vencido") && (
              <Button
                size="sm"
                onClick={() =>
                  ejecutar(
                    (c) => cambiarEstadoMovimiento(c, m.id, "devuelto"),
                    "Devolución registrada",
                  )
                }
              >
                Devolver
              </Button>
            )}
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Préstamos y movimientos"
        descripcion="Mientras un original está fuera del archivo, el sistema dice quién lo tiene."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Préstamos y movimientos" }]}
        acciones={puede(rol, "prestamos", "crear") ? <DialogoPrestamo /> : undefined}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Seccion titulo="Activos" descripcion="Solicitados, autorizados o entregados.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(activos.length)}
          </p>
        </Seccion>
        <Seccion titulo="Fuera de archivo" descripcion="Entregados y sin devolver.">
          <p className="num font-display text-3xl font-semibold text-warning">
            {formatearNumero(fuera.length)}
          </p>
        </Seccion>
        <Seccion titulo="Vencidos" descripcion="Pasada la fecha de devolución.">
          <p className="num font-display text-3xl font-semibold text-destructive">
            {formatearNumero(vencidos.length)}
          </p>
        </Seccion>
      </div>

      {fuera.length > 0 && (
        <Seccion
          titulo="Actualmente fuera del archivo"
          descripcion="Quién tiene cada original en este momento."
        >
          <ul className="divide-y divide-border">
            {fuera.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <Truck className="size-4 shrink-0 text-warning" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm">{m.objetoDescripcion}</span>
                <span className="text-xs">{nombrePerfil(base, m.solicitanteId)}</span>
                <span className="num text-[11px] text-muted-foreground">
                  compromiso {formatearFecha(m.fechaCompromiso)}
                </span>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <TablaDatos
        filas={base.movimientos}
        columnas={columnas}
        claveFila={(m) => m.id}
        ordenInicial={{ clave: "compromiso", ascendente: true }}
        vacio={{ titulo: "Sin movimientos", descripcion: "No hay préstamos registrados." }}
      />
    </div>
  );
}

function DialogoPrestamo() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [tipoObjeto, setTipoObjeto] = useState<TipoObjetoPrestamo>("expediente");
  const [objetoId, setObjetoId] = useState("");
  const [solicitante, setSolicitante] = useState(base.perfiles[0]?.id ?? "");
  const [motivo, setMotivo] = useState("");
  const [compromiso, setCompromiso] = useState("");

  const opciones =
    tipoObjeto === "expediente"
      ? base.expedientes.slice(0, 60).map((e) => ({
          id: e.id,
          etiqueta: `${e.codigo} — ${e.titulo}`,
          ubicacion: e.ubicacionId,
          unidad: e.unidadId,
        }))
      : tipoObjeto === "documento"
        ? base.documentos.slice(0, 60).map((d) => ({
            id: d.id,
            etiqueta: `${d.codigo} — ${d.titulo}`,
            ubicacion: d.ubicacionId,
            unidad: d.unidadId,
          }))
        : base.ubicaciones
            .filter((u) => u.nivel === (tipoObjeto === "caja" ? "caja" : "carpeta"))
            .slice(0, 60)
            .map((u) => ({
              id: u.id,
              etiqueta: u.codigoCompleto,
              ubicacion: u.id,
              unidad: undefined as string | undefined,
            }));

  const seleccionado = opciones.find((o) => o.id === objetoId);

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo préstamo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Solicitud de préstamo</DialogTitle>
          <DialogDescription>
            Queda como «solicitado» hasta que se autorice y se entregue.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Tipo de objeto</Label>
            <Select
              value={tipoObjeto}
              onValueChange={(v) => {
                setTipoObjeto(v as TipoObjetoPrestamo);
                setObjetoId("");
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expediente">Expediente</SelectItem>
                <SelectItem value="documento">Documento</SelectItem>
                <SelectItem value="caja">Caja</SelectItem>
                <SelectItem value="carpeta">Carpeta</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Objeto</Label>
            <Select value={objetoId} onValueChange={setObjetoId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {opciones.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.etiqueta}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Solicitante</Label>
            <Select value={solicitante} onValueChange={setSolicitante}>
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
            <Label htmlFor="compromiso">Devolución esperada</Label>
            <Input
              id="compromiso"
              type="date"
              value={compromiso}
              onChange={(e) => setCompromiso(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="motivo-prestamo">Motivo</Label>
            <Textarea
              id="motivo-prestamo"
              rows={2}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!seleccionado || !motivo.trim() || !compromiso}
            onClick={() => {
              if (!seleccionado) return;
              ejecutar(
                (c) =>
                  crearMovimiento(c, {
                    tipoObjeto,
                    objetoId: seleccionado.id,
                    objetoDescripcion: seleccionado.etiqueta,
                    ubicacionOrigenId: seleccionado.ubicacion,
                    solicitanteId: solicitante,
                    unidadId: seleccionado.unidad,
                    motivo,
                    fechaCompromiso: new Date(compromiso).toISOString(),
                    observaciones: "",
                  }),
                "Solicitud de préstamo registrada",
              );
              setAbierto(false);
              setMotivo("");
              setObjetoId("");
            }}
          >
            Registrar solicitud
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
