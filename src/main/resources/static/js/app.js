// --- INVENTORY MANAGEMENT LOGIC ---

let showOnlyLowStock = false;

// UN SINGUR DOMContentLoaded pentru a preveni dublarea execuției
document.addEventListener('DOMContentLoaded', () => {
    loadInventory();
    setupEventListeners();
});

function setupEventListeners() {
    // 1. Search logic - Căutare live
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        // Prevenim refresh-ul paginii la tasta Enter
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') e.preventDefault();
        });

        // Căutare live la fiecare literă tastată
        searchInput.addEventListener('input', async (e) => {
            const term = e.target.value.trim();

            // Construim URL-ul: dacă e text căutăm, dacă e gol aducem tot
            const url = term !== ""
                ? `/api/products/search?name=${encodeURIComponent(term)}`
                : '/api/products';

            try {
                const response = await fetch(url);
                if (response.ok) {
                    const products = await response.json();
                    displayProducts(products);
                }
            } catch (error) {
                console.error("Search failed:", error);
            }
        });
    }

    // 2. Add Product Logic
    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const product = {
                name: document.getElementById('name').value,
                description: document.getElementById('description').value,
                price: parseFloat(document.getElementById('price').value) || 0,
                quantity: parseInt(document.getElementById('quantity').value) || 0,
                minStockLevel: parseInt(document.getElementById('minStock').value) || 0,
                category: { id: parseInt(document.getElementById('categoryId').value) }
            };

            try {
                const response = await fetch('/api/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(product)
                });

                if (response.ok) {
                    e.target.reset();
                    await loadInventory();
                    showToast("Product added successfully!", "success");
                }
            } catch (error) {
                showToast("Error connecting to server", "error");
            }
        });
    }

    // 3. Edit Form Logic
    const editForm = document.getElementById('edit-form');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const productId = document.getElementById('edit-id').value;
            const updatedProduct = {
                name: document.getElementById('edit-name').value,
                description: document.getElementById('edit-description').value,
                price: parseFloat(document.getElementById('edit-price').value)
            };

            try {
                const response = await fetch(`/api/products/${productId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedProduct)
                });

                if (response.ok) {
                    closeModal();
                    await loadInventory();
                    showToast("Product updated!", "success");
                }
            } catch (error) {
                showToast("Server error during update", "error");
            }
        });
    }

    // 4. Filter Button
    const filterBtn = document.getElementById('filter-btn');
    if (filterBtn) {
        filterBtn.addEventListener('click', () => {
            showOnlyLowStock = !showOnlyLowStock;
            loadInventory();
        });
    }

    // 5. Export Button
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }
}

// --- CORE FUNCTIONS ---

async function loadInventory() {
    try {
        const response = await fetch('/api/products');
        if (response.ok) {
            const products = await response.json();
            displayProducts(products);
        }
    } catch (error) {
        console.error("Could not load inventory:", error);
    }
}

function displayProducts(products) {
    const tableBody = document.getElementById('product-table-body');
    const totalCountElem = document.getElementById('total-count');
    const lowStockCountElem = document.getElementById('low-stock-count');
    const totalValueElem = document.getElementById('total-value');

    if (!products || !tableBody) return;

    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => (p.quantity || 0) <= (p.minStockLevel || 0)).length;
    const totalValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.quantity || 0)), 0);

    if (totalCountElem) totalCountElem.innerText = totalProducts;
    if (lowStockCountElem) lowStockCountElem.innerText = lowStockProducts;
    if (totalValueElem) totalValueElem.innerText = `$${totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}`;

    const displayList = showOnlyLowStock
        ? products.filter(p => (p.quantity || 0) <= (p.minStockLevel || 0))
        : products;

    tableBody.innerHTML = '';

    displayList.forEach(p => {
        const qty = p.quantity || 0;
        const min = p.minStockLevel || 0;
        const safePrice = (p.price != null) ? p.price.toFixed(2) : "0.00";

        let rowClass = '', statusText = '✓ HEALTHY', statusClass = 'ok', qtyClass = 'text-success';

        if (qty === 0) {
            rowClass = 'row-critical'; statusText = '❌ OUT OF STOCK'; statusClass = 'low'; qtyClass = 'text-danger';
        } else if (qty <= min) {
            rowClass = 'row-warning'; statusText = '⚠️ LOW STOCK'; statusClass = 'low'; qtyClass = 'text-warning';
        }

        const row = `
<tr class="${rowClass}">
    <td>
        <div style="font-weight: 800; font-size: 15px;">${p.name || 'Unnamed'}</div>
        <div class="cat-badge">${p.category ? p.category.name : 'Uncategorized'}</div>
    </td>
    <td class="${qtyClass}">
        <span style="font-size: 16px;">${qty}</span> <small>units</small>
    </td>
    <td style="font-weight: 600;">$${safePrice}</td>
    <td><span class="badge ${statusClass}">${statusText}</span></td>
    <td>
        <div style="display: flex; gap: 8px;">
            <button onclick="addStock(${p.id}, 10)" class="btn-restock">+10</button>
            <button onclick="recordSale(${p.id})" class="btn-action">Sell</button>
            <button onclick='prepareEdit(${JSON.stringify(p)})' class="btn-edit">✏️</button>
            <button onclick="deleteProduct(${p.id})" class="btn-delete">🗑️</button>
        </div>
    </td>
</tr>`;
        tableBody.insertAdjacentHTML('beforeend', row);
    });
}

// --- ACTIONS ---

async function recordSale(id) {
    const response = await fetch(`/api/products/${id}/sell?quantity=1`, { method: 'PATCH' });
    if (response.ok) {
        loadInventory();
        showToast("Sale recorded!", "success");
    } else {
        showToast("Out of stock!", "error");
    }
}

async function addStock(id, amount) {
    try {
        const response = await fetch(`/api/products/${id}/restock?quantity=${amount}`, { method: 'PATCH' });
        if (response.ok) {
            loadInventory();
            showToast(`Added ${amount} units`, "success");
        }
    } catch (error) {
        showToast("Restock failed", "error");
    }
}

async function deleteProduct(id) {
    if (confirm("Are you sure?")) {
        const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast("Item deleted", "success");
            loadInventory();
        }
    }
}

function exportToCSV() {
    fetch('/api/products')
        .then(res => res.json())
        .then(products => {
            const csv = [
                ["Product Name", "Category", "Price", "Stock"].join(","),
                ...products.map(p => [
                    p.name,
                    p.category?.name || "N/A",
                    p.price,
                    p.quantity
                ].join(","))
            ].join("\n");

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `inventory_report_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
        });
}

// --- MODAL & UI ---

function prepareEdit(product) {
    document.getElementById('edit-id').value = product.id;
    document.getElementById('edit-name').value = product.name;
    document.getElementById('edit-description').value = product.description || "";
    document.getElementById('edit-price').value = product.price;
    document.getElementById('edit-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}