// src/components/vencimientos/VerVencimientosView.tsx
// Dashboard de solo lectura: productos con vencimiento cargado, ordenados
// por fecha más próxima y coloreados según días restantes. Permite
// seleccionar hasta 10 productos y exportarlos como imagen.
import { useEffect, useMemo, useState } from "react";
import { toPng } from "html-to-image";
import { supabaseClient } from "../../lib/supabaseClient";
import {
  diasParaVencer,
  estadoVencimiento,
  fmtFecha,
  labelDias,
  type Producto,
} from "../../lib/productos";

const LIMITE_SELECCION = 10;

export default function VerVencimientosView() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [soloUrgentes, setSoloUrgentes] = useState(false);

  const [seleccionando, setSeleccionando] = useState(false);
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set());
  const [exportando, setExportando] = useState(false);

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setLoading(true);
    const { data, error: err } = await supabaseClient
      .from("productos")
      .select("codigo, descripcion, vencimiento, stock")
      .not("vencimiento", "is", null)
      .order("vencimiento", { ascending: true });

    if (err) {
      console.error("Error al traer productos:", err.message, err);
      setError("No se pudieron cargar los vencimientos.");
    } else {
      setProductos((data as Producto[]) ?? []);
    }
    setLoading(false);
  }

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    return productos.filter((p) => {
      if (t && !p.descripcion.toLowerCase().includes(t) && !String(p.codigo).includes(t)) return false;
      if (soloUrgentes && diasParaVencer(p.vencimiento!) >= 30) return false;
      return true;
    });
  }, [productos, q, soloUrgentes]);

  const conteoUrgentes = useMemo(
    () => productos.filter((p) => diasParaVencer(p.vencimiento!) < 30).length,
    [productos]
  );

  function toggleSeleccionar() {
    setSeleccionando((v) => !v);
    setSeleccionados(new Set());
  }

  function toggleProducto(codigo: number) {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      if (next.has(codigo)) {
        next.delete(codigo);
      } else {
        if (next.size >= LIMITE_SELECCION) return prev;
        next.add(codigo);
      }
      return next;
    });
  }

  async function exportarImagen() {
    const nodo = document.getElementById("venc-export");
    if (!nodo || seleccionados.size === 0) return;
    setExportando(true);
    try {
      const dataUrl = await toPng(nodo, { backgroundColor: "#ffffff", pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `vencimientos-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Error al exportar imagen:", e);
      window.alert("No se pudo exportar la imagen. Intentá de nuevo.");
    } finally {
      setExportando(false);
    }
  }

  const seleccionadosProductos = productos.filter((p) => seleccionados.has(p.codigo));

  return (
    <>
      <div className="venc-header">
        <h1 className="venc-header__title">Vencimientos</h1>
        <label className="venc-searchbar">
          <span className="venc-searchbar__ico"><IconSearch /></span>
          <input
            type="search"
            placeholder="Buscar productos"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>

        <div className="venc-toolbar-row">
          <div className="venc-chips">
            <ChipEstado label={`Menos de 30 días (${conteoUrgentes})`} activo={soloUrgentes} onClick={() => setSoloUrgentes((v) => !v)} />
          </div>

          <div className="venc-toolbar-row__actions">
            <button type="button" className="venc-action-btn" onClick={cargar}>
              <IconRefresh /> Actualizar
            </button>
            <button
              type="button"
              className={`venc-action-btn venc-action-btn--select${seleccionando ? " venc-action-btn--activo" : ""}`}
              onClick={toggleSeleccionar}
            >
              <IconGrid /> {seleccionando ? "Cancelar selección" : "Seleccionar"}
            </button>
          </div>
        </div>
      </div>

      <div className="content-body">

        {seleccionando && (
          <div className="venc-selbar">
            <span>{seleccionados.size} / {LIMITE_SELECCION} seleccionados</span>
            <button
              type="button"
              className="btn btn--primary btn--md"
              disabled={seleccionados.size === 0 || exportando}
              onClick={exportarImagen}
            >
              {exportando ? "Exportando…" : "Exportar imagen"}
            </button>
          </div>
        )}

        {loading && productos.length === 0 && (
          <div className="skel-list" aria-hidden>
            <div className="skel" /><div className="skel" /><div className="skel" />
          </div>
        )}

        {!loading && error && <div className="empty">{error}</div>}

        {!loading && !error && filtrados.length === 0 && (
          <div className="empty">
            <p className="empty__big">
              {productos.length === 0 ? "No hay vencimientos cargados todavía" : "Sin resultados"}
            </p>
            <p>
              {productos.length === 0
                ? "Los productos cargados desde ABM Vencimientos aparecerán acá."
                : "Probá con otro término de búsqueda o filtro."}
            </p>
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <>
            {/* MÓVIL: tarjetas */}
            <div className="cards">
              {filtrados.map((p) => (
                <FilaProducto
                  key={p.codigo}
                  producto={p}
                  vista="card"
                  seleccionando={seleccionando}
                  seleccionado={seleccionados.has(p.codigo)}
                  onToggle={() => toggleProducto(p.codigo)}
                />
              ))}
            </div>

            {/* ESCRITORIO: tabla */}
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {seleccionando && <th></th>}
                    <th>Código</th>
                    <th>Descripción</th>
                    <th>Stock</th>
                    <th>Vencimiento</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => (
                    <FilaProducto
                      key={p.codigo}
                      producto={p}
                      vista="fila"
                      seleccionando={seleccionando}
                      seleccionado={seleccionados.has(p.codigo)}
                      onToggle={() => toggleProducto(p.codigo)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Contenedor oculto usado para exportar la imagen de los seleccionados */}
      {seleccionando && seleccionadosProductos.length > 0 && (
        <div className="venc-export-offscreen">
          <div id="venc-export" className="venc-export">
            <div className="venc-export__head">
              <h2 className="venc-export__title">Lista de vencimientos</h2>
              <span className="venc-export__fecha">{fmtFecha(new Date().toISOString().slice(0, 10))}</span>
            </div>
            <table className="venc-export__table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>Stock</th>
                  <th>Vencimiento</th>
                </tr>
              </thead>
              <tbody>
                {seleccionadosProductos.map((p) => {
                  const dias = diasParaVencer(p.vencimiento!);
                  const estado = estadoVencimiento(dias);
                  return (
                    <tr key={p.codigo} className={`venc-export__row venc-export__row--${estado}`}>
                      <td>{p.codigo}</td>
                      <td>{p.descripcion}{estado === "vencido" && <span className="venc-alert">⚠ Vencido</span>}</td>
                      <td>{p.stock ?? "—"}</td>
                      <td>
                        <div className="venc-export__fecha-venc">{fmtFecha(p.vencimiento!)}</div>
                        <div className="venc-export__dias">{labelDias(dias)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function ChipEstado({ label, activo, onClick }: { label: string; activo: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`venc-chip${activo ? " venc-chip--activo" : ""}`} onClick={onClick}>
      <span className="venc-chip__dot" /> {label}
    </button>
  );
}

function FilaProducto({
  producto,
  vista,
  seleccionando,
  seleccionado,
  onToggle,
}: {
  producto: Producto;
  vista: "card" | "fila";
  seleccionando: boolean;
  seleccionado: boolean;
  onToggle: () => void;
}) {
  const dias = diasParaVencer(producto.vencimiento!);
  const estado = estadoVencimiento(dias);

  if (vista === "fila") {
    return (
      <tr className={`venc-tr venc-tr--${estado}${seleccionado ? " tr--sel" : ""}`}>
        {seleccionando && (
          <td>
            <input type="checkbox" checked={seleccionado} onChange={onToggle} />
          </td>
        )}
        <td>{producto.codigo}</td>
        <td className="t-razon">
          {producto.descripcion}
          {estado === "vencido" && <span className="venc-alert">⚠ Vencido</span>}
        </td>
        <td>{producto.stock ?? "—"}</td>
        <td>
          <span className={`venc-fecha venc-fecha--${estado}`}>{fmtFecha(producto.vencimiento!)}</span>
          <div className={`venc-dias venc-dias--${estado}`}>{labelDias(dias)}</div>
        </td>
      </tr>
    );
  }

  return (
    <article
      className={`ccard venc-card venc-card--${estado}${seleccionado ? " ccard--sel" : ""}`}
      onClick={seleccionando ? onToggle : undefined}
    >
      {estado === "vencido" && <span className="venc-alert">⚠ Producto vencido</span>}
      <div className="ccard__top">
        <div>
          <div className="ccard__razon">{producto.descripcion}</div>
          <div className="ccard__meta">Código {producto.codigo}</div>
        </div>
        <div>
          <span className={`venc-fecha venc-fecha--${estado}`}>{fmtFecha(producto.vencimiento!)}</span>
          <div className={`venc-dias venc-dias--${estado}`}>{labelDias(dias)}</div>
        </div>
      </div>
      <div className="ccard__rows">
        <div className="ccard__row">
          <span className="ccard__k">Stock</span>
          <span className="ccard__v">{producto.stock ?? "—"}</span>
        </div>
      </div>
      {seleccionando && (
        <label className="venc-check-inline">
          <input type="checkbox" checked={seleccionado} onChange={onToggle} onClick={(e) => e.stopPropagation()} />
          Seleccionar
        </label>
      )}
    </article>
  );
}

function IconSearch() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
function IconRefresh() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></svg>;
}
function IconGrid() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
}
