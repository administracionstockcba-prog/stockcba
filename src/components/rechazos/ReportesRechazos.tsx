// src/components/rechazos/ReportesRechazos.tsx
// ─────────────────────────────────────────────────────────────
//  CONTENIDO DE REPORTES (gráficos de torta y barra, SVG puro,
//  sin librerías) sobre un conjunto de rechazos ya filtrado.
//  Se usa embebido en la página de reportes (ver ReportesView.tsx).
// ─────────────────────────────────────────────────────────────
import { useMemo, useState, type ReactElement } from "react";
import { fmtFechaHora } from "../../lib/clientes";
import { fmtImporte, type Rechazo } from "../../lib/rechazos";

interface Props {
  rechazos: Rechazo[];
}

const PALETA = ["#4E79A7", "#F28E2B", "#E15759", "#59A14F", "#B07AA1", "#EDC948", "#76B7B2", "#FF9DA7"];
const COLOR_OTROS = "#94A3B8";

function colorFor(g: Grupo, i: number): string {
  return g.label === "Otros" ? COLOR_OTROS : PALETA[i % PALETA.length];
}

function fillFor(g: Grupo, i: number): string {
  const c = colorFor(g, i);
  return `linear-gradient(90deg, color-mix(in srgb, ${c} 40%, white), ${c})`;
}

type Campo = "vendedor" | "repartidor" | "categoria" | "motivo";

const CAMPO_LABEL: Record<Campo, string> = {
  vendedor: "Vendedor",
  repartidor: "Repartidor",
  categoria: "Categoría",
  motivo: "Motivo",
};

const CAMPO_ICON: Record<Campo, () => ReactElement> = {
  vendedor: IconUser,
  repartidor: IconTruck,
  categoria: IconTag,
  motivo: IconMessage,
};

interface Grupo {
  label: string;
  cantidad: number;
  importe: number;
  keys: string[];
}

function agrupar(rechazos: Rechazo[], campo: Campo, topN = 8): Grupo[] {
  const mapa = new Map<string, Grupo>();
  for (const r of rechazos) {
    const key = r[campo] || "—";
    const g = mapa.get(key) ?? { label: key, cantidad: 0, importe: 0, keys: [key] };
    g.cantidad += 1;
    g.importe += r.importe;
    mapa.set(key, g);
  }
  const grupos = [...mapa.values()].sort((a, b) => b.cantidad - a.cantidad);
  if (grupos.length <= topN) return grupos;
  const top = grupos.slice(0, topN);
  const resto = grupos.slice(topN);
  const otros: Grupo = resto.reduce(
    (acc, g) => ({
      label: "Otros",
      cantidad: acc.cantidad + g.cantidad,
      importe: acc.importe + g.importe,
      keys: [...acc.keys, ...g.keys],
    }),
    { label: "Otros", cantidad: 0, importe: 0, keys: [] as string[] }
  );
  return [...top, otros];
}

interface Seleccion {
  campo: Campo;
  label: string;
  color: string;
  items: Rechazo[];
}

export default function ReportesRechazos({ rechazos }: Props) {
  const totalCantidad = rechazos.length;
  const totalImporte = useMemo(() => rechazos.reduce((s, r) => s + r.importe, 0), [rechazos]);
  const promedio = totalCantidad ? totalImporte / totalCantidad : 0;

  const porCategoria = useMemo(() => agrupar(rechazos, "categoria"), [rechazos]);
  const porVendedor = useMemo(() => agrupar(rechazos, "vendedor"), [rechazos]);
  const porRepartidor = useMemo(() => agrupar(rechazos, "repartidor"), [rechazos]);
  const porMotivo = useMemo(() => agrupar(rechazos, "motivo"), [rechazos]);

  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);

  function verDetalle(campo: Campo, grupo: Grupo, color: string) {
    const items = rechazos.filter((r) => grupo.keys.includes(r[campo] || "—"));
    setSeleccion({ campo, label: grupo.label, color, items });
  }

  return (
    <>
      <div className="rp-stats">
        <div className="rp-stat rp-stat--brand">
          <span className="rp-stat__ico"><IconReceipt /></span>
          <span className="rp-stat__v">{totalCantidad}</span>
          <span className="rp-stat__k">{totalCantidad === 1 ? "rechazo" : "rechazos"}</span>
        </div>
        <div className="rp-stat">
          <span className="rp-stat__ico"><IconWallet /></span>
          <span className="rp-stat__v">{fmtImporte(totalImporte)}</span>
          <span className="rp-stat__k">importe total</span>
        </div>
        <div className="rp-stat">
          <span className="rp-stat__ico"><IconTrend /></span>
          <span className="rp-stat__v">{fmtImporte(promedio)}</span>
          <span className="rp-stat__k">promedio por rechazo</span>
        </div>
      </div>

      {totalCantidad === 0 ? (
        <p className="rp-empty">No hay datos para graficar con los filtros actuales.</p>
      ) : (
        <div className="rp-grid">
          <div className="rp-card">
            <CardHead campo="categoria" grupos={porCategoria.length} />
            <PieChart data={porCategoria} onSelect={(g, c) => verDetalle("categoria", g, c)} />
          </div>
          <div className="rp-card">
            <CardHead campo="vendedor" grupos={porVendedor.length} />
            <BarChart data={porVendedor} onSelect={(g, c) => verDetalle("vendedor", g, c)} />
          </div>
          <div className="rp-card">
            <CardHead campo="repartidor" grupos={porRepartidor.length} />
            <BarChart data={porRepartidor} onSelect={(g, c) => verDetalle("repartidor", g, c)} />
          </div>
          <div className="rp-card">
            <CardHead campo="motivo" grupos={porMotivo.length} />
            <BarChart data={porMotivo} onSelect={(g, c) => verDetalle("motivo", g, c)} />
          </div>
        </div>
      )}

      {seleccion && (
        <DetalleModal seleccion={seleccion} onClose={() => setSeleccion(null)} />
      )}
    </>
  );
}

