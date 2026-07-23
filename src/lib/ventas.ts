// src/lib/ventas.ts
// ─────────────────────────────────────────────────────────────
//  Módulo VENTAS: consulta de qué clientes comparte un vendedor
//  y un repartidor. La fuente es public.vendedores_reparto, el
//  padrón importado desde el Excel "vendedores y reparto" de la
//  distribuidora (ver supabase/vendedores_reparto.sql).
//
//  Convención de nombres (igual que en rechazos.ts): "repartidor"
//  es quien recorre la ruta físicamente, "vendedor" es quien toma
//  el pedido (preventista).
//
//  Los dos desplegables (Vendedor / Repartidor) se van filtrando
//  entre sí: al elegir uno, el otro solo ofrece las opciones con
//  las que realmente comparte clientes, según
//  public.vendedor_repartidor_combos (los pares reales del padrón).
// ─────────────────────────────────────────────────────────────
import { supabaseClient } from "./supabaseClient";

export interface ComboVendedorRepartidor {
  repartidor: string;
  vendedor: string;
}

export interface ClienteCompartido {
  id_cliente: string;
  razon_social: string;
  domicilio: string | null;
  localidad: string | null;
  recorrido: string | null;
}

/** Trae los pares (vendedor, repartidor) reales del padrón. */
export async function traerCombosVendedorRepartidor(): Promise<ComboVendedorRepartidor[]> {
  const { data, error } = await supabaseClient
    .from("vendedor_repartidor_combos")
    .select("repartidor, vendedor");

  if (error) {
    console.error("Error al traer combos vendedor-repartidor:", error.message, error);
    return [];
  }
  return (data as ComboVendedorRepartidor[]) ?? [];
}

/** Vendedores disponibles, opcionalmente acotados a los que comparten clientes con `repartidor`. */
export function vendedoresDisponibles(combos: ComboVendedorRepartidor[], repartidor: string): string[] {
  const filtrados = repartidor ? combos.filter((c) => c.repartidor === repartidor) : combos;
  return [...new Set(filtrados.map((c) => c.vendedor))].sort((a, b) => a.localeCompare(b));
}

/** Repartidores disponibles, opcionalmente acotados a los que comparten clientes con `vendedor`. */
export function repartidoresDisponibles(combos: ComboVendedorRepartidor[], vendedor: string): string[] {
  const filtrados = vendedor ? combos.filter((c) => c.vendedor === vendedor) : combos;
  return [...new Set(filtrados.map((c) => c.repartidor))].sort((a, b) => a.localeCompare(b));
}

/** Clientes que comparte un vendedor y un repartidor puntuales. */
export async function traerClientesCompartidos(par: ComboVendedorRepartidor): Promise<ClienteCompartido[]> {
  const { data, error } = await supabaseClient
    .from("vendedores_reparto")
    .select("id_cliente, razon_social, domicilio, localidad, recorrido")
    .eq("vendedor", par.vendedor)
    .eq("repartidor", par.repartidor)
    .order("razon_social");

  if (error) {
    console.error("Error al traer clientes compartidos:", error.message, error);
    return [];
  }
  return (data as ClienteCompartido[]) ?? [];
}
