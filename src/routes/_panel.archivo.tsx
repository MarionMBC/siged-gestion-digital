import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Plus, Printer } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { StatusBadge } from "@/components/comunes/StatusBadge";
import { QrCode } from "@/components/comunes/QrCode";
import { Dato, Seccion } from "@/components/comunes/Piezas";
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
import { formatearNumero } from "@/lib/formato";
import { arbolUbicaciones, contenidoDeUbicacion, type NodoUbicacion } from "@/nucleo/consultas";
import { ETIQUETA_NIVEL, NIVELES_UBICACION, type NivelUbicacion } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { crearRegistro } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/archivo")({
  component: ArchivoFisico,
  head: () => ({
    meta: [
      { title: "Archivo físico · SIGED" },
      {
        name: "description",
        content: "Árbol jerárquico de sedes, depósitos, estanterías, cajas y carpetas.",
      },
    ],
  }),
});

function ArchivoFisico() {
  const base = useBase((b) => b);
  const rol = useSesionStore((s) => s.rol);
  const arbol = useMemo(() => arbolUbicaciones(base), [base]);
  const [seleccionada, setSeleccionada] = useState<string | undefined>(arbol[0]?.id);

  const ubicacion = base.ubicaciones.find((u) => u.id === seleccionada);
  const contenido = seleccionada
    ? contenidoDeUbicacion(base, seleccionada)
    : { documentos: [], expedientes: [] };

  const urlFicha = `https://siged.inprema.gob.hn/archivo/${seleccionada ?? ""}`;

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Archivo físico"
        descripcion="Dónde está el original de cada documento, hasta el nivel de carpeta."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Archivo físico" }]}
        acciones={puede(rol, "archivo", "crear") ? <DialogoNuevaUbicacion /> : undefined}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Seccion
          titulo="Árbol de ubicaciones"
          descripcion={`${formatearNumero(base.ubicaciones.length)} nodos configurados.`}
        >
          <div className="max-h-[32rem] overflow-y-auto pr-1">
            <ul className="space-y-0.5">
              {arbol.map((nodo) => (
                <NodoArbol
                  key={nodo.id}
                  nodo={nodo}
                  nivel={0}
                  seleccionada={seleccionada}
                  onSeleccionar={setSeleccionada}
                />
              ))}
            </ul>
          </div>
        </Seccion>

        <div className="space-y-4">
          {ubicacion ? (
            <>
              <Seccion
                titulo={ubicacion.nombre}
                descripcion={`${ETIQUETA_NIVEL[ubicacion.nivel]} · ${ubicacion.codigoCompleto}`}
              >
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <dl className="grid grid-cols-2 gap-3">
                    <Dato etiqueta="Código completo">
                      <span className="num">{ubicacion.codigoCompleto}</span>
                    </Dato>
                    <Dato etiqueta="Nivel">{ETIQUETA_NIVEL[ubicacion.nivel]}</Dato>
                    <Dato etiqueta="Estado">
                      <StatusBadge estado={ubicacion.estado} />
                    </Dato>
                    <Dato etiqueta="Capacidad">
                      {ubicacion.capacidad ? formatearNumero(ubicacion.capacidad) : "—"}
                    </Dato>
                    <Dato etiqueta="Documentos">
                      {formatearNumero(contenido.documentos.length)}
                    </Dato>
                    <Dato etiqueta="Expedientes">
                      {formatearNumero(contenido.expedientes.length)}
                    </Dato>
                  </dl>

                  <div className="flex flex-col items-center gap-2">
                    <QrCode valor={urlFicha} tamano={120} />
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => window.print()}
                    >
                      <Printer className="size-3.5" aria-hidden="true" />
                      Etiqueta
                    </Button>
                  </div>
                </div>
                <p className="pt-2 text-[11px] text-muted-foreground">
                  El QR apunta a la ficha interna de esta ubicación; al escanearlo, el sistema exige
                  sesión iniciada antes de mostrar nada.
                </p>
              </Seccion>

              <Seccion
                titulo="Contenido"
                descripcion="Documentos y expedientes almacenados aquí o en sus contenedores hijos."
              >
                {contenido.documentos.length === 0 && contenido.expedientes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Esta ubicación está vacía.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="pb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Expedientes
                      </p>
                      <ul className="space-y-1">
                        {contenido.expedientes.slice(0, 12).map((e) => (
                          <li key={e.id}>
                            <Link
                              to={`/expedientes/${e.id}` as never}
                              className="text-xs text-primary hover:underline"
                            >
                              {e.codigo} — {e.titulo}
                            </Link>
                          </li>
                        ))}
                        {contenido.expedientes.length === 0 && (
                          <li className="text-xs text-muted-foreground">Ninguno.</li>
                        )}
                      </ul>
                    </div>
                    <div>
                      <p className="pb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Documentos
                      </p>
                      <ul className="space-y-1">
                        {contenido.documentos.slice(0, 12).map((d) => (
                          <li key={d.id}>
                            <Link
                              to={`/documentos/${d.id}` as never}
                              className="text-xs text-primary hover:underline"
                            >
                              {d.codigo} — {d.titulo}
                            </Link>
                          </li>
                        ))}
                        {contenido.documentos.length === 0 && (
                          <li className="text-xs text-muted-foreground">Ninguno.</li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </Seccion>
            </>
          ) : (
            <Seccion titulo="Seleccione una ubicación">
              <p className="text-sm text-muted-foreground">
                Elija un nodo del árbol para ver su contenido y su etiqueta.
              </p>
            </Seccion>
          )}
        </div>
      </div>
    </div>
  );
}

function NodoArbol({
  nodo,
  nivel,
  seleccionada,
  onSeleccionar,
}: {
  nodo: NodoUbicacion;
  nivel: number;
  seleccionada: string | undefined;
  onSeleccionar: (id: string) => void;
}) {
  const [abierto, setAbierto] = useState(nivel < 2);
  const tieneHijos = nodo.hijos.length > 0;

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-1 rounded-md px-1.5 py-1 text-sm transition-colors hover:bg-accent/50",
          seleccionada === nodo.id && "bg-accent text-accent-foreground",
        )}
        style={{ paddingLeft: `${nivel * 12 + 6}px` }}
      >
        {tieneHijos ? (
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            aria-label={abierto ? "Contraer" : "Expandir"}
            className="text-muted-foreground"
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
        <button
          type="button"
          onClick={() => onSeleccionar(nodo.id)}
          className="min-w-0 flex-1 truncate text-left"
        >
          {nodo.nombre}
        </button>
        {nodo.documentos > 0 && (
          <span className="num shrink-0 rounded bg-muted px-1.5 text-[10px] text-muted-foreground">
            {nodo.documentos}
          </span>
        )}
      </div>
      {abierto && tieneHijos && (
        <ul className="space-y-0.5">
          {nodo.hijos.map((hijo) => (
            <NodoArbol
              key={hijo.id}
              nodo={hijo}
              nivel={nivel + 1}
              seleccionada={seleccionada}
              onSeleccionar={onSeleccionar}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function DialogoNuevaUbicacion() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const [abierto, setAbierto] = useState(false);
  const [padreId, setPadreId] = useState("");
  const [nivel, setNivel] = useState<NivelUbicacion>("caja");
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [capacidad, setCapacidad] = useState(12);

  const padre = base.ubicaciones.find((u) => u.id === padreId);
  const niveles = base.configuraciones[0]?.nivelesUbicacion ?? NIVELES_UBICACION;

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" />
          Nueva ubicación
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva ubicación</DialogTitle>
          <DialogDescription>
            El código completo se compone con el del contenedor padre.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Contenedor padre</Label>
            <Select value={padreId} onValueChange={setPadreId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
              <SelectContent>
                {base.ubicaciones.slice(0, 150).map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.codigoCompleto} — {ETIQUETA_NIVEL[u.nivel]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Nivel</Label>
            <Select value={nivel} onValueChange={(v) => setNivel(v as NivelUbicacion)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {niveles.map((n) => (
                  <SelectItem key={n} value={n}>
                    {ETIQUETA_NIVEL[n]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="codigo-ub">Código</Label>
            <Input
              id="codigo-ub"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              placeholder="C00126"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nombre-ub">Nombre</Label>
            <Input id="nombre-ub" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cap-ub">Capacidad</Label>
            <Input
              id="cap-ub"
              type="number"
              min={1}
              value={capacidad}
              onChange={(e) => setCapacidad(Number(e.target.value))}
            />
          </div>
          {padre && codigo && (
            <p className="num sm:col-span-2 rounded-md bg-muted px-3 py-2 text-xs">
              Código resultante: {padre.codigoCompleto}-{codigo}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={!padre || !codigo.trim() || !nombre.trim()}
            onClick={() => {
              if (!padre) return;
              ejecutar(
                (c) =>
                  crearRegistro(c, "ubicaciones", {
                    nivel,
                    padreId: padre.id,
                    codigo,
                    codigoCompleto: `${padre.codigoCompleto}-${codigo}`,
                    nombre,
                    capacidad,
                    estado: "disponible",
                    creadaEn: new Date().toISOString(),
                  }),
                "Ubicación creada",
              );
              setAbierto(false);
              setCodigo("");
              setNombre("");
            }}
          >
            Crear ubicación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
