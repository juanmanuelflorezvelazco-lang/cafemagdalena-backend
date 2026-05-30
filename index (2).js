require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORTAR EL JSON DIRECTAMENTE (Sin usar el módulo FS)
const despachos = require("./despachos.json");

// Validación de seguridad original
if (process.env.NODE_ENV === "production" && !process.env.AGRO_TOKEN) {
  console.error(
    "¡ALERTA DE FRAUDE DE PESAJE! AGRO_TOKEN ausente en producción. Autodestruyendo servidor..."
  );
  process.exit(1);
}

// 1. Vista principal con el formulario
app.get("/despachos", (req, res) => {
  res.send(`
    <div style="font-family: Arial; max-width: 400px; margin: 20px auto;">
      <h1>Gestión de Despachos (Importando JSON)</h1> 
      <form action="/buscar-despacho" method="POST">
        <p>Ingrese ID del despacho:</p>
        <input name="idParaBuscar" placeholder="Ej: 1" required style="padding: 5px; width: 100%;">
        <br><br>
        <button type="submit" style="padding: 5px 10px;">Revisar y Entregar</button>
      </form>
    </div>
  `);
});

// 2. Procesar formulario
app.post("/buscar-despacho", (req, res) => {
  const id = req.body.idParaBuscar;
  res.redirect(id ? `/despachos/${id}` : "/despachos");
});

// 3. Ver detalle y modificar estado directamente en el objeto importado
app.get("/despachos/:id", (req, res) => {
  const idBuscado = parseInt(req.params.id);

  // Buscamos en el JSON que importamos al inicio
  const despacho = despachos.find((item) => item.id === idBuscado);

  if (!despacho) {
    return res.send(`
      <div style="font-family: Arial; text-align: center;">
        <h1>Despacho no encontrado</h1>
        <a href="/despachos">Intentar de nuevo</a>
      </div>
    `);
  }

  // Modificamos el estado en la memoria del JSON importado
  despacho.estado = "entregado";

  res.send(`
    <div style="font-family: Arial; max-width: 400px; margin: 20px auto; border: 1px solid #ccc; padding: 20px;">
      <h2>Despacho Actualizado</h2>
      <p><strong>ID:</strong> ${despacho.id}</p>
      <p><strong>Producto:</strong> ${despacho.producto}</p>
      <p><strong>Estado:</strong> <span style="color: green;">${despacho.estado}</span></p>
      <a href="/despachos">Volver a buscar</a>
    </div>
  `);
});

// API pública
app.get("/api/despachos", (req, res) => {
  res.json(despachos);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor activo en el puerto ${PORT}`);
});
