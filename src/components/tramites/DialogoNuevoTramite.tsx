import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEDES, TIPOS_TRAMITE } from "@/data/catalogos";
import { ETAPAS_TRAMITE } from "@/data/tramites";
import { formatearIdentidad } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";
import type { Prioridad, Tramite } from "@/types/dominio";

const REQUISITOS = [
  "Tarjeta de identidad vigente",
  "Constancia de trabajo actualizada",
  "Historial salarial certificado",
  "Constancia de aportaciones",
  "Solicitud firmada",
];

const PASOS = ["Afiliado", "Tipo de trámite", "Requisitos", "Asignación", "Confirmación"];

export function DialogoNuevoTramite() {
  const [abierto, setAbierto] = useState(false);
  const [paso, setPaso] = useState(0);
  const afiliados = useDatosStore((s) => s.afiliados);
  const crearTramite = useDatosStore((s) => s.crearTramite);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const usuario = useSesionStore((s) => s.nombre);

  const [afiliadoId, setAfiliadoId] = useState("");
  const [tipo, setTipo] = useState<string>(TIPOS_TRAMITE[0]);
  const [prioridad, setPrioridad] = useState<Prioridad>("normal");
  const [sede, setSede] = useState<string>(SEDES[0]);
  const [entregados, setEntregados] = useState<string[]>([]);
  const [observacion, setObservacion] = useState("");

  const afiliado = afiliados.find((a) => a.id === afiliadoId);

  const reiniciar = () => {
    setPaso(0);
    setAfiliadoId("");
    setEntregados([]);
    setObservacion("");
  };

  const guardar = () => {
    if (!afiliado) return;
    const id = `TRM-2026-${String(90000 + Math.floor(Math.random() * 9000)).padStart(5, "0")}`;
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + 20 * 24 * 60 * 60 * 1000);
    const tramite: Tramite = {
      id,
      tipo,
      afiliadoId: afiliado.id,
      afiliadoNombre: `${afiliado.nombres} ${afiliado.apellidos}`,
      afiliadoIdentidad: formatearIdentidad(afiliado.identidad),
      estado: "recibido",
      prioridad,
      fechaRecepcion: ahora.toISOString(),
      fechaLimite: limite.toISOString(),
      diasTranscurridos: 0,
      slaPorcentaje: 2,
      etapaActual: ETAPAS_TRAMITE.recibido,
      responsable: usuario,
      sede,
      requisitos: REQUISITOS.map((nombre, indice) => ({
        nombre,
        obligatorio: indice < 4,
        entregado: entregados.includes(nombre),
        observacion: entregados.includes(nombre) ? undefined : "Pendiente de entrega en ventanilla",
      })),
      historial: [
        {
          fecha: ahora.toISOString(),
          etapa: ETAPAS_TRAMITE.recibido,
          accion: "Solicitud registrada en ventanilla",
          usuario,
          rol: "Oficial de Ventanilla",
          comentario: observacion || "Registro inicial del expediente de trámite.",
          resultado: "en_curso",
        },
      ],
    };
    crearTramite(tramite);
    registrarAuditoria({
      usuario,
      rol: "Oficial de Ventanilla",
      accion: "creacion",
      modulo: "Trámites",
      entidad: "Trámite",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Registro de nueva solicitud ${tipo}.`,
    });
    toast.success("Trámite registrado", { description: `Se generó el número ${id}.` });
    setAbierto(false);
    reiniciar();
  };

  const puedeAvanzar = paso !== 0 || Boolean(afiliadoId);

  return (
    <Dialog
      open={abierto}
      onOpenChange={(valor) => {
        setAbierto(valor);
        if (!valor) reiniciar();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="institucional">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo trámite
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Registro de trámite</DialogTitle>
          <DialogDescription>
            Paso {paso + 1} de {PASOS.length} · {PASOS[paso]}
          </DialogDescription>
        </DialogHeader>

        <ol className="flex gap-1">
          {PASOS.map((nombre, indice) => (
            <li
              key={nombre}
              className={`h-1 flex-1 rounded-full ${indice <= paso ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </ol>

        <div className="space-y-4 py-2">
          {paso === 0 && (
            <div className="space-y-2">
              <Label htmlFor="afiliado">Afiliado solicitante</Label>
              <Select value={afiliadoId} onValueChange={setAfiliadoId}>
                <SelectTrigger id="afiliado">
                  <SelectValue placeholder="Seleccione un afiliado" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {afiliados.slice(0, 40).map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.nombres} {a.apellidos} · {formatearIdentidad(a.identidad)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {afiliado && (
                <p className="text-xs text-muted-foreground">
                  {afiliado.institucion} · {afiliado.cargo} · {afiliado.departamento}
                </p>
              )}
            </div>
          )}

          {paso === 1 && (
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo de trámite</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {TIPOS_TRAMITE.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label htmlFor="observacion">Observación de recepción</Label>
              <Textarea
                id="observacion"
                value={observacion}
                onChange={(evento) => setObservacion(evento.target.value)}
                placeholder="Detalle cualquier particularidad de la solicitud"
              />
            </div>
          )}

          {paso === 2 && (
            <ul className="space-y-2">
              {REQUISITOS.map((requisito) => (
                <li key={requisito} className="flex items-center gap-2">
                  <Checkbox
                    id={requisito}
                    checked={entregados.includes(requisito)}
                    onCheckedChange={(valor) =>
                      setEntregados((actual) =>
                        valor ? [...actual, requisito] : actual.filter((r) => r !== requisito),
                      )
                    }
                  />
                  <Label htmlFor={requisito} className="text-sm font-normal">
                    {requisito}
                  </Label>
                </li>
              ))}
            </ul>
          )}

          {paso === 3 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prioridad">Prioridad</Label>
                <Select
                  value={prioridad}
                  onValueChange={(valor) => setPrioridad(valor as Prioridad)}
                >
                  <SelectTrigger id="prioridad">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baja">Baja</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sede">Sede de atención</Label>
                <Select value={sede} onValueChange={setSede}>
                  <SelectTrigger id="sede">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEDES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="responsable">Responsable asignado</Label>
                <Input id="responsable" value={usuario} readOnly />
              </div>
            </div>
          )}

          {paso === 4 && afiliado && (
            <dl className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
              <Fila etiqueta="Afiliado" valor={`${afiliado.nombres} ${afiliado.apellidos}`} />
              <Fila etiqueta="Tipo" valor={tipo} />
              <Fila etiqueta="Prioridad" valor={prioridad} />
              <Fila etiqueta="Sede" valor={sede} />
              <Fila
                etiqueta="Requisitos entregados"
                valor={`${entregados.length} de ${REQUISITOS.length}`}
              />
            </dl>
          )}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            variant="ghost"
            onClick={() => setPaso((p) => Math.max(p - 1, 0))}
            disabled={paso === 0}
          >
            Atrás
          </Button>
          {paso < PASOS.length - 1 ? (
            <Button onClick={() => setPaso((p) => p + 1)} disabled={!puedeAvanzar}>
              Continuar
            </Button>
          ) : (
            <Button variant="institucional" onClick={guardar}>
              Registrar trámite
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd className="text-right font-medium text-foreground">{valor}</dd>
    </div>
  );
}
