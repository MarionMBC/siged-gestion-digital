/**
 * Generador de códigos QR real (no decorativo).
 *
 * Modo byte, nivel de corrección M, versiones 1 a 10 — suficiente para las
 * URL internas de SIGED (`https://…/documentos/doc-0001`). El código anterior
 * del sistema dibujaba una trama pseudoaleatoria: se veía como un QR pero no
 * era escaneable, con lo que las etiquetas impresas de caja y carpeta no
 * servían para nada.
 *
 * Referencia: ISO/IEC 18004. La información de formato y de versión se calcula
 * con BCH en lugar de transcribir tablas, que es donde suelen colarse erratas.
 */

const TOTAL_CODEWORDS = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const EC_POR_BLOQUE_M = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
/** [bloquesGrupo1, datosPorBloque1, bloquesGrupo2, datosPorBloque2] por versión. */
const BLOQUES_M: Array<[number, number, number, number]> = [
  [1, 16, 0, 0],
  [1, 28, 0, 0],
  [1, 44, 0, 0],
  [2, 32, 0, 0],
  [2, 43, 0, 0],
  [4, 27, 0, 0],
  [4, 31, 0, 0],
  [2, 38, 2, 39],
  [3, 36, 2, 37],
  [4, 43, 1, 44],
];
const ALINEACION: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// --- Aritmética en GF(256) -------------------------------------------------

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255]!;
})();

function multiplicar(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a]! + LOG[b]!]!;
}

function polinomioGenerador(grado: number): number[] {
  let poli = [1];
  for (let i = 0; i < grado; i += 1) {
    const siguiente = new Array<number>(poli.length + 1).fill(0);
    for (let j = 0; j < poli.length; j += 1) {
      siguiente[j] = (siguiente[j] ?? 0) ^ multiplicar(poli[j]!, EXP[i]!);
      siguiente[j + 1] = (siguiente[j + 1] ?? 0) ^ poli[j]!;
    }
    poli = siguiente;
  }
  // La construcción deja el término independiente en el índice 0; el resto del
  // algoritmo espera el coeficiente principal primero.
  return poli.reverse();
}

function correccion(datos: number[], cantidad: number): number[] {
  const generador = polinomioGenerador(cantidad);
  const residuo = new Array<number>(cantidad).fill(0);
  for (const byte of datos) {
    const factor = byte ^ residuo[0]!;
    residuo.shift();
    residuo.push(0);
    if (factor !== 0) {
      for (let i = 0; i < cantidad; i += 1) {
        residuo[i] = residuo[i]! ^ multiplicar(generador[i + 1]!, factor);
      }
    }
  }
  return residuo;
}

// --- BCH para formato y versión -------------------------------------------

function infoFormato(mascara: number): number {
  // Nivel M = 0b00, seguido de los 3 bits de máscara.
  const datos = (0b00 << 3) | mascara;
  let resto = datos << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if (resto & (1 << i)) resto ^= 0b10100110111 << (i - 10);
  }
  return ((datos << 10) | resto) ^ 0b101010000010010;
}

function infoVersion(version: number): number {
  let resto = version << 12;
  for (let i = 17; i >= 12; i -= 1) {
    if (resto & (1 << i)) resto ^= 0b1111100100101 << (i - 12);
  }
  return (version << 12) | resto;
}

// --- Construcción de la matriz --------------------------------------------

type Matriz = Array<Array<number | null>>;

function ponerPatrones(matriz: Matriz, version: number): boolean[][] {
  const n = matriz.length;
  const reservado = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));

  const buscador = (fila: number, columna: number) => {
    for (let f = -1; f <= 7; f += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const y = fila + f;
        const x = columna + c;
        if (y < 0 || y >= n || x < 0 || x >= n) continue;
        const borde = f === -1 || f === 7 || c === -1 || c === 7;
        const anillo = f === 0 || f === 6 || c === 0 || c === 6;
        const centro = f >= 2 && f <= 4 && c >= 2 && c <= 4;
        matriz[y]![x] = borde ? 0 : anillo || centro ? 1 : 0;
        reservado[y]![x] = true;
      }
    }
  };

  buscador(0, 0);
  buscador(0, n - 7);
  buscador(n - 7, 0);

  // Patrones de sincronización.
  for (let i = 8; i < n - 8; i += 1) {
    const valor = i % 2 === 0 ? 1 : 0;
    matriz[6]![i] = valor;
    matriz[i]![6] = valor;
    reservado[6]![i] = true;
    reservado[i]![6] = true;
  }

  // Patrones de alineación.
  const centros = ALINEACION[version - 1] ?? [];
  for (const fila of centros) {
    for (const columna of centros) {
      const enBuscador =
        (fila <= 8 && columna <= 8) ||
        (fila <= 8 && columna >= n - 9) ||
        (fila >= n - 9 && columna <= 8);
      if (enBuscador) continue;
      for (let f = -2; f <= 2; f += 1) {
        for (let c = -2; c <= 2; c += 1) {
          const anillo = Math.max(Math.abs(f), Math.abs(c));
          matriz[fila + f]![columna + c] = anillo === 1 ? 0 : 1;
          reservado[fila + f]![columna + c] = true;
        }
      }
    }
  }

  // Módulo oscuro fijo y reserva de la información de formato.
  matriz[n - 8]![8] = 1;
  reservado[n - 8]![8] = true;
  for (let i = 0; i < 9; i += 1) {
    if (!reservado[8]![i]) {
      matriz[8]![i] = 0;
      reservado[8]![i] = true;
    }
    if (!reservado[i]![8]) {
      matriz[i]![8] = 0;
      reservado[i]![8] = true;
    }
  }
  // Segunda copia del formato: 8 módulos en la fila 8 (columnas n-8..n-1) y 8
  // en la columna 8 (filas n-8..n-1, incluido el módulo oscuro fijo).
  for (let i = 0; i < 8; i += 1) {
    reservado[8]![n - 1 - i] = true;
    reservado[n - 1 - i]![8] = true;
  }

  // Información de versión (versiones 7 en adelante).
  if (version >= 7) {
    const bits = infoVersion(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = (bits >> i) & 1;
      const fila = Math.floor(i / 3);
      const columna = n - 11 + (i % 3);
      matriz[fila]![columna] = bit;
      matriz[columna]![fila] = bit;
      reservado[fila]![columna] = true;
      reservado[columna]![fila] = true;
    }
  }

  return reservado;
}

