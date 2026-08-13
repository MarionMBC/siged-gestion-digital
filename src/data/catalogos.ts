export const SEDES = ["Tegucigalpa", "San Pedro Sula", "La Ceiba"] as const;
export type Sede = (typeof SEDES)[number];

export const DEPARTAMENTOS = [
  "Atlántida",
  "Choluteca",
  "Colón",
  "Comayagua",
  "Copán",
  "Cortés",
  "El Paraíso",
  "Francisco Morazán",
  "Gracias a Dios",
  "Intibucá",
  "Islas de la Bahía",
  "La Paz",
  "Lempira",
  "Ocotepeque",
  "Olancho",
  "Santa Bárbara",
  "Valle",
  "Yoro",
] as const;

/** Código de identidad por departamento (primeros 4 dígitos). */
export const CODIGOS_DEPARTAMENTO: Record<string, string> = {
  Atlántida: "0101",
  Choluteca: "0601",
  Colón: "0201",
  Comayagua: "0301",
  Copán: "0401",
  Cortés: "0501",
  "El Paraíso": "0701",
  "Francisco Morazán": "0801",
  "Gracias a Dios": "0901",
  Intibucá: "1001",
  "Islas de la Bahía": "1101",
  "La Paz": "1201",
  Lempira: "1301",
  Ocotepeque: "1401",
  Olancho: "1501",
  "Santa Bárbara": "1601",
  Valle: "1701",
  Yoro: "1801",
};

export const MUNICIPIOS: Record<string, string[]> = {
  Atlántida: ["La Ceiba", "Tela", "Jutiapa"],
  Choluteca: ["Choluteca", "Marcovia", "El Triunfo"],
  Colón: ["Trujillo", "Tocoa", "Sonaguera"],
  Comayagua: ["Comayagua", "Siguatepeque", "La Libertad"],
  Copán: ["Santa Rosa de Copán", "Copán Ruinas", "La Entrada"],
  Cortés: ["San Pedro Sula", "Puerto Cortés", "Choloma", "Villanueva"],
  "El Paraíso": ["Yuscarán", "Danlí", "El Paraíso"],
  "Francisco Morazán": ["Tegucigalpa", "Comayagüela", "Talanga", "Valle de Ángeles"],
  "Gracias a Dios": ["Puerto Lempira", "Brus Laguna"],
  Intibucá: ["La Esperanza", "Jesús de Otoro", "Intibucá"],
  "Islas de la Bahía": ["Roatán", "Utila", "Guanaja"],
  "La Paz": ["La Paz", "Marcala", "Cane"],
  Lempira: ["Gracias", "Erandique", "La Unión"],
  Ocotepeque: ["Nueva Ocotepeque", "San Marcos", "Sinuapa"],
  Olancho: ["Juticalpa", "Catacamas", "Campamento"],
  "Santa Bárbara": ["Santa Bárbara", "Trinidad", "Quimistán"],
  Valle: ["Nacaome", "San Lorenzo", "Amapala"],
  Yoro: ["Yoro", "El Progreso", "Olanchito"],
};

/**
 * Centros de trabajo del afiliado. INPREMA cubre al magisterio, así que son
 * centros educativos y dependencias del sistema educativo, no secretarías
 * del Poder Ejecutivo.
 */
export const INSTITUCIONES = [
  "Secretaría de Educación",
  "Dirección Departamental de Educación",
  "Dirección Municipal de Educación",
  "Instituto Central Vicente Cáceres",
  "Escuela Normal Mixta Pedro Nufio",
  "Instituto Técnico Luis Bográn",
  "Centro de Educación Básica Ramón Rosa",
  "Centro de Educación Básica Dionisio de Herrera",
  "Jardín de Niños Froebel",
  "Universidad Pedagógica Nacional Francisco Morazán",
  "Colegio Privado Sagrado Corazón",
  "INPREMA",
] as const;

export const CARGOS = [
  "Docente de Educación Prebásica",
  "Docente de Educación Básica I y II Ciclo",
  "Docente de Educación Básica III Ciclo",
  "Docente de Educación Media",
  "Docente de Educación Especial",
  "Docente de Educación Física",
  "Docente de Educación de Jóvenes y Adultos",
  "Docente Universitario",
  "Director(a) de Centro Educativo",
  "Subdirector(a) de Centro Educativo",
  "Orientador(a) Educativo",
  "Supervisor(a) Escolar",
  "Coordinador(a) Departamental de Educación",
  "Bibliotecario(a) Escolar",
  "Auxiliar de Educación Prebásica",
] as const;

export const TIPOS_TRAMITE = [
  "Jubilación por Edad",
  "Jubilación por Años de Servicio",
  "Pensión por Invalidez",
  "Pensión por Sobrevivencia",
  "Devolución de Aportaciones",
  "Préstamo Personal",
  "Préstamo Hipotecario",
  "Auxilio Fúnebre",
  "Constancia de Afiliación",
  "Constancia de No Cotización",
  "Actualización de Beneficiarios",
  "Reintegro al Sistema",
] as const;

export const ROLES = [
  "Administrador del Sistema",
  "Jefe de Archivo",
  "Digitalizador",
  "Analista de Calidad",
  "Analista de Trámites",
  "Oficial de Ventanilla",
  "Auditor Interno",
  "Director Ejecutivo",
  "Consulta",
] as const;

export const ESTACIONES = [
  "Recepción",
  "Depuración",
  "Foliado",
  "Digitalización",
  "Indexación",
  "Control de Calidad",
  "Validación",
  "Archivo Final",
] as const;

/** Tiempo estándar por estación, en horas. */
export const TIEMPO_ESTANDAR_ESTACION: Record<string, number> = {
  Recepción: 4,
  Depuración: 8,
  Foliado: 12,
  Digitalización: 24,
  Indexación: 16,
  "Control de Calidad": 10,
  Validación: 6,
  "Archivo Final": 4,
};

export const TIPOS_DOCUMENTALES = [
  "Tarjeta de Identidad",
  "Constancia de Trabajo",
  "Acuerdo de Nombramiento",
  "Historial Salarial",
  "Partida de Nacimiento",
  "Acta de Matrimonio",
  "Dictamen Médico",
  "Constancia de Aportaciones",
  "Solicitud de Trámite",
  "Resolución Administrativa",
  "Fotografía Institucional",
  "Declaración Jurada",
] as const;

export const PARENTESCOS = [
  "Cónyuge",
  "Hijo(a)",
  "Madre",
  "Padre",
  "Hermano(a)",
  "Compañero(a) de hogar",
] as const;

export const CAUSALES_RECHAZO = [
  "Documentación incompleta",
  "No cumple años de servicio",
  "Identidad no coincide con RNP",
  "Aportaciones pendientes",
  "Dictamen médico desfavorable",
  "Solicitud duplicada",
] as const;

export const MODULOS = [
  "Afiliados",
  "Expedientes",
  "Trámites",
  "Digitalización",
  "Control de Calidad",
  "Archivo Físico",
  "Trazabilidad",
  "Reportes",
  "Auditoría",
  "Administración",
  "Ventanilla",
  "Seguridad",
] as const;
