import { useEffect, useState } from "react";
import { videojuegosApi, categoriasApi, desarrolladorasApi, plataformasApi } from "../api";

const FORM_VACIO = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  fechaLanzamiento: "",
  categoriaId: "",
  desarrolladoraId: "",
  plataformaIds: [],
};

export default function Videojuegos() {
  const [juegos, setJuegos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [desarrolladoras, setDesarrolladoras] = useState([]);
  const [plataformas, setPlataformas] = useState([]);
  const [form, setForm] = useState(FORM_VACIO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    Promise.allSettled([
      videojuegosApi.getAll(),
      categoriasApi.getAll(),
      desarrolladorasApi.getAll(),
      plataformasApi.getAll(),
    ])
      .then(([j, c, d, p]) => {
        if (!activo) return;
        if (j.status === "fulfilled") setJuegos(Array.isArray(j.value) ? j.value : []);
        if (c.status === "fulfilled") setCategorias(Array.isArray(c.value) ? c.value : []);
        if (d.status === "fulfilled") setDesarrolladoras(Array.isArray(d.value) ? d.value : []);
        if (p.status === "fulfilled") setPlataformas(Array.isArray(p.value) ? p.value : []);

        const fallo = [j, c, d, p].find((r) => r.status === "rejected");
        if (fallo) setError(fallo.reason?.message || "No se pudieron cargar los datos.");
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function togglePlataforma(id) {
    setForm((prev) => ({
      ...prev,
      plataformaIds: prev.plataformaIds.includes(id)
        ? prev.plataformaIds.filter((x) => x !== id)
        : [...prev.plataformaIds, id],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nombre.trim()) {
      setError('El campo "Nombre" es obligatorio.');
      return;
    }

    const payload = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      precio: form.precio === "" ? null : Number(form.precio),
      stock: form.stock === "" ? null : Number(form.stock),
      fechaLanzamiento: form.fechaLanzamiento || null,
      categoria: form.categoriaId ? { id: Number(form.categoriaId) } : null,
      desarrolladora: form.desarrolladoraId ? { id: Number(form.desarrolladoraId) } : null,
      plataformas: form.plataformaIds.map((id) => ({ id })),
    };

    setError("");
    try {
      await videojuegosApi.create(payload);
    } catch (err) {
      setError(err.message);
      return;
    }

    setForm(FORM_VACIO);
    try {
      const data = await videojuegosApi.getAll();
      setJuegos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(`El videojuego se guardó, pero no se pudo recargar la lista: ${err.message}`);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      await videojuegosApi.remove(id);
      setJuegos((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const faltanDatos =
    !loading && (categorias.length === 0 || desarrolladoras.length === 0 || plataformas.length === 0);

  return (
    <section>
      <h2>Videojuegos</h2>

      {faltanDatos && (
        <p style={{ color: "#b45309" }}>
          Para asociar un videojuego, primero crea al menos una categoría, una desarrolladora y una plataforma.
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Nombre"
          value={form.nombre}
          onChange={(e) => handleChange("nombre", e.target.value)}
        />
        <input
          type="text"
          placeholder="Descripción"
          value={form.descripcion}
          onChange={(e) => handleChange("descripcion", e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Precio"
          value={form.precio}
          onChange={(e) => handleChange("precio", e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Stock"
          value={form.stock}
          onChange={(e) => handleChange("stock", e.target.value)}
        />
        <input
          type="date"
          title="Fecha de lanzamiento"
          value={form.fechaLanzamiento}
          onChange={(e) => handleChange("fechaLanzamiento", e.target.value)}
        />

        <select value={form.categoriaId} onChange={(e) => handleChange("categoriaId", e.target.value)}>
          <option value="">Categoría...</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>

        <select value={form.desarrolladoraId} onChange={(e) => handleChange("desarrolladoraId", e.target.value)}>
          <option value="">Desarrolladora...</option>
          {desarrolladoras.map((d) => (
            <option key={d.id} value={d.id}>{d.nombre}</option>
          ))}
        </select>

        <fieldset style={{ width: "100%", border: "1px solid #ccc", padding: "4px 10px" }}>
          <legend style={{ fontSize: 14, width: "auto", margin: 0 }}>Plataformas</legend>
          {plataformas.length === 0 && <span style={{ fontSize: 14 }}>No hay plataformas creadas.</span>}
          {plataformas.map((p) => (
            <label key={p.id} style={{ marginRight: 12 }}>
              <input
                type="checkbox"
                checked={form.plataformaIds.includes(p.id)}
                onChange={() => togglePlataforma(p.id)}
              />{" "}
              {p.nombre}
            </label>
          ))}
        </fieldset>

        <button type="submit">Guardar</button>
      </form>

      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {loading && <p>Cargando...</p>}

      {!loading && (
        <>
          <p><strong>Total de videojuegos: {juegos.length}</strong></p>
          {juegos.length === 0 && !error && <p>No hay registros todavía.</p>}
          <ul>
            {juegos.map((j) => (
              <li key={j.id} style={{ marginBottom: 8 }}>
                <strong>{j.nombre}</strong>
                {j.precio != null ? ` - $${Number(j.precio).toLocaleString("es-CL")}` : ""}
                {j.stock != null ? ` - Stock: ${j.stock}` : ""}
                {j.fechaLanzamiento ? ` - ${j.fechaLanzamiento}` : ""}
                <br />
                <small>
                  {j.categoria ? `Categoría: ${j.categoria.nombre}` : "Sin categoría"}
                  {" | "}
                  {j.desarrolladora ? `Desarrolladora: ${j.desarrolladora.nombre}` : "Sin desarrolladora"}
                  {" | "}
                  {j.plataformas && j.plataformas.length > 0
                    ? `Plataformas: ${j.plataformas.map((p) => p.nombre).join(", ")}`
                    : "Sin plataformas"}
                </small>{" "}
                <button onClick={() => handleDelete(j.id)}>Eliminar</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
