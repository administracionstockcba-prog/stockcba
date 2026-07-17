// src/lib/clientes.ts
// ─────────────────────────────────────────────────────────────
//  Modelo y constantes compartidas del módulo de CLIENTES.
//  Lo usan el formulario público (/altacliente), el dashboard
//  (/clientes) y la ficha (/clientes/ficha).
// ─────────────────────────────────────────────────────────────

/** Tipo de solicitud que representa cada registro. */
export const CONDICIONES = ["ALTA", "BAJA", "MODIFICACION"] as const;
export type Condicion = (typeof CONDICIONES)[number];

/** Etiqueta legible de cada condición (para mostrar en la UI). */
export const CONDICION_LABEL: Record<Condicion, string> = {
  ALTA: "Alta",
  BAJA: "Baja",
  MODIFICACION: "Modificación",
};

// Opciones de los campos de selección fija.
export const DIAS_VENTA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const FRECUENCIAS = ["Semanal", "Quincenal", "Mensual", "Eventual"];
export const CONDICIONES_PAGO = [
  "Contado",
  "Cta. Cte. 7 días",
  "Cta. Cte. 15 días",
  "Cta. Cte. 30 días",
  "Cheque",
];
export const CONDICIONES_IMPOSITIVAS = [
  "Responsable Inscripto",
  "Monotributo",
  "Exento",
  "Consumidor Final",
];

export interface Cliente {
  id: string;
  condicion: Condicion;
  fecha: string | null;
  razon_social: string;
  /** Código de cliente que asigna administración (no lo cargan los vendedores). */
  codigo: string | null;
  domicilio_fiscal: string | null;
  domicilio_comercial: string | null;
  dia_venta: string | null;
  frecuencia_venta: string | null;
  condicion_pago: string | null;
  cuit: string | null;
  condicion_impositiva: string | null;
  contacto: string | null;
  localidad: string | null;
  vendedor: string | null;
  observaciones: string | null;
  cambio_razon_social: boolean;
  ok: boolean;
  created_at: string;
}

/** Tope de palabras del campo de observaciones. */
export const MAX_PALABRAS_OBS = 60;

/** Cuenta palabras (tokens separados por espacios). */
export function contarPalabras(s: string): number {
  const t = s.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Recorta el texto a un máximo de palabras, preservando los espacios. */
export function limitarPalabras(s: string, max: number): string {
  const tokens = s.split(/(\s+)/); // conserva los separadores
  let palabras = 0;
  let out = "";
  for (const tok of tokens) {
    const esPalabra = /\S/.test(tok);
    if (esPalabra) {
      if (palabras >= max) break;
      palabras++;
    }
    out += tok;
  }
  return out;
}

/** Campos editables de un cliente (todo menos id/created_at). */
export type ClienteEditable = Omit<Cliente, "id" | "created_at">;

/** Fecha YYYY-MM-DD → DD/MM/AAAA. Devuelve "—" si está vacía. */
export function fmtFecha(f: string | null): string {
  if (!f) return "—";
  const [y, m, d] = f.split("-");
  return d && m && y ? `${d}/${m}/${y}` : f;
}

/** ISO datetime → DD/MM/AAAA HH:MM (hora local). Devuelve "—" si está vacío. */
export function fmtFechaHora(dt: string | null): string {
  if (!dt) return "—";
  const d = new Date(dt);
  if (isNaN(d.getTime())) return dt;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/** Fecha local de hoy en formato YYYY-MM-DD (para <input type="date">). */
export function hoyISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

/** Valor mostrable: "—" cuando está vacío o nulo. */
export function val(x: string | null | undefined): string {
  return x && x.trim() ? x : "—";
}
