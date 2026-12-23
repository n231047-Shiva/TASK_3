
// Variables and scope
let cart = [];
const gstRate = 0.05;

// Function declaration
function welcomeMessage() {
    console.log("Welcome to CraveCraft!");
}

welcomeMessage();

// Function expression
const canteenName = function() {
    return "CraveCraft Campus Kitchen";
};

// Arrow function
const calculateGST = amount => amount * gstRate;

// Anonymous function
setTimeout(function() {
    console.log("Thank you for visiting CraveCraft!");
}, 2000);

// IIFE
(function() {
    console.log("Canteen website loaded successfully!");
})();

// Add food to cart
function addToCart(name, price) {
    let existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    updateCart();
    alert(name + " added to cart!");
}

// Increase quantity
function increaseQuantity(index) {
    cart[index].quantity++;
    updateCart();
}

// Decrease quantity
function decreaseQuantity(index) {
    cart[index].quantity--;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}

// Remove item
function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

// Update cart and bill
function updateCart() {
    const cartItems = document.getElementById("cartItems");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    let subtotal = 0;

    cart.forEach((item, index) => {
        subtotal += item.price * item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong>
                    <p>₹${item.price} × ${item.quantity}</p>
                </div>

                <div class="cart-controls">
                    <button onclick="decreaseQuantity(${index})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="increaseQuantity(${index})">+</button>
                    <button class="remove"
                    onclick="removeItem(${index})">Remove</button>
                </div>
            </div>
        `;
    });

    let gst = calculateGST(subtotal);
    let discount = document.getElementById("discount").checked
        ? subtotal * 0.10
        : 0;

    let total = subtotal + gst - discount;

    document.getElementById("subtotal").textContent =
        subtotal.toFixed(2);

    document.getElementById("gst").textContent =
        gst.toFixed(2);

    document.getElementById("total").textContent =
        total.toFixed(2);
}

// Search food items
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("keyup", filterFood);

// Category filters
let activeCategory = "All";

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        activeCategory = this.dataset.category;
        filterFood();
    });
});

// Search and category filtering
function filterFood() {
    let searchValue = searchInput.value.toLowerCase();

    let cards = document.querySelectorAll(".food-card");
    let visibleCount = 0;

    cards.forEach(card => {
        let foodName =
            card.querySelector("h3").textContent.toLowerCase();

        let category = card.dataset.category;

        let matchesSearch = foodName.includes(searchValue);

        let matchesCategory =
            activeCategory === "All" ||
            category === activeCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    document.getElementById("noResults").hidden =
        visibleCount !== 0;
}

// Student discount event
document.getElementById("discount").addEventListener(
    "change",
    updateCart
);

// Mouse event
document.querySelector("header").addEventListener(
    "mouseover",
    function() {
        console.log("Mouse entered the header!");
    }
);

// Keyboard event
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        searchInput.value = "";
        activeCategory = "All";

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelector('[data-category="All"]')
            .classList.add("active");

        filterFood();
    }
});

// Custom event
const orderPlaced = new Event("orderPlaced");

document.addEventListener("orderPlaced", function() {
    console.log("A new order has been placed!");
});

// Checkout
function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty! Please add food items.");
        return;
    }

    let customerName = prompt("Enter your name:");

    if (customerName === null || customerName.trim() === "") {
        alert("Please enter your name.");
        return;
    }

    let confirmation = confirm(
        "Hello " + customerName +
        "! Do you want to confirm your order?"
    );

    if (confirmation) {
        alert(
            "Thank you " + customerName +
            "! Your order has been placed successfully."
        );

        document.dispatchEvent(orderPlaced);

        cart = [];
        document.getElementById("discount").checked = false;
        updateCart();
    } else {
        alert("Your order was not confirmed.");
    }
}

// Display initial cart
updateCart();
function addToCart(name, price) {

    let existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    saveCart();

    alert(name + " added to cart!");
}

// =================================
// DELIVERY LOCATION MAP
// =================================

let deliveryMap;
let deliveryMarker;
let selectedLatitude = null;
let selectedLongitude = null;

// Initialize map when cart page loads
function initializeDeliveryMap() {

    const mapElement = document.getElementById("deliveryMap");

    // Run only on cart page
    if (!mapElement) return;

    // Default map location: Nuzvid, Andhra Pradesh
    const defaultLocation = [16.7881, 80.8450];

    deliveryMap = L.map("deliveryMap").setView(
        defaultLocation,
        15
    );

    // OpenStreetMap layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(deliveryMap);

    // Add initial marker
    deliveryMarker = L.marker(defaultLocation, {
        draggable: true
    }).addTo(deliveryMap);

    deliveryMarker.bindPopup("Your delivery location").openPopup();

    // Save initial coordinates
    updateLocation(defaultLocation[0], defaultLocation[1]);

    // Click map to select location
    deliveryMap.on("click", function(event) {

        const lat = event.latlng.lat;
        const lng = event.latlng.lng;

        setMarker(lat, lng);

    });

    // Drag marker to change location
    deliveryMarker.on("dragend", function(event) {

        const position = event.target.getLatLng();

        updateLocation(position.lat, position.lng);

    });

    // Current location button
    document.getElementById("useLocation")
        .addEventListener("click", function() {

            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser.");
                return;
            }

            document.getElementById("locationStatus").textContent =
                "Getting your current location...";

            navigator.geolocation.getCurrentPosition(

                function(position) {

                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    setMarker(lat, lng);

                    deliveryMap.setView([lat, lng], 17);

                    document.getElementById("locationStatus").textContent =
                        "Current location selected successfully!";

                },

                function(error) {

                    document.getElementById("locationStatus").textContent =
                        "Unable to access location. Please select it manually.";

                }

            );

        });

}

// Update marker position
function setMarker(lat, lng) {

    deliveryMarker.setLatLng([lat, lng]);

    updateLocation(lat, lng);

    deliveryMarker.bindPopup("Selected Delivery Location").openPopup();

}

// Display coordinates
function updateLocation(lat, lng) {

    selectedLatitude = lat;
    selectedLongitude = lng;

    document.getElementById("latitude").textContent =
        lat.toFixed(6);

    document.getElementById("longitude").textContent =
        lng.toFixed(6);

    document.getElementById("locationStatus").textContent =
        "Delivery location selected!";
}

// Initialize after page loads
initializeDeliveryMap();
