import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, UserCog, UserX, Users } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { KpiCard } from "@/components/comunes/KpiCard";
import { EmptyState } from "@/components/comunes/EmptyState";
import { TablaUsuarios } from "@/components/admin/TablaUsuarios";
import { DialogoNuevoUsuario } from "@/components/admin/DialogoNuevoUsuario";
import { MatrizPermisos } from "@/components/admin/MatrizPermisos";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLES, SEDES } from "@/data/catalogos";
import { useDatosStore } from "@/store/datosStore";

export const Route = createFileRoute("/_panel/admin/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuarios y roles · SIGED INPREMA" },
      { name: "description", content: "Administración de accesos, roles y permisos institucionales." },
      { property: "og:title", content: "Usuarios y roles · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Administración de accesos, roles y permisos institucionales.",
      },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const usuarios = useDatosStore((s) => s.usuarios);
  const [texto, setTexto] = useState("");
  const [rol, setRol] = useState("todos");
  const [sede, setSede] = useState("todas");

  const filtrados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return usuarios.filter(
      (u) =>
        (!q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q)) &&
        (rol === "todos" || u.rol === rol) &&
        (sede === "todas" || u.sede === sede),
    );
  }, [usuarios, texto, rol, sede]);

  const activos = usuarios.filter((u) => u.estado === "activo").length;
  const bloqueados = usuarios.filter((u) => u.estado === "bloqueado").length;
  const conMfa = usuarios.filter((u) => u.mfaActivo).length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Usuarios y roles"
        descripcion="Control de accesos, roles institucionales y matriz de permisos por módulo."
        migas={[{ etiqueta: "Administración" }, { etiqueta: "Usuarios y roles" }]}
        acciones={<DialogoNuevoUsuario />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard etiqueta="Usuarios registrados" valor={usuarios.length} icono={Users} />
        <KpiCard etiqueta="Cuentas activas" valor={activos} icono={UserCog} />
        <KpiCard etiqueta="Cuentas bloqueadas" valor={bloqueados} icono={UserX} />
        <KpiCard
          etiqueta="Con doble factor"
          valor={usuarios.length === 0 ? 0 : (conMfa / usuarios.length) * 100}
          decimales={1}
          sufijo="%"
          icono={ShieldCheck}
          destacada
        />
      </div>

      <Tabs defaultValue="usuarios" className="space-y-4">
        <TabsList>
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          <TabsTrigger value="permisos">Matriz de permisos</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Buscar por nombre o correo institucional"
              className="sm:max-w-sm"
              aria-label="Buscar usuario"
            />
            <Select value={rol} onValueChange={setRol}>
              <SelectTrigger className="sm:w-56">
                <SelectValue placeholder="Rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los roles</SelectItem>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sede} onValueChange={setSede}>
              <SelectTrigger className="sm:w-48">
                <SelectValue placeholder="Sede" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las sedes</SelectItem>
                {SEDES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filtrados.length === 0 ? (
            <EmptyState
              icono={Users}
              titulo="Sin usuarios que coincidan"
              descripcion="Ajuste la búsqueda o los filtros de rol y sede."
            />
          ) : (
            <TablaUsuarios usuarios={filtrados} />
          )}
        </TabsContent>

        <TabsContent value="permisos" className="space-y-3">
          <p className="text-sm text-muted-foreground">
            La matriz refleja los permisos de interfaz. La autorización definitiva siempre se valida
            en el servidor institucional.
          </p>
          <MatrizPermisos />
        </TabsContent>
      </Tabs>
    </div>
  );
}
