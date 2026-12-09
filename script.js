const dresses = [
  { id: 1, name: "Olive Metallic Pleated Maxi", category: "Maxi", price: 800, isNew: true, baseName: "dress1" },
  { id: 2, name: "Vintage Rose Ruffle Maxi", category: "Maxi", price: 800, isNew: true, baseName: "dress2" },
  { id: 3, name: "Butter Yellow Lace One-Shoulder", category: "Maxi", price: 800, isNew: true, baseName: "dress3" },
  { id: 4, name: "Crimson Lace Sleeve Gown", category: "Formal", price: 1000, isNew: true, baseName: "dress4" },
  { id: 5, name: "Espresso Royal Lace Dress", category: "Formal", price: 1000, isNew: false, baseName: "dress5" },
  { id: 6, name: "Midnight Navy Satin Gown", category: "Formal", price: 1000, isNew: false, baseName: "dress6" },
  { id: 7, name: "Ivory Draped Couture Gown", category: "Formal", price: 1000, isNew: false, baseName: "dress7" },
  { id: 8, name: "Lilac Chiffon & Satin Maxi", category: "Maxi", price: 800, isNew: false, baseName: "dress8" }
];

let cart = [];
let currentUser = null;
let selectedSizes = { 1: "M", 2: "M", 3: "M", 4: "M", 5: "M", 6: "M", 7: "M", 8: "M" };
let currentFilter = "new";

// Load saved images from browser storage if uploaded previously
let savedImages = JSON.parse(localStorage.getItem("redRosesImages") || "{}");

function handleImgError(imgEl, baseName) {
  const step = parseInt(imgEl.dataset.step || "0", 10);
  const extensions = [".jpg", ".jpeg", ".png", ".webp", ".png.jpg", ".jpg.jpg"];
  
  if (step < extensions.length) {
    imgEl.dataset.step = step + 1;
    imgEl.src = baseName + extensions[step];
  } else {
    imgEl.onerror = null; // Prevent repeated error triggers
    imgEl.style.display = "none";
    const fallback = imgEl.parentElement.querySelector(".fallback-msg");
    if (fallback) fallback.style.display = "block";
  }
}

// Upload photo directly from any folder on your PC
function uploadDressImage(event, dressId) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    savedImages[dressId] = e.target.result;
    try {
      localStorage.setItem("redRosesImages", JSON.stringify(savedImages));
    } catch (err) {
      console.log("Image displayed for current session.");
    }
    renderProducts(currentFilter);
  };
  reader.readAsDataURL(file);
}

function selectSize(dressId, size, btnElement) {
  selectedSizes[dressId] = size;
  const parent = btnElement.parentElement;
  parent.querySelectorAll(".size-btn").forEach(btn => btn.classList.remove("selected"));
  btnElement.classList.add("selected");
}

function renderProducts(filter) {
  currentFilter = filter;
  const grid = document.getElementById("productGrid");
  const heading = document.getElementById("sectionHeading");
  grid.innerHTML = "";

  let filtered = dresses;
  if (filter === "new") {
    filtered = dresses.filter(d => d.isNew);
    heading.innerText = "What's New";
  } else if (filter === "all") {
    heading.innerText = "All Dresses";
  } else {
    filtered = dresses.filter(d => d.category === filter);
    heading.innerText = `${filter} Dresses`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center; padding: 40px 0;">No dresses available in this section yet.</p>`;
    return;
  }

  filtered.forEach(dress => {
    const currentSize = selectedSizes[dress.id] || "M";
    const sizes = ["S", "M", "L", "XL"];
    
    const sizeButtonsHTML = sizes.map(sz => `
      <button type="button" 
        class="size-btn ${sz === currentSize ? 'selected' : ''}" 
        onclick="selectSize(${dress.id}, '${sz}', this)">
        ${sz}
      </button>
    `).join("");

    const customImg = savedImages[dress.id];
    const imgSrc = customImg ? customImg : `${dress.baseName}.png`;
    const errorHandler = customImg ? "" : `onerror="handleImgError(this, '${dress.baseName}')"`;

    grid.innerHTML += `
      <div class="card">
        <div class="card-img">
          ${dress.isNew ? '<span class="tag-new">NEW</span>' : ''}
          
          <label style="position:absolute; top:12px; right:12px; background:rgba(10,10,12,0.85); color:#fff; border:1px solid #c8102e; padding:4px 9px; border-radius:4px; font-size:11px; cursor:pointer; z-index:5;">
            
    
            <input type="file" accept="image/*" style="display:none;" onchange="uploadDressImage(event, ${dress.id})">
          </label>

          <img src="${imgSrc}" data-step="0" ${errorHandler} alt="${dress.name}">
          
          <div class="fallback-msg" style="display:none; text-align:center; padding:20px; color:#9e9ea7; font-size:13px;">
            Click <strong style="color:#c8102e;">📷 Set Photo</strong> at the top right to choose this dress image
          </div>
        </div>
        <div class="card-body">
          <div class="card-cat">${dress.category}</div>
          <h3 class="card-title">${dress.name}</h3>
          
          <div class="size-selector">
            <span class="size-label">Size:</span>
            ${sizeButtonsHTML}
          </div>

          <div class="card-footer">
            <span class="price">${dress.price} EGP</span>
            <button class="btn-primary" onclick="addToCart(${dress.id})">Add to Bag</button>
          </div>
        </div>
      </div>
    `;
  });
}