function colocarDatos(matriz: Matriz, reservado: boolean[][], datos: number[]): void {
  const n = matriz.length;
  let bit = 0;
  const total = datos.length * 8;

  let columna = n - 1;
  let haciaArriba = true;
  while (columna > 0) {
    // La columna 6 es de sincronización: el par salta a la 5.
    if (columna === 6) columna = 5;
    for (let paso = 0; paso < n; paso += 1) {
      const fila = haciaArriba ? n - 1 - paso : paso;
      for (let desplazamiento = 0; desplazamiento < 2; desplazamiento += 1) {
        const c = columna - desplazamiento;
        if (reservado[fila]![c]) continue;
        let valor = 0;
        if (bit < total) {
          valor = (datos[bit >> 3]! >> (7 - (bit & 7))) & 1;
        }
        matriz[fila]![c] = valor;
        bit += 1;
      }
    }
    haciaArriba = !haciaArriba;
    columna -= 2;
  }
}

function condicionMascara(mascara: number, fila: number, columna: number): boolean {
  switch (mascara) {
    case 0:
      return (fila + columna) % 2 === 0;
    case 1:
      return fila % 2 === 0;
    case 2:
      return columna % 3 === 0;
    case 3:
      return (fila + columna) % 3 === 0;
    case 4:
      return (Math.floor(fila / 2) + Math.floor(columna / 3)) % 2 === 0;
    case 5:
      return ((fila * columna) % 2) + ((fila * columna) % 3) === 0;
    case 6:
      return (((fila * columna) % 2) + ((fila * columna) % 3)) % 2 === 0;
    default:
      return (((fila + columna) % 2) + ((fila * columna) % 3)) % 2 === 0;
  }
}

function penalizacion(matriz: number[][]): number {
  const n = matriz.length;
  let total = 0;

  const contarLineas = (obtener: (a: number, b: number) => number) => {
    for (let a = 0; a < n; a += 1) {
      let repetidos = 1;
      for (let b = 1; b < n; b += 1) {
        if (obtener(a, b) === obtener(a, b - 1)) {
          repetidos += 1;
        } else {
          if (repetidos >= 5) total += 3 + (repetidos - 5);
          repetidos = 1;
        }
      }
      if (repetidos >= 5) total += 3 + (repetidos - 5);
    }
  };
  contarLineas((f, c) => matriz[f]![c]!);
  contarLineas((c, f) => matriz[f]![c]!);

  for (let f = 0; f < n - 1; f += 1) {
    for (let c = 0; c < n - 1; c += 1) {
      const v = matriz[f]![c]!;
      if (v === matriz[f]![c + 1] && v === matriz[f + 1]![c] && v === matriz[f + 1]![c + 1]) {
        total += 3;
      }
    }
  }

  const patron = [1, 0, 1, 1, 1, 0, 1];
  const coincide = (obtener: (i: number) => number, inicio: number) => {
    for (let i = 0; i < 7; i += 1) if (obtener(inicio + i) !== patron[i]) return false;
    return true;
  };
  for (let f = 0; f < n; f += 1) {
    for (let c = 0; c + 7 <= n; c += 1) {
      if (coincide((i) => matriz[f]![i]!, c)) total += 40;
      if (coincide((i) => matriz[i]![f]!, c)) total += 40;
    }
  }

  let oscuros = 0;
  for (let f = 0; f < n; f += 1) for (let c = 0; c < n; c += 1) oscuros += matriz[f]![c]!;
  const porcentaje = (oscuros * 100) / (n * n);
  total += Math.floor(Math.abs(porcentaje - 50) / 5) * 10;

  return total;
}

