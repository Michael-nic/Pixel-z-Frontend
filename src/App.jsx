import { useState } from "react";
import "./App.css";
import { Nav } from "react-bootstrap";
import Clientes from "./components/Clientes";
import CrudSection from "./components/CrudSection";
import Videojuegos from "./components/Videojuegos";
import { categoriasApi, desarrolladorasApi, plataformasApi } from "./api";

const TABS = [
  { key: "clientes", label: "Clientes" },
  { key: "categorias", label: "Categorías" },
  { key: "desarrolladoras", label: "Desarrolladoras" },
  { key: "plataformas", label: "Plataformas" },
  { key: "videojuegos", label: "Videojuegos" },
];

export default function App() {
  const [tab, setTab] = useState("clientes");

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
      <h1>PixelPlay</h1>

      <Nav variant="tabs" activeKey={tab} onSelect={(k) => setTab(k)} className="mb-4">
        {TABS.map((t) => (
          <Nav.Item key={t.key}>
            <Nav.Link eventKey={t.key}>{t.label}</Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      {tab === "clientes" && <Clientes />}

      {tab === "categorias" && (
        <CrudSection
          titulo="Categorías"
          api={categoriasApi}
          fields={[
            { name: "nombre", label: "Nombre", required: true },
            { name: "descripcion", label: "Descripción" },
          ]}
          renderItem={(c) => (
            <>
              <strong>{c.nombre}</strong>
              {c.descripcion ? ` - ${c.descripcion}` : ""}
            </>
          )}
        />
      )}

      {tab === "desarrolladoras" && (
        <CrudSection
          titulo="Desarrolladoras"
          api={desarrolladorasApi}
          fields={[
            { name: "nombre", label: "Nombre", required: true },
            { name: "pais", label: "País" },
            { name: "sitioWeb", label: "Sitio web" },
          ]}
          renderItem={(d) => (
            <>
              <strong>{d.nombre}</strong>
              {d.pais ? ` - ${d.pais}` : ""}
              {d.sitioWeb ? ` (${d.sitioWeb})` : ""}
            </>
          )}
        />
      )}

      {tab === "plataformas" && (
        <CrudSection
          titulo="Plataformas"
          api={plataformasApi}
          fields={[
            { name: "nombre", label: "Nombre", required: true },
            { name: "fabricante", label: "Fabricante" },
          ]}
          renderItem={(p) => (
            <>
              <strong>{p.nombre}</strong>
              {p.fabricante ? ` - ${p.fabricante}` : ""}
            </>
          )}
        />
      )}
      {tab === "videojuegos" && <Videojuegos />}
    </main>
  );
}
