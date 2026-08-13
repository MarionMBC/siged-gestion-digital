import { useState } from "react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import type { Usuario } from "@/types/dominio";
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
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLES, SEDES } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export function DialogoNuevoUsuario() {
  const [abierto, setAbierto] = useState(false);
  const usuarios = useDatosStore((s) => s.usuarios);
  const crearUsuario = useDatosStore((s) => s.crearUsuario);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombreSesion = useSesionStore((s) => s.nombre);
  const rolSesion = useSesionStore((s) => s.rol);

  const [nombre, setNombre] = useState("");
  const [identidad, setIdentidad] = useState("");
  const [correo, setCorreo] = useState("");
  const [rol, setRol] = useState<string>(ROLES[8]);
  const [sede, setSede] = useState<string>(SEDES[0]);
  const [mfa, setMfa] = useState(true);

  const valido = nombre.trim().length > 4 && correo.includes("@") && identidad.length >= 13;

  const limpiar = () => {
    setNombre("");
    setIdentidad("");
    setCorreo("");
    setRol(ROLES[8]);
    setSede(SEDES[0]);
    setMfa(true);
  };

  const guardar = () => {
    const id = `USR-${String(usuarios.length + 1).padStart(3, "0")}`;
    const usuario: Usuario = {
      id,
      nombre: nombre.trim(),
      identidad: identidad.trim(),
      correo: correo.trim().toLowerCase(),
      rol,
      sede,
      estado: "activo",
      ultimoAcceso: new Date().toISOString(),
      mfaActivo: mfa,
    };
    crearUsuario(usuario);
    registrarAuditoria({
      usuario: nombreSesion,
      rol: rolSesion,
      accion: "creacion",
      modulo: "Administración",
      entidad: "Usuario",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: `Alta de usuario ${usuario.nombre} con rol ${rol} en sede ${sede}.`,
    });
    toast.success("Usuario creado", {
      description: `${usuario.nombre} · ${rol}. Se envió la invitación a ${usuario.correo}.`,
    });
    limpiar();
    setAbierto(false);
  };

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="institucional">
          <UserPlus className="size-4" aria-hidden="true" />
          Nuevo usuario
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Alta de usuario institucional</DialogTitle>
          <DialogDescription>
            El acceso se habilita con el rol asignado y la verificación en dos pasos.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="usuario-nombre">Nombre completo</Label>
            <Input
              id="usuario-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Lic. María Fernanda Andino"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="usuario-identidad">Número de identidad</Label>
            <Input
              id="usuario-identidad"
              value={identidad}
              onChange={(e) => setIdentidad(e.target.value)}
              placeholder="0801-1990-01234"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="usuario-correo">Correo institucional</Label>
            <Input
              id="usuario-correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="mandino@inprema.gob.hn"
            />
          </div>
          <div className="space-y-2">
            <Label>Rol institucional</Label>
            <Select value={rol} onValueChange={setRol}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 sm:col-span-2">
            <div>
              <p className="text-sm font-medium text-foreground">Verificación en dos pasos</p>
              <p className="text-xs text-muted-foreground">
                Obligatoria para roles con permisos de edición.
              </p>
            </div>
            <Switch checked={mfa} onCheckedChange={setMfa} aria-label="Verificación en dos pasos" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
          <Button onClick={guardar} disabled={!valido}>
            Crear usuario
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
