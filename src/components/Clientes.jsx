import { useEffect, useState } from "react";
import { clientesApi } from "../api";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    clientesApi.getAll()
      .then((data) => {
        if (activo) setClientes(Array.isArray(data) ? data : []);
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
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nombre.trim()) return;

    try {
      setError("");
      await clientesApi.create({ nombre, correo });
      setNombre("");
      setCorreo("");
      const data = await clientesApi.getAll();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      await clientesApi.remove(id);
      setClientes((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>Clientes</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input
          type="email"
          placeholder="Correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
        <button type="submit">Guardar</button>
      </form>

      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {loading && <p>Cargando clientes...</p>}

      {!loading && <p><strong>Total de clientes: {clientes.length}</strong></p>}
      {!loading && clientes.length === 0 && !error && <p>No hay registros todavía.</p>}

      {!loading && (
        <ul>
          {clientes.map((c) => (
            <li key={c.id} style={{ marginBottom: 8 }}>
              {c.nombre} {c.correo ? `(${c.correo})` : ""}{" "}
              <button onClick={() => handleDelete(c.id)}>Eliminar</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
