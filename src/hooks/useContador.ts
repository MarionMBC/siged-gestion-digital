import { useEffect, useState } from "react";

/** Anima un número desde 0 hasta el valor final (count-up). */
export function useContador(valorFinal: number, duracionMs = 900): number {
  const [valor, setValor] = useState(0);

  useEffect(() => {
    let cuadro = 0;
    const inicio = performance.now();

    const paso = (ahora: number) => {
      const progreso = Math.min((ahora - inicio) / duracionMs, 1);
      const suavizado = 1 - Math.pow(1 - progreso, 3);
      setValor(valorFinal * suavizado);
      if (progreso < 1) cuadro = requestAnimationFrame(paso);
    };

    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valorFinal, duracionMs]);

  return valor;
}
