import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { formatearNumero } from "@/lib/formato";
import { nombreNodo } from "@/nucleo/consultas";
import {
  CLASIFICACIONES,
  ETIQUETA_CLASIFICACION,
  ETIQUETA_NIVEL_CLASIFICACION,
  NIVELES_CLASIFICACION_DOC,
  type Clasificacion,
  type NivelClasificacion,
  type NodoClasificacion,
  type TipoDocumental,
} from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { actualizarRegistro, crearRegistro } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/catalogo")({
  component: Catalogo,
  head: () => ({
    meta: [
      { title: "Catálogo documental · SIGED" },
      {
        name: "description",
        content: "Fondo, secciones, series, subseries, categorías y tipos documentales.",
      },
    ],
  }),
});

interface NodoArbolClasificacion extends NodoClasificacion {
  hijos: NodoArbolClasificacion[];
  documentos: number;
}

function Catalogo() {
  const base = useBase((b) => b);
  const rol = useSesionStore((s) => s.rol);
  const editable = puede(rol, "catalogo", "editar");

  const arbol = useMemo(() => {
    const conteo = new Map<string, number>();
    for (const documento of base.documentos) {
      if (!documento.nodoClasificacionId) continue;
      conteo.set(
        documento.nodoClasificacionId,
        (conteo.get(documento.nodoClasificacionId) ?? 0) + 1,
      );
    }
    const nodos = new Map<string, NodoArbolClasificacion>(
      base.clasificacion.map((n) => [n.id, { ...n, hijos: [], documentos: conteo.get(n.id) ?? 0 }]),
    );
    const raices: NodoArbolClasificacion[] = [];
    for (const nodo of nodos.values()) {
      if (nodo.padreId && nodos.has(nodo.padreId)) nodos.get(nodo.padreId)!.hijos.push(nodo);
      else raices.push(nodo);
    }
    const acumular = (nodo: NodoArbolClasificacion): number => {
      nodo.documentos = nodo.hijos.reduce((s, h) => s + acumular(h), nodo.documentos);
      return nodo.documentos;
    };
    raices.forEach(acumular);
    return raices;
  }, [base.clasificacion, base.documentos]);

  const columnasTipos: Array<ColumnaTabla<TipoDocumental>> = [
    {
      clave: "codigo",
      titulo: "Código",
      orden: (t) => t.codigo,
      celda: (t) => <span className="num text-xs font-medium">{t.codigo}</span>,
    },
    { clave: "nombre", titulo: "Tipo documental", orden: (t) => t.nombre, celda: (t) => t.nombre },
    {
      clave: "serie",
      titulo: "Serie asociada",
      compacta: true,
      celda: (t) => (
        <span className="text-xs text-muted-foreground">
          {nombreNodo(base, t.nodoClasificacionId)}
        </span>
      ),
    },
    {
      clave: "clasificacion",
      titulo: "Clasificación por defecto",
      celda: (t) => <BadgeClasificacion valor={t.clasificacionPorDefecto} />,
    },
    {
      clave: "documentos",
      titulo: "Documentos",
      alineacion: "derecha",
      orden: (t) => base.documentos.filter((d) => d.tipoDocumentalId === t.id).length,
      celda: (t) => (
        <span className="num text-xs">
          {formatearNumero(base.documentos.filter((d) => d.tipoDocumentalId === t.id).length)}
        </span>
      ),
    },
    {
      clave: "activo",
      titulo: "Activo",
      alineacion: "derecha",
      celda: (t) => (
        <Switch
          checked={t.activo}
          disabled={!editable}
          onCheckedChange={(v) =>
            useSigedStore
              .getState()
              .ejecutar(
                (c) => actualizarRegistro(c, "tiposDocumentales", t.id, { activo: v }),
                v ? "Tipo activado" : "Tipo desactivado",
              )
          }
          aria-label={`Activar ${t.nombre}`}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Catálogo documental"
        descripcion="Cuadro de clasificación y tipos documentales. Configuración demostrativa y editable — no es un cuadro aprobado."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Catálogo documental" }]}
      />

      <Tabs defaultValue="clasificacion">
        <TabsList>
          <TabsTrigger value="clasificacion">Cuadro de clasificación</TabsTrigger>
          <TabsTrigger value="tipos">Tipos documentales</TabsTrigger>
          <TabsTrigger value="etiquetas">Etiquetas</TabsTrigger>
        </TabsList>

        <TabsContent value="clasificacion" className="pt-4">
          <Seccion
            titulo="Fondo → Sección → Serie → Subserie"
            descripcion={`${formatearNumero(base.clasificacion.length)} nodos. Ninguna categoría vive únicamente en el código.`}
            acciones={editable ? <DialogoNodo /> : undefined}
          >
            <ul className="space-y-0.5">
              {arbol.map((nodo) => (
                <NodoCatalogo key={nodo.id} nodo={nodo} nivel={0} />
              ))}
            </ul>
          </Seccion>
        </TabsContent>

        <TabsContent value="tipos" className="pt-4">
          <Seccion
            titulo="Tipos documentales"
            descripcion="Cada tipo define su clasificación por defecto y sus metadatos."
            acciones={editable ? <DialogoTipo /> : undefined}
          >
            <TablaDatos
              filas={base.tiposDocumentales}
              columnas={columnasTipos}
              claveFila={(t) => t.id}
              porPagina={12}
            />
          </Seccion>
        </TabsContent>

        <TabsContent value="etiquetas" className="pt-4">
          <Seccion
            titulo="Etiquetas"
            descripcion="Marcas transversales, independientes del cuadro."
          >
            <div className="flex flex-wrap gap-2">
              {base.etiquetas.map((etiqueta) => (
                <StatusBadge key={etiqueta.id} estado={etiqueta.nombre} sinIcono />
              ))}
            </div>
          </Seccion>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NodoCatalogo({ nodo, nivel }: { nodo: NodoArbolClasificacion; nivel: number }) {
  const [abierto, setAbierto] = useState(nivel < 1);
  const tieneHijos = nodo.hijos.length > 0;

  return (
    <li>
      <div
        className="flex items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-accent/40"
        style={{ paddingLeft: `${nivel * 16 + 6}px` }}
      >
        {tieneHijos ? (
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            className="text-muted-foreground"
            aria-label={abierto ? "Contraer" : "Expandir"}
          >
            {abierto ? (
              <ChevronDown className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-3.5" aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="w-3.5" />
        )}
        <span className="num w-14 shrink-0 text-xs text-muted-foreground">{nodo.codigo}</span>
        <span className={cn("min-w-0 flex-1 truncate text-sm", nivel === 0 && "font-semibold")}>
          {nodo.nombre}
        </span>
        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
          {ETIQUETA_NIVEL_CLASIFICACION[nodo.nivel]}
        </span>
        <span className="num w-12 shrink-0 text-right text-xs text-muted-foreground">
          {formatearNumero(nodo.documentos)}
        </span>
      </div>
      {abierto && tieneHijos && (
        <ul className="space-y-0.5">
          {nodo.hijos.map((hijo) => (
            <NodoCatalogo key={hijo.id} nodo={hijo} nivel={nivel + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function DialogoNodo() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [nivel, setNivel] = useState<NivelClasificacion>("serie");
  const [padreId, setPadreId] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [unidadId, setUnidadId] = useState("");

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nuevo nodo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo nodo de clasificación</DialogTitle>
          <DialogDescription>Se integra al cuadro bajo el nodo padre que elija.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Nivel</Label>
            <Select value={nivel} onValueChange={(v) => setNivel(v as NivelClasificacion)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NIVELES_CLASIFICACION_DOC.map((n) => (
                  <SelectItem key={n} value={n}>
                    {ETIQUETA_NIVEL_CLASIFICACION[n]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Nodo padre</Label>
            <Select value={padreId} onValueChange={setPadreId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {base.clasificacion.map((n) => (
                  <SelectItem key={n.id} value={n.id}>
                    {n.codigo} — {n.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="codigo-nodo">Código</Label>
            <Input
              id="codigo-nodo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nombre-nodo">Nombre</Label>
            <Input id="nombre-nodo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Unidad responsable</Label>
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
            <Label htmlFor="desc-nodo">Descripción</Label>
            <Textarea
              id="desc-nodo"
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!codigo.trim() || !nombre.trim()}
            onClick={() => {
              ejecutar(
                (c) =>
                  crearRegistro(c, "clasificacion", {
                    nivel,
                    padreId: padreId || undefined,
                    codigo,
                    nombre,
                    descripcion,
                    unidadId: unidadId || undefined,
                    orden: base.clasificacion.length + 1,
                    activo: true,
                  }),
                "Nodo creado",
              );
              setAbierto(false);
              setCodigo("");
              setNombre("");
              setDescripcion("");
            }}
          >
            Crear nodo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogoTipo() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [nodoId, setNodoId] = useState("");
  const [clasificacion, setClasificacion] = useState<Clasificacion>("interno");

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
          <DialogTitle>Nuevo tipo documental</DialogTitle>
          <DialogDescription>
            Podrá definirle metadatos propios desde Administración.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="codigo-tipo">Código</Label>
            <Input
              id="codigo-tipo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nombre-tipo">Nombre</Label>
            <Input id="nombre-tipo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Serie asociada</Label>
            <Select value={nodoId} onValueChange={setNodoId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {base.clasificacion
                  .filter((n) => n.nivel === "serie" || n.nivel === "subserie")
                  .map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {n.nombre}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Clasificación por defecto</Label>
            <Select
              value={clasificacion}
              onValueChange={(v) => setClasificacion(v as Clasificacion)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLASIFICACIONES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {ETIQUETA_CLASIFICACION[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!codigo.trim() || !nombre.trim()}
            onClick={() => {
              ejecutar(
                (c) =>
                  crearRegistro(c, "tiposDocumentales", {
                    codigo,
                    nombre,
                    descripcion: `Tipo documental "${nombre}".`,
                    nodoClasificacionId: nodoId || undefined,
                    clasificacionPorDefecto: clasificacion,
                    activo: true,
                    orden: base.tiposDocumentales.length + 1,
                  }),
                "Tipo documental creado",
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
