import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { Caja } from "@/types/dominio";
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
import { SEDES } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export function DialogoNuevaCaja() {
  const [abierto, setAbierto] = useState(false);
  const cajas = useDatosStore((s) => s.cajas);
  const agregarCaja = useDatosStore((s) => s.agregarCaja);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombre = useSesionStore((s) => s.nombre);
  const rol = useSesionStore((s) => s.rol);

  const [sede, setSede] = useState<string>(SEDES[0]);
  const [deposito, setDeposito] = useState("Depósito A");
  const [estante, setEstante] = useState("E-01");
  const [nivel, setNivel] = useState("N1");
  const [capacidad, setCapacidad] = useState("50");

  const guardar = () => {
    const id = `CAJ-2026-${String(cajas.length + 1).padStart(4, "0")}`;
    const caja: Caja = {
      id,
      sede,
      deposito,
      estante,
      nivel,
      capacidad: Number(capacidad) || 50,
      ocupacion: 0,
      estado: "disponible",
      codigoQR: `INPREMA|${id}`,
    };
    agregarCaja(caja);
    registrarAuditoria({
      usuario: nombre,
      rol,
      accion: "creacion",
      modulo: "Archivo",
      entidad: "Caja",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Caja creada en ${sede} · ${deposito} · ${estante}.`,
    });
    toast.success(`Caja ${id} registrada`, { description: `${sede} · ${deposito} · ${estante}` });
    setAbierto(false);
  };

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="institucional">
          <Plus className="size-4" aria-hidden="true" />
          Nueva caja
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar caja de archivo</DialogTitle>
          <DialogDescription>
            Defina la ubicación física y la capacidad de la nueva unidad de almacenamiento.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Sede</Label>
            <Select value={sede} onValueChange={setSede}>
              <SelectTrigger>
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
          <div className="space-y-2">
            <Label>Depósito</Label>
            <Select value={deposito} onValueChange={setDeposito}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Depósito A", "Depósito B", "Depósito C"].map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="estante">Estante</Label>
            <Input id="estante" value={estante} onChange={(e) => setEstante(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nivel">Nivel</Label>
            <Input id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="capacidad">Capacidad (expedientes)</Label>
            <Input
              id="capacidad"
              inputMode="numeric"
              value={capacidad}
              onChange={(e) => setCapacidad(e.target.value.replace(/\D/g, ""))}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
          <Button variant="institucional" onClick={guardar}>
            Registrar caja
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
