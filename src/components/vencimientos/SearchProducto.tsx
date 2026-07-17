// src/components/vencimientos/SearchProducto.tsx
// Dropdown de sugerencias de productos por código o descripción,
// adaptado de SearchSuggestionsMayorista pero sobre la tabla `productos`.
import { useState, useEffect, useRef } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import type { Producto } from "../../lib/productos";

interface Props {
  query: string;
  onSelect: (producto: Producto) => void;
  onClose: () => void;
  visible: boolean;
}

export default function SearchProducto({ query, onSelect, onClose, visible }: Props) {
  const [suggestions, setSuggestions] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) { setSuggestions([]); return; }

    if (abortRef.current) clearTimeout(abortRef.current);
    setLoading(true);

    abortRef.current = setTimeout(async () => {
      const q = query.trim();
      const isNumeric = /^\d+$/.test(q);

      const { data, error } = isNumeric
        ? await supabaseClient
            .from("productos")
            .select("codigo, descripcion, vencimiento, stock")
            .eq("codigo", Number(q))
            .limit(8)
        : await supabaseClient
            .from("productos")
            .select("codigo, descripcion, vencimiento, stock")
            .ilike("descripcion", `%${q}%`)
            .order("descripcion", { ascending: true })
            .limit(8);

      if (error) console.error("Error al buscar productos:", error.message, error);
      if (!error) setSuggestions((data as Producto[]) ?? []);
      setLoading(false);
    }, 180);

    return () => { if (abortRef.current) clearTimeout(abortRef.current); };
  }, [query]);

  if (!visible || query.trim().length < 2) return null;

  function highlight(text: string, q: string) {
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return <span>{text}</span>;
    return (
      <>
        {text.slice(0, idx)}
        <strong>{text.slice(idx, idx + q.length)}</strong>
        {text.slice(idx + q.length)}
      </>
    );
  }

  return (
    <div className="venc-dropdown">
      {loading && suggestions.length === 0 && (
        <div className="venc-dropdown__loading">
          <span className="venc-dropdown__dot" /><span className="venc-dropdown__dot" /><span className="venc-dropdown__dot" />
        </div>
      )}
      {!loading && suggestions.length === 0 && (
        <div className="venc-dropdown__empty">Sin resultados para "{query}"</div>
      )}
      {suggestions.map((p) => (
        <button
          key={p.codigo}
          type="button"
          className="venc-dropdown__item"
          onMouseDown={(e) => { e.preventDefault(); onSelect(p); onClose(); }}
        >
          <span className="venc-dropdown__text">{highlight(p.descripcion, query)}</span>
          <span className="venc-dropdown__codigo">{p.codigo}</span>
        </button>
      ))}
    </div>
  );
}
