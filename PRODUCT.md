# Product

## Register

product

## Users

Equipo interno de **Stock Distribuciones** (distribuidora mayorista). Dos roles:
- **Vendedores**: usan el portal mayorista (presupuestos, lista de precios, mapa de visitas) y cargan altas de clientes desde el celular, muchas veces en la calle.
- **Administración**: revisa y gestiona las altas/bajas/modificaciones de clientes desde un dashboard, principalmente en escritorio pero también desde el teléfono.

El contexto típico es de uso frecuente y prolongado durante la jornada laboral: cargar datos rápido, encontrarlos rápido, no pelear con la interfaz.

## Product Purpose

Centralizar la gestión de clientes de la distribuidora: un formulario público de alta (`/altacliente`) que cualquiera con el link completa desde el celular, y un dashboard solo-admin (`/clientes`) donde administración ve, filtra y edita esas solicitudes separadas por condición (alta, baja, modificación). El éxito es que administración procese una solicitud sin fricción: encontrarla, abrir su ficha, actualizar o eliminar.

## Brand Personality

Eficiente, clara, directa. Tres palabras: **rápida, legible, confiable**. La interfaz no busca impresionar; busca que el dato se cargue y se lea sin esfuerzo. Acento de marca naranja (Stock Distribuciones) sobre fondos claros y neutros.

## Anti-references

- Software empresarial denso y gris de los 2000 (tablas apretadas, sin aire, sin jerarquía).
- Dashboards "SaaS genéricos" con tarjetas-métrica enormes con gradientes y números gigantes que no aportan.
- Gris claro sobre fondo cremita: ilegible tras horas de uso.

## Design Principles

1. **El dato manda.** La jerarquía visual sirve a leer y cargar información, no a decorar.
2. **Mobile-first de verdad.** Si funciona cómodo en un teléfono en la calle, funciona en cualquier lado. Targets táctiles generosos.
3. **Una acción primaria por pantalla.** En el form, guardar; en la ficha, actualizar. El resto queda secundario y claro.
4. **Contraste sin excusas.** Texto siempre legible; nada de gris tenue por "elegancia".
5. **Naranja con criterio.** El color de marca marca acciones y estado, no inunda la pantalla.

## Accessibility & Inclusion

- Contraste alto: cuerpo de texto ≥ 4.5:1; nada de gris claro sobre fondos tintados.
- Mobile-first estricto: targets táctiles ≥ 44px, inputs de 16px para evitar el zoom de iOS.
- `prefers-reduced-motion` respetado en toda animación.
- Sin requisitos WCAG formales más allá de buenas prácticas, pero la legibilidad prolongada es prioridad explícita.
