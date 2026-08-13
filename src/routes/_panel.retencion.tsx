import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, ShieldAlert, Unlock } from "lucide-react";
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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatearFecha, formatearNumero } from "@/lib/formato";
import { nombreNodo, proyeccionRetencion, type ProyeccionRetencion } from "@/nucleo/consultas";
import { ETIQUETA_DISPOSICION, type ReglaRetencion } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { alternarBloqueoLegal } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/retencion")({
  component: Retencion,
  head: () => ({
    meta: [
      { title: "Retención documental · SIGED" },
      {
        name: "description",
        content: "Plazos por serie, transferencias, disposición y bloqueo legal.",
      },
    ],
  }),
});

function Retencion() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const puedeAdministrar = puede(rol, "retencion", "administrar");
  const [bloqueo, setBloqueo] = useState<ReglaRetencion | undefined>();
  const [motivo, setMotivo] = useState("");

  const proyeccion = useMemo(() => proyeccionRetencion(base), [base]);
  const proximos = proyeccion.filter((p) => p.diasRestantes <= 180);
  const vencidos = proyeccion.filter((p) => p.diasRestantes <= 0);

  const columnasReglas: Array<ColumnaTabla<ReglaRetencion>> = [
    {
      clave: "serie",
      titulo: "Serie documental",
      orden: (r) => nombreNodo(base, r.nodoClasificacionId),
      celda: (r) => <span className="text-sm">{nombreNodo(base, r.nodoClasificacionId)}</span>,
    },
    {
      clave: "gestion",
      titulo: "Archivo de gestión",
      alineacion: "derecha",
      orden: (r) => r.anosGestion,
      celda: (r) => <span className="num text-xs">{r.anosGestion} años</span>,
    },
    {
      clave: "central",
      titulo: "Archivo central",
      alineacion: "derecha",
      orden: (r) => r.anosCentral,
      celda: (r) => <span className="num text-xs">{r.anosCentral} años</span>,
    },
    {
      clave: "transferible",
      titulo: "Transferencia",
      compacta: true,
      celda: (r) => <span className="text-xs">{r.transferible ? "Programada" : "No aplica"}</span>,
    },
    {
      clave: "disposicion",
      titulo: "Disposición final",
      orden: (r) => r.disposicion,
      celda: (r) => <StatusBadge estado={r.disposicion} />,
    },
    {
      clave: "bloqueo",
      titulo: "Bloqueo legal",
      celda: (r) =>
        r.bloqueoLegal ? (
          <span className="inline-flex items-center gap-1 rounded bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
            <Lock className="size-3" aria-hidden="true" />
            Bloqueada
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      clave: "acciones",
      titulo: "",
      alineacion: "derecha",
      celda: (r) =>
        puedeAdministrar ? (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => {
              setBloqueo(r);
              setMotivo(r.motivoBloqueo ?? "");
            }}
          >
            {r.bloqueoLegal ? (
              <>
                <Unlock className="size-3.5" aria-hidden="true" />
                Liberar
              </>
            ) : (
              <>
                <Lock className="size-3.5" aria-hidden="true" />
                Bloquear
              </>
            )}
          </Button>
        ) : null,
    },
  ];

  const columnasProyeccion: Array<ColumnaTabla<ProyeccionRetencion>> = [
    {
      clave: "codigo",
      titulo: "Documento",
      orden: (p) => p.codigo,
      celda: (p) => (
        <Link
          to={`/documentos/${p.documentoId}` as never}
          className="text-sm text-primary hover:underline"
        >
          {p.codigo}
        </Link>
      ),
    },
    { clave: "titulo", titulo: "Título", orden: (p) => p.titulo, celda: (p) => p.titulo },
    { clave: "serie", titulo: "Serie", compacta: true, celda: (p) => p.serie },
    {
      clave: "fecha",
      titulo: "Fin del plazo de gestión",
      orden: (p) => p.fechaTransferencia,
      celda: (p) => <span className="num text-xs">{formatearFecha(p.fechaTransferencia)}</span>,
    },
    {
      clave: "dias",
      titulo: "Días restantes",
      alineacion: "derecha",
      orden: (p) => p.diasRestantes,
      celda: (p) => (
        <span
          className={
            p.diasRestantes <= 0
              ? "num text-xs font-semibold text-destructive"
              : "num text-xs text-muted-foreground"
          }
        >
          {formatearNumero(p.diasRestantes)}
        </span>
      ),
    },
    {
      clave: "disposicion",
      titulo: "Disposición",
      celda: (p) => <StatusBadge estado={p.disposicion} />,
    },
    {
      clave: "bloqueo",
      titulo: "Bloqueo",
      alineacion: "derecha",
      celda: (p) =>
        p.bloqueoLegal ? (
          <span className="text-[11px] font-medium text-destructive">Bloqueado</span>
        ) : (
          <span className="text-[11px] text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Retención documental"
        descripcion="El sistema avisa; nunca elimina por su cuenta."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Retención documental" }]}
      />

      <div className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <ShieldAlert className="size-4" aria-hidden="true" />
          Ningún documento se elimina automáticamente al vencer su plazo
        </p>
        <p className="pt-1 text-xs text-muted-foreground">
          El vencimiento solo genera una alerta. Toda disposición final requiere autorización
          expresa y queda registrada en la auditoría. Las series con bloqueo legal quedan excluidas
          de cualquier disposición mientras el bloqueo esté vigente.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Seccion titulo="Series con regla" descripcion="Del cuadro de clasificación.">
          <p className="num font-display text-3xl font-semibold">
            {formatearNumero(base.reglasRetencion.length)}
          </p>
        </Seccion>
        <Seccion titulo="Próximos 180 días" descripcion="Documentos que cumplen plazo.">
          <p className="num font-display text-3xl font-semibold text-warning">
            {formatearNumero(proximos.length)}
          </p>
        </Seccion>
        <Seccion titulo="Plazo cumplido" descripcion="A la espera de transferencia.">
          <p className="num font-display text-3xl font-semibold text-destructive">
            {formatearNumero(vencidos.length)}
          </p>
        </Seccion>
      </div>

      <Tabs defaultValue="reglas">
        <TabsList>
          <TabsTrigger value="reglas">Reglas por serie</TabsTrigger>
          <TabsTrigger value="proyeccion">Proyección ({proximos.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="reglas" className="pt-4">
          <TablaDatos
            filas={base.reglasRetencion}
            columnas={columnasReglas}
            claveFila={(r) => r.id}
            porPagina={15}
          />
        </TabsContent>

        <TabsContent value="proyeccion" className="pt-4">
          <TablaDatos
            filas={proximos}
            columnas={columnasProyeccion}
            claveFila={(p) => p.documentoId}
            porPagina={15}
            ordenInicial={{ clave: "dias", ascendente: true }}
            vacio={{
              titulo: "Nada próximo a vencer",
              descripcion: "Ningún documento cumple su plazo de gestión en los próximos 180 días.",
            }}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(bloqueo)} onOpenChange={(abierto) => !abierto && setBloqueo(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {bloqueo?.bloqueoLegal ? "Liberar bloqueo legal" : "Activar bloqueo legal"}
            </DialogTitle>
            <DialogDescription>
              {bloqueo?.bloqueoLegal
                ? "Al liberarlo, la serie vuelve al calendario normal de disposición."
                : "Mientras el bloqueo esté activo, ningún proceso podrá disponer de esta serie."}
            </DialogDescription>
          </DialogHeader>
          {!bloqueo?.bloqueoLegal && (
            <div className="space-y-1.5">
              <Label htmlFor="motivo-bloqueo">Motivo del bloqueo</Label>
              <Input
                id="motivo-bloqueo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Proceso administrativo en curso — expediente LE-2026-004"
              />
            </div>
          )}
          <DialogFooter>
            <Button
              disabled={!bloqueo?.bloqueoLegal && !motivo.trim()}
              onClick={() => {
                if (!bloqueo) return;
                ejecutar(
                  (c) => alternarBloqueoLegal(c, bloqueo.id, motivo),
                  bloqueo.bloqueoLegal ? "Bloqueo liberado" : "Bloqueo legal activado",
                );
                setBloqueo(undefined);
                setMotivo("");
              }}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Seccion titulo="Disposiciones configuradas" descripcion="Qué ocurre al final del ciclo.">
        <ul className="grid gap-2 sm:grid-cols-3">
          {Object.entries(ETIQUETA_DISPOSICION).map(([clave, etiqueta]) => (
            <li key={clave} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium">{etiqueta}</p>
              <p className="num text-xs text-muted-foreground">
                {formatearNumero(
                  base.reglasRetencion.filter((r) => r.disposicion === clave).length,
                )}{" "}
                series
              </p>
            </li>
          ))}
        </ul>
      </Seccion>
    </div>
  );
}
