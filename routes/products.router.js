import { Router } from "express";
import productManager from "../managers/ProductManager.js";

const router = Router();


router.get("/", async (req, res) => {
  try {
    const { limit } = req.query;
    const products = await productManager.getAll(limit);
    res.json({ status: "success", payload: products });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.get("/:pid", async (req, res) => {
  try {
    const product = await productManager.getById(req.params.pid);
    res.json({ status: "success", payload: product });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});


router.post("/", async (req, res) => {
  try {
    const newProduct = await productManager.add(req.body);
    const updatedProducts = await productManager.getAll();
    req.app.get("io").emit("updateProducts", updatedProducts);

    res.status(201).json({ status: "success", payload: newProduct });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});


router.put("/:pid", async (req, res) => {
  try {
    const updated = await productManager.update(req.params.pid, req.body);
    res.json({ status: "success", payload: updated });
  } catch (error) {
    const code = error.message.includes("no encontrado") ? 404 : 400;
    res.status(code).json({ status: "error", message: error.message });
  }
});


router.delete("/:pid", async (req, res) => {
  try {
    const deleted = await productManager.delete(req.params.pid);
    const updatedProducts = await productManager.getAll();
    req.app.get("io").emit("updateProducts", updatedProducts);

    res.json({ status: "success", payload: deleted });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
