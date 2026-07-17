// src/components/clientes/campos.tsx
// Campos de formulario reutilizables del módulo clientes.
import type { ReactNode } from "react";
import { contarPalabras, limitarPalabras } from "../../lib/clientes";

export function Field({
  label,
  requerido,
  full,
  children,
}: {
  label: string;
  requerido?: boolean;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`alta-field${full ? " ficha-field--full" : ""}`}>
      <label className="alta-label">
        {label}
        {requerido && <span className="req">*</span>}
      </label>
      {children}
    </div>
  );
}

export function TextareaLimitada({
  value,
  onChange,
  max,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  max: number;
  placeholder?: string;
}) {
  const palabras = contarPalabras(value);
  const enTope = palabras >= max;
  return (
    <div className="field-textarea-wrap">
      <textarea
        className="field-textarea"
        rows={3}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(limitarPalabras(e.target.value, max))}
      />
      <span className={`field-counter${enTope ? " field-counter--tope" : ""}`}>
        {palabras}/{max} palabras
      </span>
    </div>
  );
}

export function Select({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
}) {
  return (
    <select className="field-select" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
