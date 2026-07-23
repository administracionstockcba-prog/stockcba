// src/lib/mapa.ts
// ─────────────────────────────────────────────────────────────
//  Datos para el mapa de clientes del módulo de Ventas. Misma
//  fuente que ventas.ts (public.vendedores_reparto), pero acá
//  solo importan los clientes ya geocodificados (lat/lon).
// ─────────────────────────────────────────────────────────────
import { supabaseClient } from "./supabaseClient";

export interface ClienteGeo {
  id_cliente: string;
  razon_social: string;
  domicilio: string | null;
  localidad: string | null;
  recorrido: string | null;
  vendedor: string | null;
  repartidor: string | null;
  lat: number;
  lon: number;
}

/** Todos los clientes del padrón que tienen coordenadas cargadas. */
export async function traerClientesGeo(): Promise<ClienteGeo[]> {
  const { data, error } = await supabaseClient
    .from("vendedores_reparto")
    .select("id_cliente, razon_social, domicilio, localidad, recorrido, vendedor, repartidor, lat, lon")
    .not("lat", "is", null)
    .not("lon", "is", null);

  if (error) {
    console.error("Error al traer clientes geocodificados:", error.message, error);
    return [];
  }
  return (data as ClienteGeo[]) ?? [];
}

/** Paleta fija para colorear markers por repartidor (se repite si hay más repartidores que colores). */
const PALETA = [
  "#e8622c", "#2c6de8", "#2ca85a", "#c02cb0", "#d4a017",
  "#1fa3a3", "#a33f1f", "#5b3fd4", "#d43f6b", "#3f9e3f",
  "#8a8a2c", "#2c8a8a", "#8a2c5e", "#5e8a2c", "#2c5e8a",
  "#b05c2c", "#6b2cb0", "#2cb06b", "#b02c6b", "#6bb02c",
];

/** Asigna un color estable a cada repartidor (mismo orden alfabético siempre). */
export function colorPorRepartidor(repartidores: string[]): Map<string, string> {
  const ordenados = [...repartidores].sort((a, b) => a.localeCompare(b));
  const mapa = new Map<string, string>();
  ordenados.forEach((r, i) => mapa.set(r, PALETA[i % PALETA.length]));
  return mapa;
}
