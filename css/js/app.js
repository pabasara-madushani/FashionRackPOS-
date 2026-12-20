
// =====================================
// FASHIONRACK POS
// =====================================

// PRODUCT DATA

const defaultProducts = [
    // SHIRTS
    { id: 1, name: "Classic Shirt", category: "Shirts", price: 2500, stock: 10, image: "shirts/shirt1.jpg" },
    { id: 2, name: "Striped Shirt", category: "Shirts", price: 3500, stock: 8, image: "shirts/shirt2.jpg" },
    { id: 3, name: "Casual Shirt", category: "Shirts", price: 4000, stock: 10, image: "shirts/shirt3.jpg" },
    { id: 4, name: "Polo Shirt", category: "Shirts", price: 3000, stock: 7, image: "shirts/shirt4.jpg" },
    { id: 5, name: "T Shirt", category: "Shirts", price: 3200, stock: 8, image: "shirts/shirt5.jpg" },
    { id: 6, name: "Hoodie", category: "Shirts", price: 2800, stock: 9, image: "shirts/shirt6.jpg" },

    // PANTS
    { id: 7, name: "Blue Jeans", category: "Pants", price: 5000, stock: 10, image: "pants/pants1.jpg" },
    { id: 8, name: "Cargo Pants", category: "Pants", price: 4000, stock: 7, image: "pants/pants2.jpg" },
    { id: 9, name: "Chino Pants", category: "Pants", price: 4500, stock: 8, image: "pants/pants3.jpg" },

    // ACCESSORIES
    { id: 10, name: "Wrist Watch", category: "Accessories", price: 4000, stock: 5, image: "accessories/accessory1.jpg" },
    { id: 11, name: "Sunglasses", category: "Accessories", price: 2000, stock: 8, image: "accessories/accessory2.jpg" },
    { id: 12, name: "Backpack", category: "Accessories", price: 5500, stock: 5, image: "accessories/accessory3.jpg" },
    { id: 13, name: "Shoes", category: "Accessories", price: 1500, stock: 10, image: "accessories/accessory4.jpg" },
    { id: 14, name: "Sandals", category: "Accessories", price: 1800, stock: 6, image: "accessories/accessory5.jpg" }
];

// =====================================
// LOAD DATA
// =====================================

let savedProducts = JSON.parse(localStorage.getItem("products")) || [];

let products = defaultProducts.map(function(defaultProduct) {

    let savedProduct = savedProducts.find(function(item) {
        return item.id === defaultProduct.id;
    });

    return {
        ...defaultProduct,
        price: savedProduct ? savedProduct.price : defaultProduct.price,
        stock: savedProduct ? savedProduct.stock : defaultProduct.stock,
        image: defaultProduct.image
    };

}).concat(
    savedProducts.filter(function(item) {
        return !defaultProducts.some(function(product) {
            return product.id === item.id;
        });
    })
);

let customers = JSON.parse(localStorage.getItem("customers")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let cart = [];

// =====================================
// SAVE DATA
// =====================================

function saveData() {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("customers", JSON.stringify(customers));
    localStorage.setItem("orders", JSON.stringify(orders));
}

// =====================================
// DISPLAY PRODUCTS
// =====================================

function displayProducts(category = "All") {

    let productList = document.getElementById("productList");
    productList.innerHTML = "";

    let filteredProducts = products.filter(function(product) {
        return category === "All" || product.category === category;
    });

    if (filteredProducts.length === 0) {
        productList.innerHTML = "<p>No products available.</p>";
    }

    filteredProducts.forEach(function(product) {

        let imagePath = "images/" + product.image;

        productList.innerHTML += `
            <div class="product-card">

                <img
                    src="${imagePath}"
                    alt="${product.name}"
                    style="width:100%; height:180px; object-fit:cover;"
                    onerror="this.alt='Image not found: ' + this.getAttribute('src');"
                >

                <h3>${product.name}</h3>
                <p>${product.category}</p>
                <p>Rs. ${Number(product.price).toFixed(2)}</p>
                <p>Stock: ${product.stock}</p>

                <button onclick="addToCart(${product.id})">
                    Add to Cart
                </button>

            </div>
        `;
    });

    displayManageProducts();
}

// =====================================
// SHOPPING CART
// =====================================

function addToCart(id) {

    let product = products.find(function(item) {
        return item.id === id;
    });

    if (!product || product.stock <= 0) {
        alert("Product is out of stock!");
        return;
    }

    let cartItem = cart.find(function(item) {
        return item.id === id;
    });

    if (cartItem) {

        if (cartItem.quantity < product.stock) {
            cartItem.quantity++;
        } else {
            alert("Not enough stock!");
        }

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            quantity: 1
        });
    }

    displayCart();
}

