import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ToggleTema } from "@/components/comunes/ToggleTema";
import { PERFIL_SESION } from "@/nucleo/semilla-configuracion";
import { useSesionStore } from "@/store/sesionStore";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Acceso institucional · SIGED INPREMA" },
      {
        name: "description",
        content:
          "Acceso al Sistema Integral de Gestión y Expediente Digital del INPREMA con verificación en dos pasos.",
      },
      { property: "og:title", content: "Acceso institucional · SIGED INPREMA" },
      {
        property: "og:description",
        content: "Ingreso seguro de los servidores del INPREMA al expediente digital.",
      },
    ],
  }),
  component: PaginaAcceso,
});

function PaginaAcceso() {
  const navegar = useNavigate();
  const pendienteOtp = useSesionStore((s) => s.pendienteOtp);
  const iniciarVerificacion = useSesionStore((s) => s.iniciarVerificacion);
  const confirmarAcceso = useSesionStore((s) => s.confirmarAcceso);

  const [correo, setCorreo] = useState(PERFIL_SESION.correo);
  const [clave, setClave] = useState("inprema2026");
  const [verClave, setVerClave] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (codigo.length !== 6) return undefined;
    {
      setCargando(true);
      const t = setTimeout(() => {
        setCargando(false);
        if (codigo === "482913") {
          confirmarAcceso();
          toast.success("Acceso verificado", { description: "Bienvenido al expediente digital." });
          void navegar({ to: "/" });
        } else {
          toast.error("Código incorrecto", {
            description: "Use el código de demostración 482913.",
          });
          setCodigo("");
        }
      }, 700);
      return () => clearTimeout(t);
    }
  }, [codigo, confirmarAcceso, navegar]);

  const enviarCredenciales = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!correo.includes("@") || clave.length < 6) {
      toast.error("Datos incompletos", {
        description: "Verifique el correo institucional y la contraseña.",
      });
      return;
    }
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      iniciarVerificacion(correo);
      toast.info("Código enviado", {
        description: "Se envió un código de verificación al dispositivo institucional.",
      });
    }, 700);
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between border-r border-border bg-sidebar p-12 lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
            SG
          </span>
          <span>
            <span className="block font-display text-base font-semibold text-sidebar-foreground">
              SIGED
            </span>
            <span className="block text-xs text-muted-foreground">
              Instituto Nacional de Previsión del Magisterio
            </span>
          </span>
        </div>
        <div className="max-w-md space-y-4">
          <h2 className="font-display text-3xl font-semibold leading-tight text-sidebar-foreground">
            El expediente del afiliado, completo y trazable.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Digitalización, control de calidad, archivo físico y auditoría en una sola plataforma
            institucional para las sedes de Tegucigalpa, San Pedro Sula y La Ceiba.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Uso exclusivo de personal autorizado · Todos los accesos quedan registrados en bitácora.
        </p>
      </section>

      <section className="flex flex-col">
        <div className="flex justify-end p-4">
          <ToggleTema />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-sm space-y-7">
            <div className="space-y-2">
              <span className="inline-flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
                {pendienteOtp ? (
                  <ShieldCheck className="size-5" aria-hidden="true" />
                ) : (
                  <LockKeyhole className="size-5" aria-hidden="true" />
                )}
              </span>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                {pendienteOtp ? "Verificación en dos pasos" : "Acceso institucional"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {pendienteOtp
                  ? "Ingrese el código de seis dígitos enviado a su dispositivo institucional."
                  : "Utilice su correo institucional del INPREMA para ingresar al sistema."}
              </p>
            </div>

            {pendienteOtp ? (
              <div className="space-y-5">
                <InputOTP autoFocus maxLength={6} value={codigo} onChange={setCodigo}>
                  <InputOTPGroup>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot key={i} index={i} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                <p className="rounded-md border border-dashed border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  Ambiente de demostración: el código de verificación es{" "}
                  <span className="font-mono font-semibold text-foreground">482913</span>.
                </p>
                {cargando && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Verificando código...
                  </p>
                )}
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => useSesionStore.getState().cerrarSesion()}
                >
                  Usar otra cuenta
                </Button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={enviarCredenciales}>
                <div className="space-y-1.5">
                  <Label htmlFor="correo">Correo institucional</Label>
                  <Input
                    id="correo"
                    type="email"
                    autoComplete="username"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="nombre.apellido@inprema.gob.hn"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="clave">Contraseña</Label>
                  <div className="relative">
                    <Input
                      id="clave"
                      type={verClave ? "text" : "password"}
                      autoComplete="current-password"
                      value={clave}
                      onChange={(e) => setClave(e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setVerClave((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                      aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {verClave ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={cargando}>
                  {cargando && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  Continuar
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  ¿Olvidó su contraseña? Comuníquese con la Unidad de Tecnología.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
