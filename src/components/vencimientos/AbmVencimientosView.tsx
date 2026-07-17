// src/components/vencimientos/AbmVencimientosView.tsx
// Alta/baja/modificación de vencimientos: busca un producto existente
// por código o descripción y permite editar/limpiar su stock y vencimiento.
import { useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import type { Producto } from "../../lib/productos";
import SearchProducto from "./SearchProducto";

export default function AbmVencimientosView() {
  const [q, setQ] = useState("");
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [producto, setProducto] = useState<Producto | null>(null);

  const [stock, setStock] = useState("");
  const [vencimiento, setVencimiento] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  function seleccionarProducto(p: Producto) {
    setProducto(p);
    setQ(p.descripcion);
    setStock(p.stock != null ? String(p.stock) : "");
    setVencimiento(p.vencimiento ?? "");
    setMensaje(null);
  }

  function limpiarBusqueda() {
    setProducto(null);
    setQ("");
    setStock("");
    setVencimiento("");
    setMensaje(null);
  }

  async function guardar() {
    if (!producto) return;
    setGuardando(true);
    setMensaje(null);

    const { error } = await supabaseClient
      .from("productos")
      .update({
        stock: stock.trim() === "" ? null : Number(stock),
        vencimiento: vencimiento.trim() === "" ? null : vencimiento,
      })
      .eq("codigo", producto.codigo);

    setGuardando(false);

    if (error) {
      console.error("Error al guardar producto:", error.message, error);
      setMensaje({ tipo: "error", texto: "No se pudo guardar. Intentá de nuevo." });
      return;
    }
    setProducto({ ...producto, stock: stock.trim() === "" ? null : Number(stock), vencimiento: vencimiento.trim() === "" ? null : vencimiento });
    setMensaje({ tipo: "ok", texto: "Guardado correctamente." });
  }

  async function borrarDatos() {
    if (!producto) return;
    const ok = window.confirm(`¿Borrar el stock y vencimiento de "${producto.descripcion}"? El producto seguirá existiendo.`);
    if (!ok) return;

    setBorrando(true);
    setMensaje(null);

    const { error } = await supabaseClient
      .from("productos")
      .update({ stock: null, vencimiento: null })
      .eq("codigo", producto.codigo);

    setBorrando(false);

    if (error) {
      console.error("Error al borrar datos del producto:", error.message, error);
      setMensaje({ tipo: "error", texto: "No se pudo borrar. Intentá de nuevo." });
      return;
    }
    setStock("");
    setVencimiento("");
    setProducto({ ...producto, stock: null, vencimiento: null });
    setMensaje({ tipo: "ok", texto: "Datos borrados correctamente." });
  }

  return (
    <>
      <div className="content-head">
        <div>
          <h1 className="content-head__h">ABM Vencimientos</h1>
          <p className="content-head__sub">Buscá un producto por código o descripción para cargar su stock y vencimiento.</p>
        </div>
      </div>

      <div className="content-body">
        <div className="venc-form">
          <div className="venc-search-wrap">
            <label className="search">
              <span className="search__ico"><IconSearch /></span>
              <input
                type="search"
                placeholder="Buscar producto por código o descripción…"
                value={q}
                onChange={(e) => { setQ(e.target.value); setMostrarDropdown(true); if (producto) setProducto(null); }}
                onFocus={() => setMostrarDropdown(true)}
              />
            </label>
            <SearchProducto
              query={q}
              visible={mostrarDropdown}
              onClose={() => setMostrarDropdown(false)}
              onSelect={seleccionarProducto}
            />
          </div>

          {!producto && q.trim().length >= 2 && (
            <p className="venc-hint">Seleccioná un producto de la lista para cargar sus datos.</p>
          )}

          {producto && (
            <>
              <div className="venc-producto-info">
                <span className="venc-producto-info__codigo">#{producto.codigo}</span>
                <span className="venc-producto-info__desc">{producto.descripcion}</span>
                <button type="button" className="venc-producto-info__clear" onClick={limpiarBusqueda}>
                  Cambiar producto
                </button>
              </div>

              <div className="grid-2">
                <div className="alta-field">
                  <span className="alta-label">Stock</span>
                  <input
                    type="number"
                    className="field-input"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="Cantidad en stock"
                  />
                </div>
                <div className="alta-field">
                  <span className="alta-label">Vencimiento</span>
                  <input
                    type="date"
                    className="field-input"
                    value={vencimiento}
                    onChange={(e) => setVencimiento(e.target.value)}
                  />
                </div>
              </div>

              {mensaje && (
                <p className={`alta-msg ${mensaje.tipo === "error" ? "alta-msg--error" : "venc-msg--ok"}`}>
                  {mensaje.texto}
                </p>
              )}

              <div className="ficha-actions">
                <button type="button" className="btn btn--primary btn--lg" disabled={guardando} onClick={guardar}>
                  {guardando ? "Guardando…" : "Guardar"}
                </button>
                <button type="button" className="btn btn--danger btn--lg" disabled={borrando} onClick={borrarDatos}>
                  {borrando ? "Borrando…" : "Borrar datos"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function IconSearch() {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
