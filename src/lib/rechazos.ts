// src/lib/rechazos.ts
// ─────────────────────────────────────────────────────────────
//  Modelo y constantes compartidas del módulo de RECHAZOS.
//  Lo usan el formulario de carga (/rechazoscarga, depósito) y
//  la vista "Rechazos" del dashboard de clientes (/clientes).
// ─────────────────────────────────────────────────────────────

export const CATEGORIAS_RECHAZO = ["BAT", "VARIOS"] as const;
export type CategoriaRechazo = (typeof CATEGORIAS_RECHAZO)[number];

export const MOTIVOS_RECHAZO = [
  "Sin dinero",
  "Cerrado",
  "No hizo pedido",
  "No estaba el pago en el momento",
  "Error preventa",
  "Error de Deposito",
  "Hurto / Robo",
];

export const REPARTIDORES = [
  "Daniel Cabrera",
  "Sebastian Brito",
  "Oscar Lasaga",
  "Claudio Onore",
  "Jorge Tassi",
  "Nicolas Gianinetti",
  "Enzo Rigotti",
  "Francisco Toloza",
  "Diego Musumeci",
  "Fernando Segura",
  "Nicolas Nuñez",
  "Carlos Toranzo",
];

export const VENDEDORES_RECHAZO = [
  "Galindo Pedro",
  "Fernando Castro",
  "Sanrame Joel",
  "Martinez Gustavo",
  "Tevez Claudio",
  "Tabera Nicolas",
  "Novarino Yohana",
  "Torres Federico",
  "Moreno Emiliano",
  "Gomez Lucas",
  "Mazzia Andres",
  "Ossman Nicolas",
  "Machado Eliana",
  "Escobar Nicolas",
  "Cofre Franco",
];

export interface Rechazo {
  id: string;
  created_at: string;
  codigo_cliente: string;
  razon_social: string;
  importe: number;
  motivo: string;
  categoria: CategoriaRechazo;
  repartidor: string;
  vendedor: string;
}

export type RechazoEditable = Omit<Rechazo, "id" | "created_at">;

/** Formatea un importe como pesos argentinos. */
export function fmtImporte(n: number): string {
  return n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}
