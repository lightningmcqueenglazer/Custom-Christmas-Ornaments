
const products = [
  { id: 1, name: "Top Hat Ornament", price: 14, emoji: "🎩" },
  { id: 2, name: "Sword Ornament", price: 16, emoji: "⚔️" },
  { id: 3, name: "Skateboard Ornament", price: 15, emoji: "🛹" },
  { id: 4, name: "Guitar Ornament", price: 17, emoji: "🎸" }
];

const colors = [
  { name: "Blue", value: "#168de0" },
  { name: "Red", value: "#e53945" },
  { name: "Green", value: "#18864b" },
  { name: "Ivory", value: "#f4f0df" },
  { name: "Gold", value: "#e7b83f" },
  { name: "Purple", value: "#a66bca" }
];

let cart = [];
let currentProduct = null;
let selectedColor = colors[0].value;
let selectedRating = 0;

const pageIds = [
  "homePage", "productPage", "cartPage",
  "checkoutPage", "reviewsPage", "successPage"
];

function showPage(id) {
  pageIds.forEach(page =>
    document.getElementById(page).classList.add("hidden")
  );

  document.getElementById(id).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goHome() {
  showPage("homePage");
  history.replaceState(null, "", "#home");
}

function scrollToShop() {
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
}

function scrollToGallery() {
  document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
}

/* PRODUCT PHOTOS */

function getProductPhotos() {
  try {
    return JSON.parse(localStorage.getItem("ornamentLabProductPhotos")) || {};
  } catch {
    return {};
  }
}

function renderProducts() {
  const photos = getProductPhotos();

  document.getElementById("productGrid").innerHTML =
    products.map(product => `
      <div class="product-card">
        <div class="product-image">
          ${photos[product.id]
            ? `<img src="${photos[product.id]}" alt="${safe(product.name)}">`
            : product.emoji}
        </div>
        <h3>${safe(product.name)}</h3>
        <p>Customize with your own name and color.</p>
        <p class="price">$${product.price.toFixed(2)}</p>
        <button class="primary full" onclick="openProduct(${product.id})">
          Customize
        </button>
      </div>
    `).join("");
}

function openProduct(id) {
  currentProduct = products.find(p => p.id === id);

  document.getElementById("detailTitle").textContent = currentProduct.name;
  document.getElementById("detailPrice").textContent =
    "$" + currentProduct.price.toFixed(2);

  const photo = getProductPhotos()[id];
  const previewPhoto = document.getElementById("previewPhoto");
  const previewEmoji = document.getElementById("previewEmoji");

  if (photo) {
    previewPhoto.src = photo;
    previewPhoto.classList.remove("hidden");
    previewEmoji.classList.add("hidden");
  } else {
    previewPhoto.classList.add("hidden");
    previewEmoji.classList.remove("hidden");
    previewEmoji.textContent = currentProduct.emoji;
  }

  document.getElementById("customName").value = "";
  document.getElementById("quantity").value = 1;
  selectedColor = colors[0].value;

  renderSwatches();
  updatePreview();
  showPage("productPage");
}

function renderSwatches() {
  document.getElementById("colorSwatches").innerHTML =
    colors.map(color => `
      <button
        class="swatch ${selectedColor === color.value ? "selected" : ""}"
        style="background:${color.value}"
        title="${color.name}"
        aria-label="${color.name}"
        onclick="pickColor('${color.value}')">
      </button>
    `).join("");
}

function pickColor(value) {
  selectedColor = value;
  renderSwatches();
  updatePreview();
}

function updatePreview() {
  const name = document.getElementById("customName").value.trim();

  document.getElementById("previewName").textContent = name || "Your Name";
  document.getElementById("ornamentPreview").style.color = selectedColor;

  document.getElementById("previewName").className =
    "font-" + document.getElementById("fontChoice").value;
}

function addDetailToCart() {
  if (!currentProduct) return;

  const quantity = Number(document.getElementById("quantity").value);

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    toast("Choose a quantity from 1 to 20.");
    return;
  }

  cart.push({
    name: currentProduct.name,
    price: currentProduct.price,
    emoji: currentProduct.emoji,
    customName: document.getElementById("customName").value.trim() || "No name",
    color: selectedColor,
    font: document.getElementById("fontChoice").value,
    quantity
  });

  refreshCount();
  toast("Added to cart!");
  openCart();
}

