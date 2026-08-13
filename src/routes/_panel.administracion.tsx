import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { BadgeClasificacion, Seccion } from "@/components/comunes/Piezas";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatearFechaHora } from "@/lib/formato";
import { nombreUnidad } from "@/nucleo/consultas";
import {
  CLAVES_ROL,
  ETIQUETA_TIPO_CAMPO,
  TIPOS_CAMPO,
  type ClaveRol,
  type DefinicionCampo,
  type Perfil,
  type TipoCampo,
  type TipoExpediente,
} from "@/nucleo/modelo";
import {
  ETIQUETA_MODULO,
  ETIQUETA_NIVEL_PERMISO,
  MATRIZ_VISIBLE,
  MODULOS,
  puede,
  ROLES,
} from "@/nucleo/permisos";
import {
  actualizarPerfil,
  actualizarRegistro,
  cambiarRol,
  crearRegistro,
} from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/administracion")({
  component: Administracion,
  head: () => ({
    meta: [
      { title: "Administración · SIGED" },
      {
        name: "description",
        content: "Usuarios, roles, tipos de expediente, checklists y metadatos configurables.",
      },
    ],
  }),
});

function Administracion() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const rol = useSesionStore((s) => s.rol);
  const puedeAdministrar = puede(rol, "administracion", "administrar");

  const rolDe = (perfilId: string): ClaveRol =>
    base.asignaciones.find((a) => a.perfilId === perfilId)?.rol ?? "consulta";

  const columnasUsuarios: Array<ColumnaTabla<Perfil>> = [
    {
      clave: "nombre",
      titulo: "Usuario",
      orden: (p) => p.nombre,
      celda: (p) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{p.nombre}</p>
          <p className="truncate text-xs text-muted-foreground">{p.correo}</p>
        </div>
      ),
    },
    {
      clave: "rol",
      titulo: "Rol",
      orden: (p) => rolDe(p.id),
      celda: (p) => (
        <Select
          value={rolDe(p.id)}
          disabled={!puedeAdministrar}
          onValueChange={(valor) =>
            ejecutar((c) => cambiarRol(c, p.id, valor as ClaveRol), "Rol actualizado")
          }
        >
          <SelectTrigger className="h-8 w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CLAVES_ROL.map((clave) => (
              <SelectItem key={clave} value={clave}>
                {ROLES[clave].nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      clave: "unidad",
      titulo: "Unidad",
      compacta: true,
      celda: (p) => <span className="text-xs">{nombreUnidad(base, p.unidadId)}</span>,
    },
    {
      clave: "sede",
      titulo: "Sede",
      compacta: true,
      celda: (p) => <span className="text-xs">{p.sede}</span>,
    },
    {
      clave: "estado",
      titulo: "Estado",
      orden: (p) => p.estado,
      celda: (p) => <StatusBadge estado={p.estado} />,
    },
    {
      clave: "mfa",
      titulo: "MFA",
      alineacion: "derecha",
      celda: (p) => (
        <Switch
          checked={p.mfaActivo}
          disabled={!puedeAdministrar}
          aria-label={`MFA de ${p.nombre}`}
          onCheckedChange={(v) =>
            ejecutar(
              (c) => actualizarPerfil(c, p.id, { mfaActivo: v }),
              v ? "MFA activado" : "MFA desactivado",
            )
          }
        />
      ),
    },
    {
      clave: "acceso",
      titulo: "Último acceso",
      alineacion: "derecha",
      compacta: true,
      orden: (p) => p.ultimoAcceso,
      celda: (p) => (
        <span className="num text-[11px] text-muted-foreground">
          {formatearFechaHora(p.ultimoAcceso)}
        </span>
      ),
    },
  ];

  const columnasTipos: Array<ColumnaTabla<TipoExpediente>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (t) => t.codigo,
      celda: (t) => <span className="num text-xs">{t.codigo}</span>,
    },
    {
      clave: "nombre",
      titulo: "Tipo de expediente",
      orden: (t) => t.nombre,
      celda: (t) => t.nombre,
    },
    {
      clave: "unidad",
      titulo: "Área",
      compacta: true,
      celda: (t) => <span className="text-xs">{nombreUnidad(base, t.unidadId)}</span>,
    },
    {
      clave: "clasificacion",
      titulo: "Clasificación",
      celda: (t) => <BadgeClasificacion valor={t.clasificacionPorDefecto} />,
    },
    {
      clave: "requisitos",
      titulo: "Checklist",
      alineacion: "derecha",
      celda: (t) => {
        const requisitos = base.requisitos.filter((r) => r.tipoExpedienteId === t.id);
        const obligatorios = requisitos.filter((r) => r.exigencia === "obligatorio").length;
        return (
          <span className="num text-xs">
            {requisitos.length} ({obligatorios} obligatorios)
          </span>
        );
      },
    },
    {
      clave: "flujo",
      titulo: "Flujo",
      compacta: true,
      celda: (t) => <span className="text-xs text-muted-foreground">{t.flujo.join(" › ")}</span>,
    },
  ];

  const columnasCampos: Array<ColumnaTabla<DefinicionCampo>> = [
    { clave: "etiqueta", titulo: "Campo", orden: (d) => d.etiqueta, celda: (d) => d.etiqueta },
    {
      clave: "clave",
      titulo: "Clave",
      compacta: true,
      celda: (d) => <code className="font-mono text-[11px]">{d.clave}</code>,
    },
    {
      clave: "tipo",
      titulo: "Tipo",
      orden: (d) => d.tipo,
      celda: (d) => <span className="text-xs">{ETIQUETA_TIPO_CAMPO[d.tipo]}</span>,
    },
    {
      clave: "aplica",
      titulo: "Aplica a",
      compacta: true,
      celda: (d) => (
        <span className="text-xs text-muted-foreground">
          {d.tipoDocumentalId
            ? (base.tiposDocumentales.find((t) => t.id === d.tipoDocumentalId)?.nombre ?? "—")
            : "Todos los tipos"}
        </span>
      ),
    },
    {
      clave: "propiedades",
      titulo: "Propiedades",
      celda: (d) => (
        <div className="flex flex-wrap gap-1">
          {d.requerido && <Marca texto="Requerido" tono="destructive" />}
          {d.buscable && <Marca texto="Buscable" tono="info" />}
          {d.visible && <Marca texto="Visible" tono="muted" />}
          {d.extraibleIA && <Marca texto="Extraíble por IA" tono="warning" />}
        </div>
      ),
    },
    {
      clave: "activo",
      titulo: "Activo",
      alineacion: "derecha",
      celda: (d) => (
        <Switch
          checked={d.activo}
          disabled={!puedeAdministrar}
          aria-label={`Activar ${d.etiqueta}`}
          onCheckedChange={(v) =>
            ejecutar(
              (c) => actualizarRegistro(c, "definicionesCampo", d.id, { activo: v }),
              v ? "Campo activado" : "Campo desactivado",
            )
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Administración"
        descripcion="Todo lo configurable del sistema vive aquí, no en el código."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Administración" }]}
      />

      <Tabs defaultValue="usuarios">
        <TabsList className="flex-wrap">
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          <TabsTrigger value="permisos">Roles y permisos</TabsTrigger>
          <TabsTrigger value="tipos">Tipos de expediente</TabsTrigger>
          <TabsTrigger value="metadatos">Metadatos</TabsTrigger>
          <TabsTrigger value="unidades">Unidades</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="pt-4">
          <Seccion
            titulo="Usuarios"
            descripcion="El cambio de rol surte efecto inmediato y queda auditado."
          >
            <TablaDatos filas={base.perfiles} columnas={columnasUsuarios} claveFila={(p) => p.id} />
          </Seccion>
        </TabsContent>

        <TabsContent value="permisos" className="pt-4">
          <Seccion
            titulo="Matriz de permisos"
            descripcion="Es la misma tabla que consulta el repositorio antes de cada operación."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[52rem] border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-card p-2 text-left font-semibold">Rol</th>
                    {MODULOS.map((modulo) => (
                      <th key={modulo} className="p-2 text-left font-medium text-muted-foreground">
                        {ETIQUETA_MODULO[modulo]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MATRIZ_VISIBLE.map((fila) => (
                    <tr key={fila.rol.clave} className="border-t border-border">
                      <th className="sticky left-0 bg-card p-2 text-left font-medium">
                        {fila.rol.nombre}
                        <span className="block text-[10px] font-normal text-muted-foreground">
                          máx. {fila.rol.clasificacionMaxima}
                        </span>
                      </th>
                      {fila.permisos.map((permiso) => (
                        <td key={permiso.modulo} className="p-2">
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
                              permiso.nivel === "total" && "bg-success-soft text-success",
                              permiso.nivel === "edicion" && "bg-info-soft text-info",
                              permiso.nivel === "lectura" && "bg-muted text-muted-foreground",
                              permiso.nivel === "ninguno" && "bg-destructive/10 text-destructive",
                            )}
                          >
                            {ETIQUETA_NIVEL_PERMISO[permiso.nivel]}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Seccion>
        </TabsContent>

        <TabsContent value="tipos" className="space-y-4 pt-4">
          <Seccion
            titulo="Tipos de expediente"
            descripcion="Cada tipo define su checklist, su flujo y su clasificación."
            acciones={puedeAdministrar ? <DialogoTipoExpediente /> : undefined}
          >
            <TablaDatos
              filas={base.tiposExpediente}
              columnas={columnasTipos}
              claveFila={(t) => t.id}
              porPagina={12}
            />
          </Seccion>

          <Seccion
            titulo="Checklists configurados"
            descripcion="Documentos exigidos por cada tipo."
          >
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {base.tiposExpediente.map((tipo) => (
                <div key={tipo.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium">{tipo.nombre}</p>
                  <ul className="space-y-1 pt-2">
                    {base.requisitos
                      .filter((r) => r.tipoExpedienteId === tipo.id)
                      .map((requisito) => (
                        <li key={requisito.id} className="flex items-center gap-2 text-xs">
                          <StatusBadge estado={requisito.exigencia} sinIcono />
                          <span className="min-w-0 flex-1 truncate">
                            {base.tiposDocumentales.find((t) => t.id === requisito.tipoDocumentalId)
                              ?.nombre ?? requisito.tipoDocumentalId}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </Seccion>
        </TabsContent>

        <TabsContent value="metadatos" className="pt-4">
          <Seccion
            titulo="Campos de metadatos"
            descripcion="Los campos sin tipo documental aplican a todos los documentos."
            acciones={puedeAdministrar ? <DialogoCampo /> : undefined}
          >
            <TablaDatos
              filas={base.definicionesCampo}
              columnas={columnasCampos}
              claveFila={(d) => d.id}
              porPagina={12}
            />
          </Seccion>
        </TabsContent>

        <TabsContent value="unidades" className="pt-4">
          <Seccion
            titulo="Unidades organizativas"
            descripcion="Estructura interna de la institución."
          >
            <ul className="grid gap-2 md:grid-cols-2">
              {base.unidades.map((unidad) => (
                <li
                  key={unidad.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{unidad.nombre}</p>
                    <p className="num truncate text-xs text-muted-foreground">
                      {unidad.codigo} · {unidad.responsable}
                    </p>
                  </div>
                  <span className="num shrink-0 text-xs text-muted-foreground">
                    {base.documentos.filter((d) => d.unidadId === unidad.id).length} docs.
                  </span>
                </li>
              ))}
            </ul>
          </Seccion>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Marca({
  texto,
  tono,
}: {
  texto: string;
  tono: "destructive" | "info" | "muted" | "warning";
}) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-[10px] font-medium",
        tono === "destructive" && "bg-destructive/10 text-destructive",
        tono === "info" && "bg-info-soft text-info",
        tono === "muted" && "bg-muted text-muted-foreground",
        tono === "warning" && "bg-warning-soft text-warning",
      )}
    >
      {texto}
    </span>
  );
}

function DialogoTipoExpediente() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [unidadId, setUnidadId] = useState("");
  const [flujo, setFlujo] = useState("Apertura, Integración, Revisión, Cierre");

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo tipo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo tipo de expediente</DialogTitle>
          <DialogDescription>
            Después podrá añadirle requisitos desde el checklist.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cod-te">Código</Label>
            <Input
              id="cod-te"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nom-te">Nombre</Label>
            <Input id="nom-te" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Área responsable</Label>
            <Select value={unidadId} onValueChange={setUnidadId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {base.unidades.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="flujo-te">Etapas del flujo (separadas por coma)</Label>
            <Input id="flujo-te" value={flujo} onChange={(e) => setFlujo(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!codigo.trim() || !nombre.trim()}
            onClick={() => {
              ejecutar(
                (c) =>
                  crearRegistro(c, "tiposExpediente", {
                    codigo,
                    nombre,
                    descripcion: `Tipo de expediente "${nombre}".`,
                    unidadId: unidadId || undefined,
                    clasificacionPorDefecto: "interno",
                    flujo: flujo
                      .split(",")
                      .map((e) => e.trim())
                      .filter(Boolean),
                    activo: true,
                  }),
                "Tipo de expediente creado",
              );
              setAbierto(false);
              setCodigo("");
              setNombre("");
            }}
          >
            Crear tipo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogoCampo() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [etiqueta, setEtiqueta] = useState("");
  const [clave, setClave] = useState("");
  const [tipo, setTipo] = useState<TipoCampo>("texto");
  const [tipoDocumentalId, setTipoDocumentalId] = useState("");
  const [requerido, setRequerido] = useState(false);
  const [buscable, setBuscable] = useState(true);
  const [extraibleIA, setExtraibleIA] = useState(false);
  const [opciones, setOpciones] = useState("");

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo campo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo campo de metadatos</DialogTitle>
          <DialogDescription>
            Aparecerá en el formulario de indexación de los documentos que correspondan.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="etq-campo">Etiqueta</Label>
            <Input
              id="etq-campo"
              value={etiqueta}
              onChange={(e) => {
                setEtiqueta(e.target.value);
                if (!clave)
                  setClave(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "_")
                      .replace(/^_|_$/g, ""),
                  );
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="clave-campo">Clave</Label>
            <Input id="clave-campo" value={clave} onChange={(e) => setClave(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as TipoCampo)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_CAMPO.map((t) => (
                  <SelectItem key={t} value={t}>
                    {ETIQUETA_TIPO_CAMPO[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Aplica a</Label>
            <Select value={tipoDocumentalId} onValueChange={setTipoDocumentalId}>
              <SelectTrigger>
                <SelectValue placeholder="Todos los tipos" />
              </SelectTrigger>
              <SelectContent>
                {base.tiposDocumentales.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(tipo === "seleccion" || tipo === "seleccion_multiple") && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ops-campo">Opciones (separadas por coma)</Label>
              <Input
                id="ops-campo"
                value={opciones}
                onChange={(e) => setOpciones(e.target.value)}
              />
            </div>
          )}
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={requerido} onCheckedChange={setRequerido} />
              Requerido
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={buscable} onCheckedChange={setBuscable} />
              Buscable
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={extraibleIA} onCheckedChange={setExtraibleIA} />
              Extraíble por IA
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!etiqueta.trim() || !clave.trim()}
            onClick={() => {
              ejecutar(
                (c) =>
                  crearRegistro(c, "definicionesCampo", {
                    tipoDocumentalId: tipoDocumentalId || undefined,
                    clave,
                    etiqueta,
                    tipo,
                    requerido,
                    buscable,
                    visible: true,
                    extraibleIA,
                    opciones: opciones
                      .split(",")
                      .map((o) => o.trim())
                      .filter(Boolean),
                    orden: base.definicionesCampo.length + 1,
                    activo: true,
                  }),
                "Campo de metadatos creado",
              );
              setAbierto(false);
              setEtiqueta("");
              setClave("");
            }}
          >
            Crear campo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