/** Devuelve la matriz de módulos (true = oscuro) para el texto dado. */
export function generarQr(texto: string, mascaraForzada?: number): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(texto));

  // Versión mínima que admite la carga.
  let version = 0;
  for (let v = 1; v <= 10; v += 1) {
    const [b1, d1, b2, d2] = BLOQUES_M[v - 1]!;
    const capacidadBytes = b1 * d1 + b2 * d2;
    const cabecera = 4 + (v <= 9 ? 8 : 16);
    if (bytes.length * 8 + cabecera <= capacidadBytes * 8) {
      version = v;
      break;
    }
  }
  if (version === 0) throw new Error("El contenido excede la capacidad de un QR versión 10.");

  const [b1, d1, b2, d2] = BLOQUES_M[version - 1]!;
  const totalDatos = b1 * d1 + b2 * d2;
  const bitsLongitud = version <= 9 ? 8 : 16;

  // Flujo de bits: modo byte + longitud + datos + terminador.
  const bits: number[] = [];
  const empujar = (valor: number, cantidad: number) => {
    for (let i = cantidad - 1; i >= 0; i -= 1) bits.push((valor >> i) & 1);
  };
  empujar(0b0100, 4);
  empujar(bytes.length, bitsLongitud);
  for (const byte of bytes) empujar(byte, 8);
  for (let i = 0; i < 4 && bits.length < totalDatos * 8; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j]!;
    codewords.push(byte);
  }
  const relleno = [0xec, 0x11];
  let indiceRelleno = 0;
  while (codewords.length < totalDatos) {
    codewords.push(relleno[indiceRelleno % 2]!);
    indiceRelleno += 1;
  }

  // Reparto en bloques + corrección de errores.
  const bloquesDatos: number[][] = [];
  const bloquesEc: number[][] = [];
  let cursor = 0;
  const ecPorBloque = EC_POR_BLOQUE_M[version - 1]!;
  for (let i = 0; i < b1; i += 1) {
    const bloque = codewords.slice(cursor, cursor + d1);
    cursor += d1;
    bloquesDatos.push(bloque);
    bloquesEc.push(correccion(bloque, ecPorBloque));
  }
  for (let i = 0; i < b2; i += 1) {
    const bloque = codewords.slice(cursor, cursor + d2);
    cursor += d2;
    bloquesDatos.push(bloque);
    bloquesEc.push(correccion(bloque, ecPorBloque));
  }

  const entrelazado: number[] = [];
  const maxDatos = Math.max(d1, d2);
  for (let i = 0; i < maxDatos; i += 1) {
    for (const bloque of bloquesDatos) if (i < bloque.length) entrelazado.push(bloque[i]!);
  }
  for (let i = 0; i < ecPorBloque; i += 1) {
    for (const bloque of bloquesEc) entrelazado.push(bloque[i]!);
  }

  const n = version * 4 + 17;
  let mejor: number[][] | undefined;
  let mejorPuntaje = Infinity;
  let mejorMascara = 0;

  for (let mascara = 0; mascara < 8; mascara += 1) {
    if (mascaraForzada !== undefined && mascara !== mascaraForzada) continue;
    const matriz: Matriz = Array.from({ length: n }, () => new Array<number | null>(n).fill(null));
    const reservado = ponerPatrones(matriz, version);
    colocarDatos(matriz, reservado, entrelazado);

    const aplicada = matriz.map((fila, f) =>
      fila.map((valor, c) =>
        reservado[f]![c] ? (valor ?? 0) : (valor ?? 0) ^ (condicionMascara(mascara, f, c) ? 1 : 0),
      ),
    );

    // Información de formato correspondiente a esta máscara.
    // Copia 1: bits 0..7 por la columna 8 (de arriba abajo), bits 8..14 por la
    // fila 8 (de derecha a izquierda). Copia 2: bits 0..7 por la fila 8 desde
    // la derecha, bits 8..14 por la columna 8 desde abajo.
    const formato = infoFormato(mascara);
    const bitFormato = (i: number) => (formato >> i) & 1;
    for (let i = 0; i <= 5; i += 1) aplicada[i]![8] = bitFormato(i);
    aplicada[7]![8] = bitFormato(6);
    aplicada[8]![8] = bitFormato(7);
    aplicada[8]![7] = bitFormato(8);
    for (let i = 9; i <= 14; i += 1) aplicada[8]![14 - i] = bitFormato(i);
    for (let i = 0; i <= 7; i += 1) aplicada[8]![n - 1 - i] = bitFormato(i);
    for (let i = 8; i <= 14; i += 1) aplicada[n - 15 + i]![8] = bitFormato(i);
    aplicada[n - 8]![8] = 1;

    const puntaje = penalizacion(aplicada);
    if (puntaje < mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = aplicada;
      mejorMascara = mascara;
    }
  }

  void mejorMascara;
  return (mejor ?? []).map((fila) => fila.map((v) => v === 1));
}
