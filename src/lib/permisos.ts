// src/lib/permisos.ts
// ─────────────────────────────────────────────────────────────
//  PERMISOS POR MÓDULO dentro de /dashboard.
//  Cada módulo es una sección del sidebar unificado. Un rol puede
//  entrar al dashboard (ver AuthGate) pero no tener acceso a todos
//  sus módulos: los que no le corresponden se muestran difuminados
//  con el cartel "No tienes acceso a esta información".
// ─────────────────────────────────────────────────────────────
import type { Rol } from "./roles";

export const MODULOS = ["ALTA", "BAJA", "MODIFICACION", "RECHAZOS", "VENCIMIENTOS", "VENTAS"] as const;
export type Modulo = (typeof MODULOS)[number];

/** Módulos visibles/operables por rol. */
export const MODULOS_POR_ROL: Record<Rol, Modulo[]> = {
  superadmin: ["ALTA", "BAJA", "MODIFICACION", "RECHAZOS", "VENCIMIENTOS", "VENTAS"],
  administracion: ["ALTA", "BAJA", "MODIFICACION", "RECHAZOS", "VENTAS"],
  deposito: ["RECHAZOS", "VENCIMIENTOS"],
  ventas: ["RECHAZOS", "VENCIMIENTOS", "VENTAS"],
};

export function tieneAcceso(rol: Rol, modulo: Modulo): boolean {
  return MODULOS_POR_ROL[rol]?.includes(modulo) ?? false;
}
