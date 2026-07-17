// src/lib/demo.ts
// ─────────────────────────────────────────────────────────────
//  MODO DEMO (portfolio)
//  Cuando está en `true`, se desactiva el login con Google en las
//  áreas internas (admin, mayorista, reparto, vencimientos) para
//  poder mostrar las herramientas sin necesidad de autenticarse.
//
//  ⚠️  Poné DEMO_MODE = false para volver a exigir login real.
// ─────────────────────────────────────────────────────────────
export const DEMO_MODE = false;

// Email ficticio usado durante el demo, para habilitar la vista
// "interna" del portal mayorista sin autenticarse.
export const DEMO_EMAIL = "demo@stockdistribuciones.com";
