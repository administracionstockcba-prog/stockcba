// src/components/rechazos/RechazoCargaForm.tsx
// ─────────────────────────────────────────────────────────────
//  FORMULARIO PÚBLICO DE CARGA DE RECHAZOS  (ruta /rechazoscarga)
//  Lo usa el área de depósito para dejar constancia de los
//  rechazos del día. No requiere login. Administración y ventas
//  los ven luego en /clientes → Rechazos.
// ─────────────────────────────────────────────────────────────
import { useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
import { CATEGORIAS_RECHAZO, MOTIVOS_RECHAZO, REPARTIDORES, VENDEDORES_RECHAZO } from "../../lib/rechazos";
import { Field, Select } from "../clientes/campos";

interface FormState {
  codigo_cliente: string;
  razon_social: string;
  importe: string;
  motivo: string;
  categoria: string;
  repartidor: string;
  vendedor: string;
}

const ESTADO_INICIAL: FormState = {
  codigo_cliente: "",
  razon_social: "",
  importe: "",
  motivo: "",
  categoria: "",
  repartidor: "",
  vendedor: "",
};

interface Props {
  /** true cuando se muestra dentro de /dashboard (sin fondo ni logo de página pública). */
  embebido?: boolean;
}

export default function RechazoCargaForm({ embebido = false }: Props) {
  const [form, setForm] = useState<FormState>(ESTADO_INICIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);

  function set<K extends keyof FormState>(campo: K, valor: FormState[K]) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function validar(): string {
    if (!form.codigo_cliente.trim()) return "El código de cliente es obligatorio.";
    if (!form.razon_social.trim()) return "La razón social es obligatoria.";
    if (!form.importe.trim() || isNaN(Number(form.importe))) return "El importe es obligatorio y debe ser numérico.";
    if (!form.motivo) return "Elegí un motivo de rechazo.";
    if (!form.categoria) return "Elegí una categoría.";
    if (!form.repartidor) return "Elegí un repartidor.";
    if (!form.vendedor) return "Elegí un vendedor.";
    return "";
  }

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const err = validar();
    if (err) { setError(err); return; }

    setLoading(true);
    setError("");

    const payload = {
      codigo_cliente: form.codigo_cliente.trim(),
      razon_social: form.razon_social.trim(),
      importe: Number(form.importe),
      motivo: form.motivo,
      categoria: form.categoria,
      repartidor: form.repartidor,
      vendedor: form.vendedor,
    };

    const { error: errDb } = await supabaseClient.from("rechazos").insert(payload);

    if (errDb) {
      console.error("Error al guardar rechazo:", errDb.message, errDb);
      setError("No se pudo guardar. Revisá tu conexión e intentá de nuevo.");
      setLoading(false);
      return;
    }

    setLoading(false);
    setExito(true);
  }

  function cargarOtro() {
    setForm({ ...ESTADO_INICIAL, repartidor: form.repartidor, vendedor: form.vendedor });
    setExito(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (exito) {
    const exitoContenido = (
      <div className="alta-card rechazo-card">
        <div className="alta-success">
          <div className="alta-success__check">✓</div>
          <h2>¡Rechazo cargado!</h2>
          <p>Los datos llegaron a administración y ventas.</p>
          <button className="btn btn--ghost btn--md" onClick={cargarOtro}>
            Cargar otro rechazo
          </button>
        </div>
      </div>
    );
    return embebido ? (
      <div className="content-body">{exitoContenido}</div>
    ) : (
      <div className="alta-wrap">{exitoContenido}</div>
    );
  }

  const formulario = (
    <div className="alta-card rechazo-card">
      {!embebido && (
        <>
          <img src="/img/stock_naranja.png" alt="Stock Distribuciones" className="alta-logo" />
          <h1 className="alta-title">Carga de rechazo</h1>
          <p className="alta-subtitle">Completá los datos del rechazo del día</p>
        </>
      )}

      {error && <p className="alta-msg alta-msg--error">{error}</p>}

        <form className="alta-form" onSubmit={handleSubmit} noValidate>
          <div className="grid-2">
            <Field label="Código de cliente" requerido>
              <input
                type="text"
                className="field-input"
                placeholder="Código asignado al cliente"
                value={form.codigo_cliente}
                onChange={(e) => set("codigo_cliente", e.target.value)}
              />
            </Field>

            <Field label="Razón social" requerido>
              <input
                type="text"
                className="field-input"
                placeholder="Nombre o razón social"
                value={form.razon_social}
                onChange={(e) => set("razon_social", e.target.value)}
              />
            </Field>
          </div>

          <div className="grid-2">
            <Field label="Importe" requerido>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                className="field-input"
                placeholder="0.00"
                value={form.importe}
                onChange={(e) => set("importe", e.target.value)}
              />
            </Field>

            <Field label="Categoría" requerido>
              <Select
                value={form.categoria}
                onChange={(v) => set("categoria", v)}
                placeholder="Elegí una categoría"
                options={[...CATEGORIAS_RECHAZO]}
              />
            </Field>
          </div>

          <div className="grid-2">
            <Field label="Motivo de rechazo" requerido>
              <Select
                value={form.motivo}
                onChange={(v) => set("motivo", v)}
                placeholder="Elegí un motivo"
                options={MOTIVOS_RECHAZO}
              />
            </Field>

            <Field label="Repartidor" requerido>
              <Select
                value={form.repartidor}
                onChange={(v) => set("repartidor", v)}
                placeholder="Elegí un repartidor"
                options={REPARTIDORES}
              />
            </Field>
          </div>

          <Field label="Vendedor" requerido>
            <Select
              value={form.vendedor}
              onChange={(v) => set("vendedor", v)}
              placeholder="Elegí un vendedor"
              options={VENDEDORES_RECHAZO}
            />
          </Field>

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
            {loading ? "Guardando…" : "Guardar"}
          </button>
        </form>
    </div>
  );

  return embebido ? (
    <div className="content-body">{formulario}</div>
  ) : (
    <div className="alta-wrap">{formulario}</div>
  );
}
