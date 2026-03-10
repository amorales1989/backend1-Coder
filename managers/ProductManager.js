import fs from "fs/promises";
import path from "path";

const PRODUCTS_PATH = path.resolve("src/data/products.json");

class ProductManager {
  // ── helpers ──────────────────────────────────────────────────────────────

  async #read() {
    try {
      const raw = await fs.readFile(PRODUCTS_PATH, "utf-8");
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async #write(data) {
    await fs.writeFile(PRODUCTS_PATH, JSON.stringify(data, null, 2));
  }

  #nextId(products) {
    if (!products.length) return 1;
    return Math.max(...products.map((p) => p.id)) + 1;
  }

  // ── public API ────────────────────────────────────────────────────────────

  async getAll(limit) {
    const products = await this.#read();
    return limit ? products.slice(0, Number(limit)) : products;
  }

  async getById(id) {
    const products = await this.#read();
    const product = products.find((p) => p.id === Number(id));
    if (!product) throw new Error(`Producto con id ${id} no encontrado`);
    return product;
  }

  async add({ title, description, code, price, status = true, stock, category, thumbnails = [] }) {
    // Validaciones
    if (!title || !description || !code || price == null || stock == null || !category) {
      throw new Error("Faltan campos obligatorios: title, description, code, price, stock, category");
    }

    const products = await this.#read();

    if (products.some((p) => p.code === code)) {
      throw new Error(`Ya existe un producto con el código "${code}"`);
    }

    const newProduct = {
      id: this.#nextId(products),
      title,
      description,
      code,
      price: Number(price),
      status: Boolean(status),
      stock: Number(stock),
      category,
      thumbnails,
    };

    products.push(newProduct);
    await this.#write(products);
    return newProduct;
  }

  async update(id, fields) {
    const products = await this.#read();
    const index = products.findIndex((p) => p.id === Number(id));

    if (index === -1) throw new Error(`Producto con id ${id} no encontrado`);

    // No se puede actualizar el id
    const { id: _ignored, ...safeFields } = fields;

    products[index] = { ...products[index], ...safeFields };
    await this.#write(products);
    return products[index];
  }

  async delete(id) {
    const products = await this.#read();
    const index = products.findIndex((p) => p.id === Number(id));

    if (index === -1) throw new Error(`Producto con id ${id} no encontrado`);

    const [deleted] = products.splice(index, 1);
    await this.#write(products);
    return deleted;
  }
}

export default new ProductManager();