function removeFromCart(id) {

    cart = cart.filter(function(item) {
        return item.id !== id;
    });

    displayCart();
}

function displayCart() {

    let cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    cart.forEach(function(item) {

        cartItems.innerHTML += `
            <div class="cart-card">
                <h3>${item.name}</h3>
                <p>Rs. ${item.price.toFixed(2)}</p>
                <p>Quantity: ${item.quantity}</p>

                <button onclick="removeFromCart(${item.id})">
                    Remove
                </button>
            </div>
        `;
    });

    calculateTotal();
}

// =====================================
// CALCULATE TOTAL
// =====================================

function calculateTotal() {

    let subtotal = 0;

    cart.forEach(function(item) {
        subtotal += item.price * item.quantity;
    });

    let discountInput = document.getElementById("discount");
    let discount = Number(discountInput.value) || 0;

    discount = Math.max(0, Math.min(100, discount));

    let discountAmount = subtotal * discount / 100;
    let total = subtotal - discountAmount;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("discountAmount").innerText = discountAmount.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);
}

// =====================================
// CUSTOMER MANAGEMENT
// =====================================

function addCustomer() {

    let name = document.getElementById("customerName").value.trim();
    let phone = document.getElementById("customerPhone").value.trim();

    if (name === "" || phone === "") {
        alert("Please enter customer details!");
        return;
    }

    customers.push({
        id: Date.now(),
        name: name,
        phone: phone
    });

    saveData();
    displayCustomers();

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
}

function displayCustomers() {

    let customerList = document.getElementById("customerList");
    customerList.innerHTML = "";

    customers.forEach(function(customer) {

        customerList.innerHTML += `
            <div class="customer-card">
                <h3>${customer.name}</h3>
                <p>${customer.phone}</p>

                <button onclick="editCustomer(${customer.id})">Edit</button>
                <button onclick="deleteCustomer(${customer.id})">Delete</button>
            </div>
        `;
    });
}

function editCustomer(id) {

    let customer = customers.find(function(item) {
        return item.id === id;
    });

    if (!customer) return;

    let newName = prompt("Enter customer name:", customer.name);
    if (newName === null) return;

    let newPhone = prompt("Enter phone number:", customer.phone);
    if (newPhone === null) return;

    if (newName.trim() === "" || newPhone.trim() === "") {
        alert("Invalid customer details!");
        return;
    }

    customer.name = newName.trim();
    customer.phone = newPhone.trim();

    saveData();
    displayCustomers();
}

function deleteCustomer(id) {

    if (confirm("Delete this customer?")) {

        customers = customers.filter(function(item) {
            return item.id !== id;
        });

        saveData();
        displayCustomers();
    }
}

// =====================================
// PRODUCT MANAGEMENT
// =====================================

function addProduct() {

    let name = document.getElementById("productName").value.trim();
    let price = Number(document.getElementById("productPrice").value);
    let stock = Number(document.getElementById("productStock").value);
    let category = document.getElementById("productCategory").value;
    let image = document.getElementById("productImage").value.trim();

    if (name === "" || price <= 0 || stock < 0 || image === "") {
        alert("Please enter valid product details!");
        return;
    }

    products.push({
        id: Date.now(),
        name: name,
        category: category,
        price: price,
        stock: stock,
        image: image
    });

    saveData();
    displayProducts();

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productStock").value = "";
    document.getElementById("productImage").value = "";
}

function displayManageProducts() {

    let manageProductList = document.getElementById("manageProductList");
    manageProductList.innerHTML = "";

    products.forEach(function(product) {

        manageProductList.innerHTML += `
            <div class="product-card">
                <h3>${product.name}</h3>
                <p>Category: ${product.category}</p>
                <p>Price: Rs. ${Number(product.price).toFixed(2)}</p>
                <p>Stock: ${product.stock}</p>

                <button onclick="editProduct(${product.id})">Edit</button>
                <button onclick="deleteProduct(${product.id})">Delete</button>
            </div>
        `;
    });
}

