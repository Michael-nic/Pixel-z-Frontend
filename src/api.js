const BASE_URL = "http://localhost:8080/api";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. ¿Está corriendo el backend en el puerto 8080?");
  }

  if (!res.ok) {
    let detalle = "";
    try {
      const body = await res.json();
      detalle = body.message || "";
    } catch {
      // la respuesta no traía JSON
    }
    if (res.status === 500) {
      throw new Error(
        detalle
          ? `Error del servidor (500): ${detalle}`
          : "Error del servidor (500). Revisa la consola de Spring para ver la causa."
      );
    }
    throw new Error(detalle || `Error ${res.status}`);
  }

  // DELETE responde 204 sin cuerpo
  return res.status === 204 ? null : res.json();
}

// Crea las funciones getAll / create / remove para un recurso del backend
export function crudApi(recurso) {
  return {
    getAll: () => request(`/${recurso}`),
    create: (data) => request(`/${recurso}`, { method: "POST", body: JSON.stringify(data) }),
    remove: (id) => request(`/${recurso}/${id}`, { method: "DELETE" }),
  };
}

export const clientesApi = crudApi("clientes");
export const categoriasApi = crudApi("categorias");
export const desarrolladorasApi = crudApi("desarrolladoras");
export const plataformasApi = crudApi("plataformas");
export const videojuegosApi = crudApi("videojuegos");
