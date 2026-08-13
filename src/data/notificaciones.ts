import type { Notificacion } from "@/types/dominio";
import { restarHoras } from "./aleatorio";

export const NOTIFICACIONES: Notificacion[] = [
  {
    id: "NOT-001",
    titulo: "Trámite próximo a vencer",
    descripcion: "TRM-2026-01043 · Jubilación por Edad supera el 95% del plazo establecido.",
    fecha: restarHoras(1),
    tipo: "warning",
    leida: false,
    ruta: "/tramites",
  },
  {
    id: "NOT-002",
    titulo: "Expediente aprobado en calidad",
    descripcion: "EXP-2026-004182 fue aprobado y remitido a archivo final.",
    fecha: restarHoras(3),
    tipo: "success",
    leida: false,
    ruta: "/expedientes",
  },
  {
    id: "NOT-003",
    titulo: "Lote devuelto a reproceso",
    descripcion: "LOT-2026-0114 presenta folios ilegibles en la estación de Indexación.",
    fecha: restarHoras(7),
    tipo: "destructive",
    leida: false,
    ruta: "/trazabilidad",
  },
  {
    id: "NOT-004",
    titulo: "Préstamo vencido",
    descripcion: "PRE-2026-0207 no ha sido devuelto en la fecha comprometida.",
    fecha: restarHoras(26),
    tipo: "warning",
    leida: true,
    ruta: "/archivo/prestamos",
  },
  {
    id: "NOT-005",
    titulo: "Verificación de integridad completada",
    descripcion: "La bitácora de auditoría fue verificada hoy a las 06:00 sin hallazgos.",
    fecha: restarHoras(30),
    tipo: "info",
    leida: true,
    ruta: "/auditoria",
  },
  {
    id: "NOT-006",
    titulo: "Nuevo usuario habilitado",
    descripcion: "Se habilitó el acceso de Sra. Blanca Rosa Sabillón con rol Consulta.",
    fecha: restarHoras(48),
    tipo: "info",
    leida: true,
    ruta: "/admin/usuarios",
  },
];
