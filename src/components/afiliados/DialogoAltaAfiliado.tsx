import { useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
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
import { useDatosStore } from "@/store/datosStore";
import { useSesionStore } from "@/store/sesionStore";
import { cn } from "@/lib/utils";
import type { Afiliado } from "@/types/dominio";

const PASOS = ["Identificación", "Laboral", "Contacto", "Confirmación"];

const INICIAL = {
  nombres: "",
  apellidos: "",
  identidad: "",
  institucion: "",
  cargo: "",
  anosServicio: "",
  telefono: "",
  correo: "",
  departamento: "Francisco Morazán",
  municipio: "Distrito Central",
};

export function DialogoAltaAfiliado() {
  const [abierto, setAbierto] = useState(false);
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState(INICIAL);
  const crearAfiliado = useDatosStore((s) => s.crearAfiliado);
  const registrarAuditoria = useDatosStore((s) => s.registrarAuditoria);
  const usuario = useSesionStore((s) => s.nombre);

  const campo = (clave: keyof typeof INICIAL) => ({
    value: datos[clave],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDatos((d) => ({ ...d, [clave]: e.target.value })),
  });

  const guardar = () => {
    const id = `AFI-2026-${String(Math.floor(Math.random() * 89999) + 10000)}`;
    const afiliado: Afiliado = {
      id,
      identidad: datos.identidad.replace(/\D/g, "").padEnd(13, "0").slice(0, 13),
      nombres: datos.nombres || "Sin nombre",
      apellidos: datos.apellidos || "Sin apellido",
      fechaNacimiento: new Date(1985, 4, 12).toISOString(),
      sexo: "F",
      estado: "activo",
      institucion: datos.institucion || "Secretaría de Educación",
      cargo: datos.cargo || "Docente",
      fechaIngreso: new Date().toISOString(),
      anosServicio: Number(datos.anosServicio) || 1,
      salarioBase: 18500,
      aportacionMensual: 1295,
      totalAportado: 15540,
      departamento: datos.departamento,
      municipio: datos.municipio,
      direccion: "Dirección registrada en ventanilla",
      telefono: datos.telefono || "+504 0000-0000",
      correo: datos.correo || "sin.correo@inprema.gob.hn",
      beneficiarios: [],
      completitudExpediente: 20,
    };
    crearAfiliado(afiliado);
    registrarAuditoria({
      usuario,
      rol: "Ventanilla",
      accion: "creacion",
      modulo: "Afiliados",
      entidad: "Afiliado",
      entidadId: id,
      ip: "10.0.1.24",
      dispositivo: "Windows 11 · Chrome 131",
      resultado: "exitoso",
      detalle: "Alta de afiliado registrada desde ventanilla.",
    });
    toast.success("Afiliado registrado", { description: `Se creó el registro ${id}.` });
    setAbierto(false);
    setPaso(0);
    setDatos(INICIAL);
  };

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="institucional" size="sm">
          <UserPlus className="size-4" aria-hidden="true" />
          Nuevo afiliado
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Alta de afiliado</DialogTitle>
          <DialogDescription>
            Paso {paso + 1} de {PASOS.length} · {PASOS[paso]}
          </DialogDescription>
        </DialogHeader>

        <ol className="flex items-center gap-2" aria-label="Progreso del registro">
          {PASOS.map((etiqueta, i) => (
            <li key={etiqueta} className="flex flex-1 flex-col gap-1">
              <span
                className={cn(
                  "h-1 rounded-full",
                  i <= paso ? "bg-primary" : "bg-muted",
                )}
              />
              <span className="truncate text-[11px] text-muted-foreground">{etiqueta}</span>
            </li>
          ))}
        </ol>

        <div className="grid gap-3 py-2">
          {paso === 0 && (
            <>
              <Campo etiqueta="Nombres" {...campo("nombres")} />
              <Campo etiqueta="Apellidos" {...campo("apellidos")} />
              <Campo etiqueta="Número de identidad" {...campo("identidad")} />
            </>
          )}
          {paso === 1 && (
            <>
              <Campo etiqueta="Institución" {...campo("institucion")} />
              <Campo etiqueta="Cargo" {...campo("cargo")} />
              <Campo etiqueta="Años de servicio" {...campo("anosServicio")} />
            </>
          )}
          {paso === 2 && (
            <>
              <Campo etiqueta="Teléfono" {...campo("telefono")} />
              <Campo etiqueta="Correo electrónico" {...campo("correo")} />
              <Campo etiqueta="Municipio" {...campo("municipio")} />
            </>
          )}
          {paso === 3 && (
            <dl className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
              <Resumen etiqueta="Afiliado" valor={`${datos.nombres} ${datos.apellidos}`.trim() || "—"} />
              <Resumen etiqueta="Identidad" valor={datos.identidad || "—"} />
              <Resumen etiqueta="Institución" valor={datos.institucion || "—"} />
              <Resumen etiqueta="Contacto" valor={datos.telefono || "—"} />
            </dl>
          )}
        </div>

        <DialogFooter className="sm:justify-between">
          <Button
            variant="ghost"
            onClick={() => (paso === 0 ? setAbierto(false) : setPaso(paso - 1))}
          >
            {paso === 0 ? "Cancelar" : "Atrás"}
          </Button>
          {paso < PASOS.length - 1 ? (
            <Button onClick={() => setPaso(paso + 1)}>Continuar</Button>
          ) : (
            <Button variant="institucional" onClick={guardar}>
              Registrar afiliado
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Campo({
  etiqueta,
  ...props
}: { etiqueta: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label>{etiqueta}</Label>
      <Input {...props} />
    </div>
  );
}

function Resumen({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd className="truncate font-medium text-foreground">{valor}</dd>
    </div>
  );
}