const CARD_TITLE: Record<Campo, string> = {
  categoria: "Por categoría",
  vendedor: "Por vendedor",
  repartidor: "Por repartidor",
  motivo: "Por motivo",
};

function CardHead({ campo, grupos }: { campo: Campo; grupos: number }) {
  const Ico = CAMPO_ICON[campo];
  return (
    <div className="rp-card__head">
      <span className="rp-card__ico"><Ico /></span>
      <h3 className="rp-card__h">{CARD_TITLE[campo]}</h3>
      <span className="rp-card__count">{grupos}</span>
    </div>
  );
}

function DetalleModal({ seleccion, onClose }: { seleccion: Seleccion; onClose: () => void }) {
  const { campo, label, color, items } = seleccion;
  const importeTotal = useMemo(() => items.reduce((s, r) => s + r.importe, 0), [items]);
  const Ico = CAMPO_ICON[campo];

  return (
    <div className="rp-overlay" onClick={onClose}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rp-head">
          <span className="rp-title__ico" style={{ background: `color-mix(in srgb, ${color} 18%, white)`, color }}>
            <Ico />
          </span>
          <div className="rp-title-wrap">
            <p className="rp-title__eyebrow">{CAMPO_LABEL[campo]}</p>
            <h2 className="rp-title">{label}</h2>
            <p className="rp-sub">
              {items.length} {items.length === 1 ? "rechazo" : "rechazos"} · {fmtImporte(importeTotal)}
            </p>
          </div>
          <button type="button" className="rp-close" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        {items.length === 0 ? (
          <p className="rp-empty">No hay rechazos para mostrar.</p>
        ) : (
          <ul className="rp-rows">
            {items.map((r) => (
              <li key={r.id} className="rp-row">
                <div className="rp-row__top">
                  <span className="rp-row__razon">{r.razon_social}</span>
                  <span className="rp-row__importe">{fmtImporte(r.importe)}</span>
                </div>
                <div className="rp-row__meta">
                  <span className="rp-tag">{r.motivo}</span>
                  <span className="rp-tag">{r.categoria}</span>
                  <span>{r.codigo_cliente}</span>
                  <span>{r.vendedor}</span>
                  <span>{r.repartidor}</span>
                  <span className="rp-row__fecha">{fmtFechaHora(r.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function PieChart({ data, onSelect }: { data: Grupo[]; onSelect: (g: Grupo, color: string) => void }) {
  const total = data.reduce((s, g) => s + g.cantidad, 0) || 1;
  let acumulado = 0;
  const stops = data.map((g, i) => {
    const desde = (acumulado / total) * 360;
    acumulado += g.cantidad;
    const hasta = (acumulado / total) * 360;
    return `${colorFor(g, i)} ${desde}deg ${hasta}deg`;
  });

  return (
    <div className="rp-pie-wrap">
      <div className="rp-pie" style={{ background: `conic-gradient(${stops.join(", ")})` }}>
        <div className="rp-pie__hole">
          <span>{total}</span>
        </div>
      </div>
      <ul className="rp-legend">
        {data.map((g, i) => (
          <li key={g.label}>
            <button type="button" className="rp-legend__item rp-legend__item--btn" onClick={() => onSelect(g, colorFor(g, i))}>
              <span className="rp-legend__dot" style={{ background: colorFor(g, i) }} />
              <span className="rp-legend__label">{g.label}</span>
              <span className="rp-legend__val">{g.cantidad} ({Math.round((g.cantidad / total) * 100)}%)</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ data, onSelect }: { data: Grupo[]; onSelect: (g: Grupo, color: string) => void }) {
  const max = Math.max(...data.map((g) => g.cantidad), 1);
  return (
    <ul className="rp-bars">
      {data.map((g, i) => (
        <li key={g.label}>
          <button type="button" className="rp-bar rp-bar--btn" onClick={() => onSelect(g, colorFor(g, i))}>
            <span className="rp-bar__label" title={g.label}>{g.label}</span>
            <div className="rp-bar__track">
              <div
                className="rp-bar__fill"
                style={{ width: `${(g.cantidad / max) * 100}%`, background: fillFor(g, i) }}
              />
            </div>
            <span className="rp-bar__val">{g.cantidad}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function IconReceipt() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Z" /><path d="M9 7h6M9 11h6M9 15h4" /></svg>;
}
function IconWallet() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="14" rx="2" /><path d="M2 10h20" /><circle cx="17" cy="15" r="1.2" fill="currentColor" stroke="none" /></svg>;
}
function IconTrend() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>;
}
function IconTag() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41 11 22 2 13V4a2 2 0 0 1 2-2h9l7.59 7.59a2 2 0 0 1 0 2.82Z" /><path d="M7 7h.01" /></svg>;
}
function IconUser() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
}
function IconTruck() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="7" width="13" height="10" rx="1" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="6" cy="19" r="1.6" /><circle cx="17" cy="19" r="1.6" /></svg>;
}
function IconMessage() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" /></svg>;
}
