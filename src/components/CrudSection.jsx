import { useEffect, useState } from "react";

// Formulario + lista reutilizable.
// fields: [{ name, label, type?, required? }]
// api: { getAll, create, remove }
export default function CrudSection({ titulo, api, fields, renderItem }) {
  const vacio = Object.fromEntries(fields.map((f) => [f.name, ""]));

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(vacio);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    api.getAll()
      .then((data) => {
        if (activo) setItems(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (activo) setError(err.message);
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [api]);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const faltante = fields.find((f) => f.required && !form[f.name].trim());
    if (faltante) {
      setError(`El campo "${faltante.label}" es obligatorio.`);
      return;
    }

    try {
      setError("");
      await api.create(form);
      setForm(vacio);
      const data = await api.getAll();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      await api.remove(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>{titulo}</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {fields.map((f) => (
          <input
            key={f.name}
            type={f.type || "text"}
            placeholder={f.label}
            value={form[f.name]}
            onChange={(e) => handleChange(f.name, e.target.value)}
          />
        ))}
        <button type="submit">Guardar</button>
      </form>

      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {loading && <p>Cargando...</p>}

      {!loading && <p><strong>Total de {titulo.toLowerCase()}: {items.length}</strong></p>}
      {!loading && items.length === 0 && !error && <p>No hay registros todavía.</p>}

      {!loading && (
        <ul>
          {items.map((item) => (
            <li key={item.id} style={{ marginBottom: 8 }}>
              {renderItem(item)}{" "}
              <button onClick={() => handleDelete(item.id)}>Eliminar</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
