import fs from "fs/promises";
import path from "path";

const CARTS_PATH = path.resolve("src/data/carts.json");

class CartManager {
  // ── helpers ──────────────────────────────────────────────────────────────

  async #read() {
    try {
      const raw = await fs.readFile(CARTS_PATH, "utf-8");
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async #write(data) {
    await fs.writeFile(CARTS_PATH, JSON.stringify(data, null, 2));
  }

  #nextId(carts) {
    if (!carts.length) return 1;
    return Math.max(...carts.map((c) => c.id)) + 1;
  }

  // ── public API ────────────────────────────────────────────────────────────

  async create() {
    const carts = await this.#read();
    const newCart = {
      id: this.#nextId(carts),
      products: [],
    };
    carts.push(newCart);
    await this.#write(carts);
    return newCart;
  }

  async getById(id) {
    const carts = await this.#read();
    const cart = carts.find((c) => c.id === Number(id));
    if (!cart) throw new Error(`Carrito con id ${id} no encontrado`);
    return cart;
  }

  async addProduct(cartId, productId) {
    const carts = await this.#read();
    const cartIndex = carts.findIndex((c) => c.id === Number(cartId));

    if (cartIndex === -1) throw new Error(`Carrito con id ${cartId} no encontrado`);

    const cart = carts[cartIndex];
    const existingItem = cart.products.find((p) => p.product === Number(productId));

    if (existingItem) {
      // Ya existe → incrementar quantity
      existingItem.quantity += 1;
    } else {
      // Producto nuevo en el carrito
      cart.products.push({ product: Number(productId), quantity: 1 });
    }

    await this.#write(carts);
    return cart;
  }
}

export default new CartManager();
