// src/components/rechazos/ReportesRechazos.tsx
// ─────────────────────────────────────────────────────────────
//  MODAL DE REPORTES de la vista Rechazos. Gráficos de torta y
//  barra (SVG puro, sin librerías) sobre el conjunto de rechazos
//  ya filtrado en RechazosView (respeta vendedor/repartidor/
//  categoría/fecha aplicados).
// ─────────────────────────────────────────────────────────────
import { useMemo } from "react";
import { fmtImporte, type Rechazo } from "../../lib/rechazos";

interface Props {
  rechazos: Rechazo[];
  onClose: () => void;
}

const PALETA = ["#E8590C", "#2563EB", "#059669", "#D97706", "#7C3AED", "#DB2777", "#0891B2", "#65A30D"];

interface Grupo {
  label: string;
  cantidad: number;
  importe: number;
}

function agrupar(rechazos: Rechazo[], campo: "vendedor" | "repartidor" | "categoria" | "motivo", topN = 8): Grupo[] {
  const mapa = new Map<string, Grupo>();
  for (const r of rechazos) {
    const key = r[campo] || "—";
    const g = mapa.get(key) ?? { label: key, cantidad: 0, importe: 0 };
    g.cantidad += 1;
    g.importe += r.importe;
    mapa.set(key, g);
  }
  const grupos = [...mapa.values()].sort((a, b) => b.cantidad - a.cantidad);
  if (grupos.length <= topN) return grupos;
  const top = grupos.slice(0, topN);
  const resto = grupos.slice(topN);
  const otros: Grupo = resto.reduce(
    (acc, g) => ({ label: "Otros", cantidad: acc.cantidad + g.cantidad, importe: acc.importe + g.importe }),
    { label: "Otros", cantidad: 0, importe: 0 }
  );
  return [...top, otros];
}

export default function ReportesRechazos({ rechazos, onClose }: Props) {
  const totalCantidad = rechazos.length;
  const totalImporte = useMemo(() => rechazos.reduce((s, r) => s + r.importe, 0), [rechazos]);

  const porCategoria = useMemo(() => agrupar(rechazos, "categoria"), [rechazos]);
  const porVendedor = useMemo(() => agrupar(rechazos, "vendedor"), [rechazos]);
  const porRepartidor = useMemo(() => agrupar(rechazos, "repartidor"), [rechazos]);
  const porMotivo = useMemo(() => agrupar(rechazos, "motivo"), [rechazos]);

  return (
    <div className="rp-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rp-head">
          <div>
            <h2 className="rp-title">Reportes de rechazos</h2>
            <p className="rp-sub">Según los filtros aplicados en la lista.</p>
          </div>
          <button type="button" className="rp-close" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        <div className="rp-stats">
          <div className="rp-stat">
            <span className="rp-stat__v">{totalCantidad}</span>
            <span className="rp-stat__k">{totalCantidad === 1 ? "rechazo" : "rechazos"}</span>
          </div>
          <div className="rp-stat">
            <span className="rp-stat__v">{fmtImporte(totalImporte)}</span>
            <span className="rp-stat__k">importe total</span>
          </div>
        </div>

        {totalCantidad === 0 ? (
          <p className="rp-empty">No hay datos para graficar con los filtros actuales.</p>
        ) : (
          <div className="rp-grid">
            <div className="rp-card">
              <h3 className="rp-card__h">Por categoría</h3>
              <PieChart data={porCategoria} />
            </div>
            <div className="rp-card">
              <h3 className="rp-card__h">Por vendedor</h3>
              <BarChart data={porVendedor} />
            </div>
            <div className="rp-card">
              <h3 className="rp-card__h">Por repartidor</h3>
              <BarChart data={porRepartidor} />
            </div>
            <div className="rp-card">
              <h3 className="rp-card__h">Por motivo</h3>
              <BarChart data={porMotivo} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PieChart({ data }: { data: Grupo[] }) {
  const total = data.reduce((s, g) => s + g.cantidad, 0) || 1;
  let acumulado = 0;
  const stops = data.map((g, i) => {
    const desde = (acumulado / total) * 360;
    acumulado += g.cantidad;
    const hasta = (acumulado / total) * 360;
    return `${PALETA[i % PALETA.length]} ${desde}deg ${hasta}deg`;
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
          <li key={g.label} className="rp-legend__item">
            <span className="rp-legend__dot" style={{ background: PALETA[i % PALETA.length] }} />
            <span className="rp-legend__label">{g.label}</span>
            <span className="rp-legend__val">{g.cantidad} ({Math.round((g.cantidad / total) * 100)}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ data }: { data: Grupo[] }) {
  const max = Math.max(...data.map((g) => g.cantidad), 1);
  return (
    <ul className="rp-bars">
      {data.map((g, i) => (
        <li key={g.label} className="rp-bar">
          <span className="rp-bar__label" title={g.label}>{g.label}</span>
          <div className="rp-bar__track">
            <div
              className="rp-bar__fill"
              style={{ width: `${(g.cantidad / max) * 100}%`, background: PALETA[i % PALETA.length] }}
            />
          </div>
          <span className="rp-bar__val">{g.cantidad}</span>
        </li>
      ))}
    </ul>
  );
}
