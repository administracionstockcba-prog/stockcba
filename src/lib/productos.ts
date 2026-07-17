// src/lib/productos.ts
// Tipos y helpers del módulo Vencimientos (tabla `productos`).

export interface Producto {
  codigo: number;
  descripcion: string;
  vencimiento: string | null; // date (YYYY-MM-DD)
  stock: number | null;
}

export type EstadoVencimiento = "vencido" | "rojo" | "naranja" | "verde";

/** Días entre hoy y la fecha de vencimiento (negativo si ya venció). */
export function diasParaVencer(fecha: string): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const venc = new Date(fecha + "T00:00:00");
  return Math.round((venc.getTime() - hoy.getTime()) / 86_400_000);
}

export function estadoVencimiento(dias: number): EstadoVencimiento {
  if (dias < 0) return "vencido";
  if (dias < 30) return "rojo";
  if (dias <= 60) return "naranja";
  return "verde";
}

/** Texto legible de días restantes/transcurridos: "Vence en 12 días", "Vence hoy", "Vencido hace 3 días". */
export function labelDias(dias: number): string {
  if (dias < 0) {
    const t = Math.abs(dias);
    return `Vencido hace ${t} día${t === 1 ? "" : "s"}`;
  }
  if (dias === 0) return "Vence hoy";
  return `Vence en ${dias} día${dias === 1 ? "" : "s"}`;
}

export function fmtFecha(fecha: string): string {
  const [y, m, d] = fecha.split("-");
  return `${d}/${m}/${y}`;
}
