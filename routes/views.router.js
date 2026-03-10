import { Router } from "express";
import productManager from "../managers/ProductManager.js";

const router = Router();

// Renderiza la vista principal (estática)
router.get("/", async (req, res) => {
    try {
        const products = await productManager.getAll();
        res.render("home", {
            title: "Inicio - Productos",
            products,
        });
    } catch (error) {
        res.status(500).send("Error al obtener los productos.");
    }
});

// Renderiza la vista con WebSockets
router.get("/realtimeproducts", async (req, res) => {
    res.render("realTimeProducts", {
        title: "Productos en Tiempo Real",
    });
});

export default router;
