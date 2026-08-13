import { useState } from "react";
import { Printer, Stamp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { QrCode } from "@/components/comunes/QrCode";
import { TIPOS_TRAMITE, SEDES } from "@/data/catalogos";
import { formatearFechaHora, formatearIdentidad } from "@/lib/formato";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

interface Acuse {
  codigo: string;
  afiliado: string;
  identidad: string;
  tipo: string;
  sede: string;
  fecha: string;
  detalle: string;
}

export function PanelRecepcion() {
  const afiliados = useDatosStore((s) => s.afiliados);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const usuario = useSesionStore((s) => s.nombre);

  const [afiliadoId, setAfiliadoId] = useState("");
  const [tipo, setTipo] = useState<string>(TIPOS_TRAMITE[0]);
  const [sede, setSede] = useState<string>(SEDES[0]);
  const [detalle, setDetalle] = useState("");
  const [acuse, setAcuse] = useState<Acuse | null>(null);

  const emitir = () => {
    const afiliado = afiliados.find((a) => a.id === afiliadoId);
    if (!afiliado) {
      toast.error("Seleccione un afiliado");
      return;
    }
    const codigo = `ACU-${Date.now().toString().slice(-8)}`;
    const nuevo: Acuse = {
      codigo,
      afiliado: `${afiliado.nombres} ${afiliado.apellidos}`,
      identidad: formatearIdentidad(afiliado.identidad),
      tipo,
      sede,
      fecha: new Date().toISOString(),
      detalle: detalle || "Recepción de documentación en ventanilla institucional.",
    };
    setAcuse(nuevo);
    registrarAuditoria({
      usuario,
      rol: "Oficial de Ventanilla",
      accion: "creacion",
      modulo: "Ventanilla",
      entidad: "Acuse de recibo",
      entidadId: codigo,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Acuse emitido para ${nuevo.afiliado}.`,
    });
    toast.success("Acuse emitido", { description: codigo });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="space-y-2">
          <Label htmlFor="recepcion-afiliado">Afiliado</Label>
          <Select value={afiliadoId} onValueChange={setAfiliadoId}>
            <SelectTrigger id="recepcion-afiliado">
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
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="recepcion-tipo">Trámite</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger id="recepcion-tipo">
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="recepcion-sede">Sede</Label>
            <Select value={sede} onValueChange={setSede}>
              <SelectTrigger id="recepcion-sede">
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
        </div>
        <div className="space-y-2">
          <Label htmlFor="recepcion-detalle">Documentación recibida</Label>
          <Textarea
            id="recepcion-detalle"
            value={detalle}
            onChange={(evento) => setDetalle(evento.target.value)}
            placeholder="Detalle los folios y documentos entregados por el afiliado"
          />
        </div>
        <Button variant="institucional" onClick={emitir}>
          <Stamp className="size-4" aria-hidden="true" />
          Emitir acuse de recibo
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        {acuse ? (
          <div className="space-y-4">
            <header className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <p className="font-display text-base font-semibold text-foreground">
                  Acuse de recibo
                </p>
                <p className="num text-xs text-muted-foreground">{acuse.codigo}</p>
              </div>
              <QrCode valor={acuse.codigo} tamano={84} />
            </header>
            <dl className="space-y-2 text-sm">
              <Fila etiqueta="Afiliado" valor={acuse.afiliado} />
              <Fila etiqueta="Identidad" valor={acuse.identidad} />
              <Fila etiqueta="Trámite" valor={acuse.tipo} />
              <Fila etiqueta="Sede" valor={acuse.sede} />
              <Fila etiqueta="Recibido por" valor={usuario} />
              <Fila etiqueta="Fecha y hora" valor={formatearFechaHora(acuse.fecha)} />
            </dl>
            <p className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
              {acuse.detalle}
            </p>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden="true" />
              Imprimir acuse
            </Button>
          </div>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center gap-2 text-center">
            <Stamp className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              El acuse con código de verificación aparecerá aquí.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd className="num text-right font-medium text-foreground">{valor}</dd>
    </div>
  );
}
