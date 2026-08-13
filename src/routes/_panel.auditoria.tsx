import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Seccion } from "@/components/comunes/Piezas";
import { TablaDatos, type ColumnaTabla } from "@/components/comunes/TablaDatos";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { formatearFechaHora, formatearNumero } from "@/lib/formato";
import { ACCIONES_AUDITORIA, ETIQUETA_ACCION, type EventoAuditoria } from "@/nucleo/modelo";
import { ROLES } from "@/nucleo/permisos";
import { useBase } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/auditoria")({
  component: Auditoria,
  head: () => ({
    meta: [
      { title: "Auditoría · SIGED" },
      {
        name: "description",
        content: "Bitácora de todo lo ocurrido, incluidos los accesos denegados.",
      },
    ],
  }),
});

const TODOS = "__todos__";

function Auditoria() {
  const base = useBase((b) => b);
  const [texto, setTexto] = useState("");
  const [accion, setAccion] = useState(TODOS);
  const [usuario, setUsuario] = useState(TODOS);
  const [resultado, setResultado] = useState(TODOS);
  const [detalle, setDetalle] = useState<EventoAuditoria | undefined>();

  const filas = useMemo(() => {
    const termino = texto.trim().toLowerCase();
    return base.auditoria
      .filter((e) => (accion === TODOS ? true : e.accion === accion))
      .filter((e) => (usuario === TODOS ? true : e.perfilId === usuario))
      .filter((e) => (resultado === TODOS ? true : e.resultado === resultado))
      .filter((e) =>
        termino === ""
          ? true
          : [e.contexto, e.entidad, e.entidadId, e.usuarioNombre, e.modulo]
              .join(" ")
              .toLowerCase()
              .includes(termino),
      );
  }, [accion, base.auditoria, resultado, texto, usuario]);

  const denegados = base.auditoria.filter((e) => e.resultado === "denegado").length;
  const sensibles = base.auditoria.filter((e) => e.accion === "ver_sensible").length;

  const columnas: Array<ColumnaTabla<EventoAuditoria>> = [
    {
      clave: "fecha",
      titulo: "Fecha",
      orden: (e) => e.fecha,
      celda: (e) => (
        <span className="num text-xs text-muted-foreground">{formatearFechaHora(e.fecha)}</span>
      ),
    },
    {
      clave: "usuario",
      titulo: "Usuario",
      orden: (e) => e.usuarioNombre,
      celda: (e) => (
        <div className="min-w-0">
          <p className="truncate text-xs font-medium">{e.usuarioNombre}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {ROLES[e.rol]?.nombre ?? e.rol}
          </p>
        </div>
      ),
    },
    {
      clave: "accion",
      titulo: "Acción",
      orden: (e) => e.accion,
      celda: (e) => <span className="text-xs">{ETIQUETA_ACCION[e.accion]}</span>,
    },
    {
      clave: "entidad",
      titulo: "Entidad",
      compacta: true,
      celda: (e) => (
        <span className="text-xs">
          {e.entidad}
          <span className="num block text-[10px] text-muted-foreground">{e.entidadId}</span>
        </span>
      ),
    },
    {
      clave: "modulo",
      titulo: "Módulo",
      compacta: true,
      celda: (e) => <span className="text-xs">{e.modulo}</span>,
    },
    {
      clave: "contexto",
      titulo: "Contexto",
      celda: (e) => <span className="text-xs text-muted-foreground">{e.contexto}</span>,
    },
    {
      clave: "resultado",
      titulo: "Resultado",
      orden: (e) => e.resultado,
      celda: (e) => <StatusBadge estado={e.resultado} />,
    },
    {
      clave: "ip",
      titulo: "Origen",
      compacta: true,
      alineacion: "derecha",
      celda: (e) => (
        <span className="num text-[11px] text-muted-foreground">
          {e.ip}
          <span className="block">{e.dispositivo}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Auditoría"
        descripcion="Quién hizo qué, sobre qué registro y desde dónde. Incluye los intentos rechazados."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Auditoría" }]}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Seccion titulo="Eventos registrados" descripcion="Total acumulado.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(base.auditoria.length)}
          </p>
        </Seccion>
        <Seccion titulo="Accesos denegados" descripcion="Intentos bloqueados por permisos.">
          <p className="num font-display text-3xl font-semibold text-destructive">
            {formatearNumero(denegados)}
          </p>
        </Seccion>
        <Seccion titulo="Consultas sensibles" descripcion="Aperturas de confidencial o reservado.">
          <p className="num font-display text-3xl font-semibold text-warning">
            {formatearNumero(sensibles)}
          </p>
        </Seccion>
      </div>

      <Seccion titulo="Filtros">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="texto-aud">Texto</Label>
            <Input
              id="texto-aud"
              placeholder="Contexto, entidad o usuario"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Acción</Label>
            <Select value={accion} onValueChange={setAccion}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todas</SelectItem>
                {ACCIONES_AUDITORIA.map((a) => (
                  <SelectItem key={a} value={a}>
                    {ETIQUETA_ACCION[a]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Usuario</Label>
            <Select value={usuario} onValueChange={setUsuario}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todos</SelectItem>
                {base.perfiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Resultado</Label>
            <Select value={resultado} onValueChange={setResultado}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todos</SelectItem>
                <SelectItem value="exitoso">Exitoso</SelectItem>
                <SelectItem value="denegado">Denegado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Seccion>

      <TablaDatos
        filas={filas}
        columnas={columnas}
        claveFila={(e) => e.id}
        onFila={setDetalle}
        porPagina={20}
        ordenInicial={{ clave: "fecha", ascendente: false }}
        vacio={{ titulo: "Sin eventos", descripcion: "Ningún evento coincide con los filtros." }}
      />

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        La bitácora es de solo lectura: ningún rol, incluido el superadministrador, puede editarla o
        borrarla desde la aplicación.
      </p>

      <Dialog open={Boolean(detalle)} onOpenChange={(abierto) => !abierto && setDetalle(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detalle && ETIQUETA_ACCION[detalle.accion]}</DialogTitle>
            <DialogDescription>{detalle?.contexto}</DialogDescription>
          </DialogHeader>
          {detalle && (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Usuario</dt>
                <dd>{detalle.usuarioNombre}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Rol</dt>
                <dd>{ROLES[detalle.rol]?.nombre ?? detalle.rol}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Entidad</dt>
                <dd className="num">
                  {detalle.entidad} · {detalle.entidadId}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Fecha</dt>
                <dd className="num">{formatearFechaHora(detalle.fecha)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Origen</dt>
                <dd className="num">{detalle.ip}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted-foreground">Dispositivo</dt>
                <dd className="truncate">{detalle.dispositivo}</dd>
              </div>
              {detalle.antes && (
                <div className="col-span-2">
                  <dt className="text-[11px] uppercase text-muted-foreground">
                    Valores anteriores
                  </dt>
                  <dd>
                    <pre className="mt-1 overflow-auto rounded bg-muted p-2 font-mono text-[11px]">
                      {JSON.stringify(detalle.antes, null, 2)}
                    </pre>
                  </dd>
                </div>
              )}
              {detalle.despues && (
                <div className="col-span-2">
                  <dt className="text-[11px] uppercase text-muted-foreground">Valores nuevos</dt>
                  <dd>
                    <pre className="mt-1 overflow-auto rounded bg-muted p-2 font-mono text-[11px]">
                      {JSON.stringify(detalle.despues, null, 2)}
                    </pre>
                  </dd>
                </div>
              )}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
