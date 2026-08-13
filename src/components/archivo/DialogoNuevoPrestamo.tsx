import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { Prestamo } from "@/types/dominio";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export function DialogoNuevoPrestamo() {
  const [abierto, setAbierto] = useState(false);
  const expedientes = useDatosStore((s) => s.expedientes);
  const prestamos = useDatosStore((s) => s.prestamos);
  const registrarPrestamo = useDatosStore((s) => s.registrarPrestamo);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombre = useSesionStore((s) => s.nombre);
  const rol = useSesionStore((s) => s.rol);

  const disponibles = useMemo(() => expedientes.slice(0, 60), [expedientes]);
  const [expedienteId, setExpedienteId] = useState("");
  const [solicitante, setSolicitante] = useState(nombre);
  const [motivo, setMotivo] = useState("");
  const [dias, setDias] = useState("10");

  const guardar = () => {
    const expediente = expedientes.find((e) => e.id === expedienteId);
    if (!expediente) return;
    const id = `PRE-2026-${String(300 + prestamos.length).padStart(4, "0")}`;
    const compromiso = new Date();
    compromiso.setDate(compromiso.getDate() + (Number(dias) || 10));
    const prestamo: Prestamo = {
      id,
      expedienteId: expediente.id,
      afiliadoNombre: expediente.afiliadoNombre,
      solicitante,
      motivo,
      fechaSalida: new Date().toISOString(),
      fechaCompromiso: compromiso.toISOString(),
      estado: "vigente",
    };
    registrarPrestamo(prestamo);
    registrarAuditoria({
      usuario: nombre,
      rol,
      accion: "creacion",
      modulo: "Archivo",
      entidad: "Préstamo",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Salida del expediente ${expediente.id} a ${solicitante}.`,
    });
    toast.success(`Préstamo ${id} registrado`, {
      description: `Expediente ${expediente.id} entregado a ${solicitante}.`,
    });
    setAbierto(false);
    setMotivo("");
    setExpedienteId("");
  };

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="institucional">
          <Plus className="size-4" aria-hidden="true" />
          Registrar préstamo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar salida de expediente</DialogTitle>
          <DialogDescription>
            Toda salida física queda registrada en la bitácora institucional.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Expediente</Label>
            <Select value={expedienteId} onValueChange={setExpedienteId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione un expediente" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {disponibles.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.id} · {e.afiliadoNombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="solicitante">Solicitante</Label>
            <Input
              id="solicitante"
              value={solicitante}
              onChange={(e) => setSolicitante(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dias">Días de compromiso de devolución</Label>
            <Input
              id="dias"
              inputMode="numeric"
              value={dias}
              onChange={(e) => setDias(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="motivo">Motivo</Label>
            <Textarea
              id="motivo"
              rows={3}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Detalle la justificación del préstamo"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
          <Button
            variant="institucional"
            onClick={guardar}
            disabled={!expedienteId || motivo.trim().length < 5}
          >
            Registrar préstamo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
