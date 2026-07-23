// src/lib/roles.ts
// ─────────────────────────────────────────────────────────────
//  ROLES Y RUTEO POR ROL
//  El login es un módulo aparte (no pertenece a "mayorista"). Tras
//  autenticar, cada rol aterriza en la vista que le corresponde.
//
//  Roles:
//    - superadmin    → acceso total al dashboard.
//    - administracion → dashboard, solo módulos de Solicitudes (Altas/Bajas/Modificaciones).
//    - deposito      → dashboard, solo Rechazos y Vencimientos.
//    - ventas        → dashboard, solo el módulo Ventas (vendedor/repartidor + mapa).
//
//  El detalle de qué módulos ve cada rol dentro de /dashboard vive en
//  src/lib/permisos.ts.
//
//  Para sumar un área nueva en el futuro:
//    1) Agregá el rol al array ROLES.
//    2) Mapealo a su ruta "home" en RUTA_POR_ROL.
//    3) Protegé la página con <AuthGate rolesPermitidos={[...]}>.
// ─────────────────────────────────────────────────────────────

export const ROLES = ["superadmin", "administracion", "deposito", "ventas"] as const;
export type Rol = (typeof ROLES)[number];

/** Ruta del módulo de login (única para toda la app). */
export const RUTA_LOGIN = "/login";

/**
 * Vista "home" de cada rol: a dónde se redirige al iniciar sesión.
 *   - superadmin    → dashboard.
 *   - administracion → dashboard.
 *   - deposito      → dashboard.
 *   - ventas        → dashboard.
 */
export const RUTA_POR_ROL: Record<Rol, string> = {
  superadmin: "/dashboard",
  administracion: "/dashboard",
  deposito: "/dashboard",
  ventas: "/dashboard",
};

/** Ruta destino para un rol. Si no está mapeado, vuelve al login. */
export function rutaParaRol(rol: Rol): string {
  return RUTA_POR_ROL[rol] ?? RUTA_LOGIN;
}