function toggleDrawer() {
  const drawer = document.getElementById("drawer");
  const overlay = document.getElementById("drawerOverlay");
  const isOpen = drawer.classList.contains("open");
  
  if (isOpen) {
    drawer.classList.remove("open");
    overlay.style.display = "none";
  } else {
    drawer.classList.add("open");
    overlay.style.display = "block";
  }
}

function filterCategory(cat, btn) {
  document.querySelectorAll(".nav-link").forEach(el => el.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(cat);
  toggleDrawer();
}

function addToCart(id) {
  const item = dresses.find(d => d.id === id);
  const chosenSize = selectedSizes[id] || "M";
  cart.push({ ...item, chosenSize });
  updateCartUI();
}

function updateCartUI() {
  document.getElementById("cartCount").innerText = cart.length;
  const container = document.getElementById("cartItemsContainer");
  const subtotalEl = document.getElementById("cartSubtotal");
  const shippingEl = document.getElementById("shippingFeeDisplay");
  const totalEl = document.getElementById("cartTotal");
  const citySelect = document.getElementById("citySelect");

  if (cart.length === 0) {
    container.innerHTML = `<p class="empty-msg">Your bag is empty.</p>`;
    subtotalEl.innerText = "0";
    shippingEl.innerText = "0";
    totalEl.innerText = "0";
    return;
  }

  let subtotal = 0;
  container.innerHTML = "";
  cart.forEach((item, index) => {
    subtotal += item.price;
    container.innerHTML += `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div class="cart-item-sub">${item.category} | Size: <strong>${item.chosenSize}</strong> | ${item.price} EGP</div>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
      </div>
    `;
  });

  const shippingFee = citySelect ? parseInt(citySelect.value, 10) : 50;
  const finalTotal = subtotal + shippingFee;

  subtotalEl.innerText = subtotal;
  shippingEl.innerText = shippingFee;
  totalEl.innerText = finalTotal;
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function openAuthModal() {
  document.getElementById("authModal").style.display = "flex";
}

function openCartModal() {
  updateCartUI();
  if (currentUser) {
    document.getElementById("checkoutMode").value = "Member";
    document.getElementById("shipName").value = currentUser;
  } else {
    document.getElementById("checkoutMode").value = "Guest";
  }
  document.getElementById("cartModal").style.display = "flex";
}

function closeModals() {
  document.getElementById("authModal").style.display = "none";
  document.getElementById("cartModal").style.display = "none";
}

function switchAuthTab(tab, btn) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("signinForm").classList.toggle("hidden", tab !== "signin");
  document.getElementById("signupForm").classList.toggle("hidden", tab !== "signup");
}

function handleAuth(e, action) {
  e.preventDefault();
  const signupName = document.getElementById("signupName").value;
  const loginEmail = document.getElementById("loginEmail").value;
  const name = signupName || (loginEmail ? loginEmail.split("@")[0] : "Member");
  
  currentUser = name;
  document.getElementById("userBtn").innerText = `👤 Hi, ${name}`;
  alert(`${action} successfully as ${name}!`);
  closeModals();
}

function continueAsGuest() {
  currentUser = null;
  document.getElementById("userBtn").innerText = `👤 Guest Mode`;
  closeModals();
  openCartModal();
}

function placeOrder(e) {
  e.preventDefault();
  if (cart.length === 0) {
    alert("Please add at least one dress to your bag first!");
    return;
  }
  const mode = document.getElementById("checkoutMode").value;
  const totalAmount = document.getElementById("cartTotal").innerText;
  alert(`Thank you! Your Red Roses order (${mode}) for ${totalAmount} EGP (including shipping) has been placed.`);
  cart = [];
  updateCartUI();
  closeModals();
}

renderProducts("new");
