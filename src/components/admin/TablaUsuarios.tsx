import { toast } from "sonner";
import type { Usuario } from "@/types/dominio";
import { AvatarUser } from "@/components/comunes/AvatarUser";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLES } from "@/data/catalogos";
import { formatearFechaHora, formatearIdentidad } from "@/lib/formato";
import { useMontado } from "@/hooks/useMontado";
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";

export function TablaUsuarios({ usuarios }: { usuarios: Usuario[] }) {
  const montado = useMontado();
  const cambiarEstadoUsuario = useDatosStore((s) => s.cambiarEstadoUsuario);
  const cambiarRolUsuario = useDatosStore((s) => s.cambiarRolUsuario);
  const alternarMfa = useDatosStore((s) => s.alternarMfa);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const nombreSesion = useSesionStore((s) => s.nombre);
  const rolSesion = useSesionStore((s) => s.rol);

  const bitacora = (usuario: Usuario, detalle: string) =>
    registrarAuditoria({
      usuario: nombreSesion,
      rol: rolSesion,
      accion: "modificacion",
      modulo: "Administración",
      entidad: "Usuario",
      entidadId: usuario.id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle,
    });

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Usuario</TableHead>
            <TableHead>Rol institucional</TableHead>
            <TableHead>Sede</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-center">Doble factor</TableHead>
            <TableHead>Último acceso</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usuarios.map((usuario) => (
            <TableRow key={usuario.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <AvatarUser nombre={usuario.nombre} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{usuario.nombre}</p>
                    <p className="num truncate text-xs text-muted-foreground">
                      {usuario.correo} · {formatearIdentidad(usuario.identidad)}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Select
                  value={usuario.rol}
                  onValueChange={(valor) => {
                    cambiarRolUsuario(usuario.id, valor);
                    bitacora(usuario, `Rol actualizado de ${usuario.rol} a ${valor}.`);
                    toast.success("Rol actualizado", { description: `${usuario.nombre} · ${valor}` });
                  }}
                >
                  <SelectTrigger className="h-8 w-[13rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((rol) => (
                      <SelectItem key={rol} value={rol}>
                        {rol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{usuario.sede}</TableCell>
              <TableCell>
                <StatusBadge estado={usuario.estado} />
              </TableCell>
              <TableCell className="text-center">
                <Switch
                  checked={usuario.mfaActivo}
                  aria-label={`Doble factor de ${usuario.nombre}`}
                  onCheckedChange={() => {
                    alternarMfa(usuario.id);
                    bitacora(
                      usuario,
                      `Doble factor ${usuario.mfaActivo ? "desactivado" : "activado"}.`,
                    );
                  }}
                />
              </TableCell>
              <TableCell className="num text-xs text-muted-foreground">
                {montado ? formatearFechaHora(usuario.ultimoAcceso) : ""}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant={usuario.estado === "activo" ? "outline" : "suave"}
                  size="sm"
                  onClick={() => {
                    const nuevo = usuario.estado === "activo" ? "bloqueado" : "activo";
                    cambiarEstadoUsuario(usuario.id, nuevo);
                    bitacora(usuario, `Cuenta marcada como ${nuevo}.`);
                    toast.success(
                      nuevo === "activo" ? "Acceso habilitado" : "Acceso bloqueado",
                      { description: usuario.nombre },
                    );
                  }}
                >
                  {usuario.estado === "activo" ? "Bloquear" : "Habilitar"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
