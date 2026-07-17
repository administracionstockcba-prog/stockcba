# Stock Distribuciones — Portal Mayorista

Portal mayorista de Stock Distribuciones. App Astro + React, deploy en Vercel.

## Rutas

- `/` → redirige a `/mayorista`
- `/mayorista` → portal mayorista (login con Google vía Supabase)
- `/auth/callback` → callback de OAuth de Supabase

## Secciones del portal

Presupuesto, Consultar UxB, Imágenes de producto, Mapa de visitas, Lista de precios, Generador de flyer.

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

## Notas

- Las imágenes de productos se sirven desde Supabase Storage (`PUBLIC_SUPABASE_URL/storage/v1/object/public/Productos/articulos`).
- Leaflet (mapa de visitas) se carga vía CDN en `mayorista.astro` + paquete npm.