/* CART */

function refreshCount() {
  document.getElementById("cartCount").textContent =
    cart.reduce((sum, item) => sum + item.quantity, 0);
}

function cartSum() {
  return cart.reduce((sum, item) =>
    sum + item.price * item.quantity, 0
  );
}

function openCart() {
  if (!cart.length) {
    toast("Your cart is empty.");
    goHome();
    return;
  }

  renderCart();
  showPage("cartPage");
}

function renderCart() {
  document.getElementById("cartItems").innerHTML =
    cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-icon">${item.emoji}</div>
        <div class="cart-item-info">
          <h3>${safe(item.name)}</h3>
          <p>Name: ${safe(item.customName)}</p>
          <p>Quantity: ${item.quantity}</p>
          <p>$${(item.price * item.quantity).toFixed(2)}</p>
        </div>
        <button class="remove-button" onclick="removeItem(${index})">
          Remove
        </button>
      </div>
    `).join("");

  document.getElementById("cartTotal").textContent =
    "Total: $" + cartSum().toFixed(2);
}

function removeItem(index) {
  cart.splice(index, 1);
  refreshCount();

  if (!cart.length) {
    goHome();
    toast("Cart is now empty.");
  } else {
    renderCart();
  }
}

/* CHECKOUT */

function goCheckout() {
  if (!cart.length) {
    toast("Your cart is empty.");
    goHome();
    return;
  }

  renderCheckout();
  showPage("checkoutPage");
}

function renderCheckout() {
  document.getElementById("checkoutItems").innerHTML =
    cart.map(item => `
      <div class="summary-item">
        <span>${safe(item.name)} × ${item.quantity}</span>
        <span>$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join("");

  document.getElementById("checkoutTotal").textContent =
    "Total: $" + cartSum().toFixed(2);
}

// Format demo-only card input. Never submit or store card data.
document.getElementById("demoCard").addEventListener("input", function() {
  const digits = this.value.replace(/\D/g, "").slice(0, 16);
  this.value = digits.match(/.{1,4}/g)?.join(" ") || "";
});

document.getElementById("checkoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!cart.length) {
    toast("Your cart is empty.");
    goHome();
    return;
  }

  cart = [];
  refreshCount();
  this.reset();
  showPage("successPage");
});

/* REVIEWS */

function getReviews() {
  try {
    return JSON.parse(localStorage.getItem("ornamentLabReviews")) || [];
  } catch {
    return [];
  }
}

function openReviews() {
  renderReviews();
  showPage("reviewsPage");
  history.replaceState(null, "", "#reviews");
}

function setRating(rating) {
  selectedRating = rating;

  document.querySelectorAll("#ratingStars button").forEach((button, index) => {
    button.textContent = index < rating ? "★" : "☆";
  });
}

document.getElementById("reviewForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("reviewName").value.trim();
  const text = document.getElementById("reviewText").value.trim();

  if (!name || !text || selectedRating === 0) {
    toast("Complete all review fields and choose a rating.");
    return;
  }

  const reviews = getReviews();

  reviews.unshift({
    name,
    text,
    rating: selectedRating,
    date: new Date().toLocaleDateString()
  });

  try {
    localStorage.setItem("ornamentLabReviews", JSON.stringify(reviews));
  } catch {
    toast("Could not save your review.");
    return;
  }

  this.reset();
  setRating(0);
  renderReviews();
  toast("Review submitted!");
});

