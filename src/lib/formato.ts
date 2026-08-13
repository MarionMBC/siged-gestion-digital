import { format, formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";

/** Formatea un monto en Lempiras: L 12,450.00 */
export function formatearLempiras(valor: number, conDecimales = true): string {
  const n = valor.toLocaleString("en-US", {
    minimumFractionDigits: conDecimales ? 2 : 0,
    maximumFractionDigits: conDecimales ? 2 : 0,
  });
  return `L ${n}`;
}

/** Formatea un número con separador de miles */
export function formatearNumero(valor: number, decimales = 0): string {
  return valor.toLocaleString("en-US", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

export function formatearPorcentaje(valor: number, decimales = 1): string {
  return `${valor.toFixed(decimales)}%`;
}

function aFecha(valor: string | Date): Date {
  return typeof valor === "string" ? parseISO(valor) : valor;
}

/** 12 ago 2026 */
export function formatearFecha(valor: string | Date): string {
  return format(aFecha(valor), "dd MMM yyyy", { locale: es }).replace(".", "");
}

/** 12/08/2026 14:35 */
export function formatearFechaHora(valor: string | Date): string {
  return format(aFecha(valor), "dd/MM/yyyy HH:mm", { locale: es });
}

/** martes, 12 de agosto de 2026 */
export function formatearFechaLarga(valor: string | Date): string {
  return format(aFecha(valor), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
}

/** hace 12 minutos */
export function formatearTiempoRelativo(valor: string | Date): string {
  return `hace ${formatDistanceToNow(aFecha(valor), { locale: es })}`;
}

/** 0801-1985-01234 */
export function formatearIdentidad(identidad: string): string {
  const limpio = identidad.replace(/\D/g, "");
  if (limpio.length !== 13) return identidad;
  return `${limpio.slice(0, 4)}-${limpio.slice(4, 8)}-${limpio.slice(8)}`;
}

/** Enmascara una identidad para vistas públicas: 0801-****-*1234 */
export function enmascararIdentidad(identidad: string): string {
  const f = formatearIdentidad(identidad);
  const [a, , c] = f.split("-");
  if (!a || !c) return f;
  return `${a}-****-*${c.slice(-4)}`;
}

export function iniciales(nombreCompleto: string): string {
  const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const [a, b] = partes;
  if (!b) return (a ?? "?").slice(0, 2).toUpperCase();
  return `${(a ?? "?")[0]}${b[0]}`.toUpperCase();
}

export function formatearTamano(kb: number): string {
  if (kb < 1024) return `${formatearNumero(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatearDuracion(horas: number): string {
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  if (horas < 24) return `${horas.toFixed(1)} h`;
  return `${(horas / 24).toFixed(1)} días`;
}
