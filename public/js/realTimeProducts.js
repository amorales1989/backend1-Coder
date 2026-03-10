const socket = io();

// Escuchar el evento de actualización y reconstruir la lista
socket.on("updateProducts", (products) => {
    const list = document.getElementById("realTimeProductsList");
    list.innerHTML = "";

    products.forEach((product) => {
        const li = document.createElement("li");
        li.innerHTML = `
      <strong>${product.title}</strong> - ${product.description} - $${product.price}
      <button onclick="deleteProduct(${product.id})">Eliminar</button>
    `;
        list.appendChild(li);
    });
});

// Enviar formulario (Crear producto)
document.getElementById("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const newProduct = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        code: document.getElementById("code").value,
        price: Number(document.getElementById("price").value),
        stock: Number(document.getElementById("stock").value),
        category: document.getElementById("category").value,
    };

    try {
        const response = await fetch("/api/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newProduct),
        });

        const result = await response.json();
        if (result.status === "error") {
            alert("Error: " + result.message);
        } else {
            // Limpiar form
            e.target.reset();
        }
    } catch (error) {
        console.error("Error al crear producto:", error);
    }
});

// Eliminar producto
async function deleteProduct(id) {
    try {
        const response = await fetch(`/api/products/${id}`, {
            method: "DELETE",
        });

        const result = await response.json();
        if (result.status === "error") {
            alert("Error al eliminar: " + result.message);
        }
    } catch (error) {
        console.error("Error al eliminar producto:", error);
    }
}
