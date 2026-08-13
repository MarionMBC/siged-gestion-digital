import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Save } from "lucide-react";
import { PageHeader } from "@/components/comunes/PageHeader";
import { Seccion } from "@/components/comunes/Piezas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ETIQUETA_NIVEL, NIVELES_UBICACION, type NivelUbicacion } from "@/nucleo/modelo";
import { puede } from "@/nucleo/permisos";
import { actualizarConfiguracion, actualizarOrganizacion } from "@/nucleo/repositorio";
import { useSesionStore } from "@/store/sesionStore";
import { useBase, useSigedStore } from "@/store/sigedStore";

export const Route = createFileRoute("/_panel/configuracion")({
  component: Configuracion,
  head: () => ({
    meta: [
      { title: "Configuración · SIGED" },
      {
        name: "description",
        content: "Institución, branding, nomenclatura, niveles de archivo y parámetros de carga.",
      },
    ],
  }),
});

function Configuracion() {
  const base = useBase((b) => b);
  const ejecutar = useSigedStore((s) => s.ejecutar);
  const reiniciar = useSigedStore((s) => s.reiniciar);
  const rol = useSesionStore((s) => s.rol);
  const editable = puede(rol, "configuracion", "editar");

  const organizacion = base.organizaciones[0]!;
  const configuracion = base.configuraciones[0]!;

  const [org, setOrg] = useState(organizacion);
  const [cfg, setCfg] = useState(configuracion);

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Configuración"
        descripcion="Lo que cambia al instalar el sistema en otra institución se ajusta aquí, no en el código."
        migas={[{ etiqueta: "Inicio", href: "/" }, { etiqueta: "Configuración" }]}
        acciones={
          editable && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  reiniciar();
                  setOrg(base.organizaciones[0]!);
                  setCfg(base.configuraciones[0]!);
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Restablecer demo
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  ejecutar((c) => actualizarOrganizacion(c, org));
                  ejecutar((c) => actualizarConfiguracion(c, cfg), "Configuración guardada");
                }}
              >
                <Save className="size-4" aria-hidden="true" />
                Guardar cambios
              </Button>
            </div>
          )
        }
      />

      <Tabs defaultValue="institucion">
        <TabsList className="flex-wrap">
          <TabsTrigger value="institucion">Institución</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="nomenclatura">Nomenclatura</TabsTrigger>
          <TabsTrigger value="archivo">Archivo</TabsTrigger>
          <TabsTrigger value="carga">Carga y IA</TabsTrigger>
        </TabsList>

        <TabsContent value="institucion" className="pt-4">
          <Seccion
            titulo="Datos de la institución"
            descripcion="INPREMA es la configuración inicial; el sistema no está atado a ella."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Campo
                etiqueta="Nombre completo"
                valor={org.nombre}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, nombre: v })}
              />
              <Campo
                etiqueta="Siglas"
                valor={org.siglas}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, siglas: v })}
              />
              <Campo
                etiqueta="Nombre corto"
                valor={org.nombreCorto}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, nombreCorto: v })}
              />
              <Campo
                etiqueta="País"
                valor={org.pais}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, pais: v })}
              />
              <Campo
                etiqueta="Sitio web"
                valor={org.sitioWeb}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, sitioWeb: v })}
              />
              <Campo
                etiqueta="Dominio de correo"
                valor={org.dominioCorreo}
                editable={editable}
                onCambiar={(v) => setOrg({ ...org, dominioCorreo: v })}
              />
            </div>
          </Seccion>
        </TabsContent>

        <TabsContent value="branding" className="pt-4">
          <Seccion
            titulo="Identidad del sistema"
            descripcion="El monograma y el nombre se leen desde aquí en toda la aplicación."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Campo
                etiqueta="Nombre del sistema"
                valor={cfg.nombreSistema}
                editable={editable}
                onCambiar={(v) => setCfg({ ...cfg, nombreSistema: v })}
              />
              <Campo
                etiqueta="Monograma (2 letras)"
                valor={cfg.monograma}
                editable={editable}
                onCambiar={(v) => setCfg({ ...cfg, monograma: v.slice(0, 2).toUpperCase() })}
              />
              <div className="md:col-span-2">
                <Label htmlFor="desc-sistema">Descripción</Label>
                <Textarea
                  id="desc-sistema"
                  rows={2}
                  disabled={!editable}
                  value={cfg.descripcionSistema}
                  onChange={(e) => setCfg({ ...cfg, descripcionSistema: e.target.value })}
                />
              </div>
              <Campo
                etiqueta="Color primario"
                valor={cfg.colorPrimario}
                editable={editable}
                onCambiar={(v) => setCfg({ ...cfg, colorPrimario: v })}
              />
              <Campo
                etiqueta="Color de acento"
                valor={cfg.colorAcento}
                editable={editable}
                onCambiar={(v) => setCfg({ ...cfg, colorAcento: v })}
              />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-border p-4">
              <span className="flex size-10 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
                {cfg.monograma}
              </span>
              <div>
                <p className="font-display text-sm font-semibold">{cfg.nombreSistema}</p>
                <p className="text-xs text-muted-foreground">{org.siglas}</p>
              </div>
            </div>
          </Seccion>
        </TabsContent>

        <TabsContent value="nomenclatura" className="pt-4">
          <Seccion
            titulo="Cómo llama la institución a cada objeto"
            descripcion="Una universidad habla de «legajos» y un banco de «carpetas de cliente». El sistema se adapta."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Campo
                etiqueta="Expediente (singular)"
                valor={cfg.nomenclatura.expediente}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, expediente: v } })
                }
              />
              <Campo
                etiqueta="Expedientes (plural)"
                valor={cfg.nomenclatura.expedientePlural}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, expedientePlural: v } })
                }
              />
              <Campo
                etiqueta="Documento (singular)"
                valor={cfg.nomenclatura.documento}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, documento: v } })
                }
              />
              <Campo
                etiqueta="Documentos (plural)"
                valor={cfg.nomenclatura.documentoPlural}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, documentoPlural: v } })
                }
              />
              <Campo
                etiqueta="Persona titular"
                valor={cfg.nomenclatura.persona}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, persona: v } })
                }
              />
              <Campo
                etiqueta="Unidad organizativa"
                valor={cfg.nomenclatura.unidad}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({ ...cfg, nomenclatura: { ...cfg.nomenclatura, unidad: v } })
                }
              />
            </div>
          </Seccion>
        </TabsContent>

        <TabsContent value="archivo" className="pt-4">
          <Seccion
            titulo="Niveles de ubicación física"
            descripcion="No toda institución necesita los diez niveles: active solo los que use."
          >
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {NIVELES_UBICACION.map((nivel) => (
                <li
                  key={nivel}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                >
                  <span className="text-sm">{ETIQUETA_NIVEL[nivel]}</span>
                  <Switch
                    checked={cfg.nivelesUbicacion.includes(nivel)}
                    disabled={!editable}
                    aria-label={ETIQUETA_NIVEL[nivel]}
                    onCheckedChange={(v) =>
                      setCfg({
                        ...cfg,
                        nivelesUbicacion: v
                          ? [...cfg.nivelesUbicacion, nivel]
                          : cfg.nivelesUbicacion.filter((n) => n !== nivel),
                      })
                    }
                  />
                </li>
              ))}
            </ul>
            <p className="pt-3 text-xs text-muted-foreground">
              Orden jerárquico:{" "}
              {(cfg.nivelesUbicacion as NivelUbicacion[]).map((n) => ETIQUETA_NIVEL[n]).join(" › ")}
            </p>
          </Seccion>
        </TabsContent>

        <TabsContent value="carga" className="pt-4">
          <Seccion
            titulo="Carga de archivos"
            descripcion="Se valida en cada carga del módulo de digitalización."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Campo
                etiqueta="Formatos permitidos (separados por coma)"
                valor={cfg.formatosPermitidos.join(", ")}
                editable={editable}
                onCambiar={(v) =>
                  setCfg({
                    ...cfg,
                    formatosPermitidos: v
                      .split(",")
                      .map((f) => f.trim().toUpperCase())
                      .filter(Boolean),
                  })
                }
              />
              <div className="space-y-1.5">
                <Label htmlFor="tam-max">Tamaño máximo por archivo (MB)</Label>
                <Input
                  id="tam-max"
                  type="number"
                  min={1}
                  disabled={!editable}
                  value={cfg.tamanoMaximoMB}
                  onChange={(e) => setCfg({ ...cfg, tamanoMaximoMB: Number(e.target.value) })}
                />
              </div>
            </div>
          </Seccion>

          <div className="pt-4">
            <Seccion
              titulo="Extracción automática (OCR / IA)"
              descripcion="Mientras esté desactivada, la indexación se hace a mano y el sistema lo dice en pantalla."
            >
              <label className="flex items-center gap-3 text-sm">
                <Switch
                  checked={cfg.iaHabilitada}
                  disabled={!editable}
                  onCheckedChange={(v) => setCfg({ ...cfg, iaHabilitada: v })}
                />
                Habilitar sugerencias de extracción automática
              </label>
              <p className="pt-2 text-xs text-muted-foreground">
                Requiere un proveedor configurado. Las sugerencias nunca se aplican solas: siempre
                exigen confirmación, y los datos sensibles quedan marcados como tales.
              </p>
            </Seccion>
          </div>

          <div className="pt-4">
            <Seccion titulo="Entorno" descripcion="Marca visible en toda la aplicación.">
              <label className="flex items-center gap-3 text-sm">
                <Switch
                  checked={cfg.entornoDemostrativo}
                  disabled={!editable}
                  onCheckedChange={(v) => setCfg({ ...cfg, entornoDemostrativo: v })}
                />
                Entorno demostrativo — mostrar el aviso de datos ficticios
              </label>
            </Seccion>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Campo({
  etiqueta,
  valor,
  editable,
  onCambiar,
}: {
  etiqueta: string;
  valor: string;
  editable: boolean;
  onCambiar: (valor: string) => void;
}) {
  const id = etiqueta.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{etiqueta}</Label>
      <Input
        id={id}
        value={valor}
        disabled={!editable}
        onChange={(e) => onCambiar(e.target.value)}
      />
    </div>
  );
}