function editProduct(id) {

    let product = products.find(function(item) {
        return item.id === id;
    });

    if (!product) return;

    let newName = prompt("Enter product name:", product.name);
    if (newName === null) return;

    let newPrice = prompt("Enter product price:", product.price);
    if (newPrice === null) return;

    let newStock = prompt("Enter product stock:", product.stock);
    if (newStock === null) return;

    if (newName.trim() === "" || Number(newPrice) <= 0 || Number(newStock) < 0) {
        alert("Invalid product details!");
        return;
    }

    product.name = newName.trim();
    product.price = Number(newPrice);
    product.stock = Number(newStock);

    saveData();
    displayProducts();
}

function deleteProduct(id) {

    if (confirm("Delete this product?")) {

        products = products.filter(function(item) {
            return item.id !== id;
        });

        cart = cart.filter(function(item) {
            return item.id !== id;
        });

        saveData();
        displayProducts();
        displayCart();
    }
}

// =====================================
// ORDER MANAGEMENT
// =====================================

function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let customerName = prompt("Enter customer name:");

    if (customerName === null || customerName.trim() === "") {
        alert("Please enter customer name!");
        return;
    }

    for (let item of cart) {

        let product = products.find(function(p) {
            return p.id === item.id;
        });

        if (!product || item.quantity > product.stock) {
            alert("Not enough stock for " + item.name);
            return;
        }
    }

    let subtotal = 0;

    cart.forEach(function(item) {
        subtotal += item.price * item.quantity;
    });

    let discount = Number(document.getElementById("discount").value) || 0;
    discount = Math.max(0, Math.min(100, discount));

    let discountAmount = subtotal * discount / 100;
    let total = subtotal - discountAmount;

    let order = {
        id: Date.now(),
        customer: customerName.trim(),
        date: new Date().toLocaleString(),
        items: [...cart],
        total: total,
        status: "Completed"
    };

    orders.push(order);

    cart.forEach(function(item) {

        let product = products.find(function(p) {
            return p.id === item.id;
        });

        product.stock -= item.quantity;
    });

    saveData();

    displayProducts();
    displayOrders();
    generateReceipt(order);

    cart = [];
    displayCart();

    document.getElementById("discount").value = 0;
    calculateTotal();

    alert("Order completed successfully!");
}

function displayOrders() {

    let orderList = document.getElementById("orderList");
    orderList.innerHTML = "";

    orders.forEach(function(order) {

        orderList.innerHTML += `
            <div class="order-card">
                <h3>Order #${order.id}</h3>
                <p>Customer: ${order.customer}</p>
                <p>Date: ${order.date}</p>
                <p>Total: Rs. ${Number(order.total).toFixed(2)}</p>
                <p>Status: ${order.status}</p>

                <button onclick="viewReceipt(${order.id})">View Receipt</button>
                <button onclick="deleteOrder(${order.id})">Delete</button>
            </div>
        `;
    });
}

function deleteOrder(id) {

    if (confirm("Delete this order?")) {

        orders = orders.filter(function(item) {
            return item.id !== id;
        });

        saveData();
        displayOrders();
    }
}

// =====================================
// RECEIPT
// =====================================

function generateReceipt(order) {

    let receipt = document.getElementById("receipt");

    let receiptHTML = `
        <h2>FashionRack POS</h2>
        <p>Clothing Store Management System</p>
        <hr>
        <p>Order ID: ${order.id}</p>
        <p>Customer: ${order.customer}</p>
        <p>Date: ${order.date}</p>
        <hr>
    `;

    order.items.forEach(function(item) {

        receiptHTML += `
            <p>
                ${item.name} x ${item.quantity}
                - Rs. ${(item.price * item.quantity).toFixed(2)}
            </p>
        `;
    });

    receiptHTML += `
        <hr>
        <h3>Total: Rs. ${Number(order.total).toFixed(2)}</h3>
        <p>Thank you for shopping with us!</p>
    `;

    receipt.innerHTML = receiptHTML;
}

function viewReceipt(id) {

    let order = orders.find(function(item) {
        return item.id === id;
    });

    if (order) {
        generateReceipt(order);
    }
}

function printReceipt() {
    window.print();
}

// =====================================
// INITIAL DISPLAY
// =====================================

displayProducts("All");
displayCart();
displayCustomers();
displayOrders();
