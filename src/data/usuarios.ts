import type { Usuario } from "@/types/dominio";
import { crearGenerador, elegir, entero, restarHoras } from "./aleatorio";
import { ROLES, SEDES } from "./catalogos";
import { NOMBRES_USUARIOS } from "./nombres";

function correoDe(nombre: string): string {
  const partes = nombre.replace(/^[A-Za-zÁÉÍÓÚñ.]+\.\s*/, "").split(" ");
  const inicial = (partes[0] ?? "u")[0]?.toLowerCase() ?? "u";
  const apellido = (partes[partes.length - 1] ?? "usuario")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return `${inicial}${apellido}@injupem.gob.hn`;
}

export function generarUsuarios(): Usuario[] {
  const rng = crearGenerador(7301);
  return NOMBRES_USUARIOS.map((nombre, i) => {
    const rol = ROLES[i % ROLES.length] ?? "Consulta";
    const estado = i === 9 ? "bloqueado" : i === 10 ? "inactivo" : "activo";
    return {
      id: `USR-${String(i + 1).padStart(3, "0")}`,
      nombre,
      identidad: `0801-19${entero(rng, 70, 95)}-${String(entero(rng, 100, 99999)).padStart(5, "0")}`,
      correo: correoDe(nombre),
      rol,
      sede: elegir(rng, SEDES),
      estado,
      ultimoAcceso: restarHoras(entero(rng, 1, 240)),
      mfaActivo: i % 3 !== 2,
    } satisfies Usuario;
  });
}

export const USUARIOS: Usuario[] = generarUsuarios();

export const USUARIO_SESION: Usuario =
  USUARIOS[0] ??
  ({
    id: "USR-001",
    nombre: "Ing. Rodolfo Rodríguez Paz",
    identidad: "0801-1978-01234",
    correo: "rrodriguez@injupem.gob.hn",
    rol: "Administrador del Sistema",
    sede: "Tegucigalpa",
    estado: "activo",
    ultimoAcceso: new Date().toISOString(),
    mfaActivo: true,
  } satisfies Usuario);

export const NOMBRES_ANALISTAS = USUARIOS.slice(2, 9).map((u) => u.nombre);
