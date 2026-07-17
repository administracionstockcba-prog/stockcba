# Stock Distribuciones

Gestión de clientes de Stock Distribuciones. App Astro + React, deploy en Vercel.

## Rutas

- `/` → redirige a `/login`
- `/login` → login con Google vía Supabase; redirige a `/dashboard` según el rol
- `/dashboard` → panel interno (altas, bajas, modificaciones, rechazos, vencimientos)
- `/altacliente` → formulario público de alta de clientes
- `/clientes` → ficha de cliente (solo admin)
- `/auth/callback` → callback de OAuth de Supabase

## Desarrollo

```bash
npm install
npm run dev
```

## Variables de entorno

Copiá `.env.example` a `.env` y completá:

```
PUBLIC_SUPABASE_URL=...
PUBLIC_SUPABASE_ANON_KEY=...
```

> ⚠️ `PUBLIC_SUPABASE_ANON_KEY` debe ser la clave **anon** (pública) del proyecto.
> NUNCA pongas acá la `service_role`: cualquier variable con prefijo `PUBLIC_`
> queda incrustada en el JavaScript del navegador y sería visible para cualquiera.

En Vercel se configuran en **Settings → Environment Variables**.

## Modo demo

`src/lib/demo.ts` tiene `DEMO_MODE`. Cuando está en `true`, **omite el login con Google**
y entra con un email ficticio para mostrar las herramientas sin autenticarse.
Poné `DEMO_MODE = false` para exigir login real.
