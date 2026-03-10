import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import productManager from "./managers/ProductManager.js";

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use(express.static("public"));

// Configuración de Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", "./views");

app.use("/", viewsRouter);
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

app.use((req, res) => {
  res.status(404).json({ status: "error", message: "Ruta no encontrada" });
});

const httpServer = app.listen(PORT, () => {
  console.log(`✅  Servidor corriendo en http://localhost:${PORT}`);
});

// Configuración de Socket.io
const io = new Server(httpServer);

// Guardar io en la app para poder usarlo desde los routers (ej. en products.router.js)
app.set("io", io);

io.on("connection", async (socket) => {
  console.log("Nuevo cliente conectado:", socket.id);

  // Enviar lista de productos inicial al cliente que se conecta
  try {
    const products = await productManager.getAll();
    socket.emit("updateProducts", products);
  } catch (error) {
    console.error("Error al obtener productos para socket:", error.message);
  }

  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", socket.id);
  });
});

export default app;
