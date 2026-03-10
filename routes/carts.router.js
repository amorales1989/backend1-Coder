import { Router } from "express";
import cartManager from "../managers/CartManager.js";
import productManager from "../managers/ProductManager.js";

const router = Router();


router.post("/", async (req, res) => {
  try {
    const newCart = await cartManager.create();
    res.status(201).json({ status: "success", payload: newCart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});


router.get("/:cid", async (req, res) => {
  try {
    const cart = await cartManager.getById(req.params.cid);
    res.json({ status: "success", payload: cart.products });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});


router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    await productManager.getById(pid);

    const updatedCart = await cartManager.addProduct(cid, pid);
    res.json({ status: "success", payload: updatedCart });
  } catch (error) {
    const code = error.message.includes("no encontrado") ? 404 : 400;
    res.status(code).json({ status: "error", message: error.message });
  }
});

export default router;