function renderReviews() {
  const container = document.getElementById("reviewsList");
  const reviews = getReviews();

  if (!reviews.length) {
    container.innerHTML = `
      <div class="empty-reviews">
        <h3>No reviews yet!</h3>
        <p>Be the first to leave a review.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = reviews.map((review, index) => `
    <div class="review-card">
      <h3>${safe(review.name)}</h3>
      <div class="review-stars">
        ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}
      </div>
      <p>${safe(review.text)}</p>
      <span class="review-date">${safe(review.date)}</span>
      <br>
      <button class="delete-review" onclick="deleteReview(${index})">
        Delete Review
      </button>
    </div>
  `).join("");
}

function deleteReview(index) {
  const password = prompt("Enter administrator password:");

  if (password === null) return;

  if (password !== "PINEAPPLE") {
    toast("Incorrect password.");
    return;
  }

  const reviews = getReviews();

  if (index < 0 || index >= reviews.length) return;

  reviews.splice(index, 1);
  localStorage.setItem("ornamentLabReviews", JSON.stringify(reviews));

  renderReviews();
  toast("Review deleted.");
}

/* PHOTO UPLOADS */

function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Choose an image."));
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {
      const img = new Image();

      img.onload = () => {
        const maxSize = 1000;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        canvas.getContext("2d").drawImage(
          img, 0, 0, canvas.width, canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };

      img.onerror = () => reject(new Error("Image could not load."));
      img.src = event.target.result;
    };

    reader.onerror = () => reject(new Error("Image could not be read."));
    reader.readAsDataURL(file);
  });
}

async function uploadProductPhoto(productId, input) {
  const file = input.files[0];
  if (!file) return;

  try {
    const photo = await compressPhoto(file);
    const photos = getProductPhotos();

    photos[productId] = photo;

    localStorage.setItem("ornamentLabProductPhotos", JSON.stringify(photos));

    renderProducts();

    if (currentProduct && currentProduct.id === productId) {
      document.getElementById("previewPhoto").src = photo;
      document.getElementById("previewPhoto").classList.remove("hidden");
      document.getElementById("previewEmoji").classList.add("hidden");
    }

    toast("Product photo uploaded!");
  } catch {
    toast("Photo couldn't be saved. Try a smaller image.");
  }

  input.value = "";
}

function renderGallery() {
  const container = document.getElementById("photoGallery");
  let gallery = [];

  try {
    gallery = JSON.parse(localStorage.getItem("ornamentLabGallery")) || [];
  } catch {
    gallery = [];
  }

  if (!gallery.length) {
    container.innerHTML = `
      <p class="empty-gallery">Your gallery is ready for photos!</p>
    `;
    return;
  }

  container.innerHTML = gallery.map((photo, index) => `
    <div class="gallery-photo">
      <img src="${photo}" alt="Ornament Lab gallery photo">
      <button class="delete-review" onclick="deleteGalleryPhoto(${index})">
        Remove Photo
      </button>
    </div>
  `).join("");
}

async function uploadGalleryPhotos(input) {
  const files = Array.from(input.files || []);
  if (!files.length) return;

  try {
    const gallery = JSON.parse(
      localStorage.getItem("ornamentLabGallery") || "[]"
    );

    const available = Math.max(0, 8 - gallery.length);

    if (!available) {
      toast("Gallery is full. Maximum 8 photos.");
      input.value = "";
      return;
    }

    for (const file of files.slice(0, available)) {
      gallery.push(await compressPhoto(file));
    }

    localStorage.setItem("ornamentLabGallery", JSON.stringify(gallery));
    renderGallery();
    toast("Gallery photos uploaded!");
  } catch {
    toast("Couldn't save photos. Try fewer or smaller images.");
  }

  input.value = "";
}

function deleteGalleryPhoto(index) {
  if (!confirm("Remove this photo?")) return;

  const gallery = JSON.parse(
    localStorage.getItem("ornamentLabGallery") || "[]"
  );

  gallery.splice(index, 1);
  localStorage.setItem("ornamentLabGallery", JSON.stringify(gallery));

  renderGallery();
  toast("Photo removed.");
}

/* HELPERS */

function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function toast(message) {
  const box = document.getElementById("toast");

  box.textContent = message;
  box.style.display = "block";

  clearTimeout(window.toastTimeout);

  window.toastTimeout = setTimeout(() => {
    box.style.display = "none";
  }, 2500);
}

/* START WEBSITE */

renderProducts();
renderReviews();
renderGallery();
refreshCount();
