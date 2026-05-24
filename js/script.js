// FORMAT RUPIAH
const rupiah = (n) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(n);
};

let selectedItem = null;
let selectedLevel = "Normal";
let qty = 1;
let cart = [];

// open modal
function openModal(nama, harga, img, isSpicy) {
  selectedItem = { nama, harga, img };

  // reset state
  qty = 1;
  selectedLevel = "Normal";

  document.getElementById("qty").innerText = 1;

  // ambil spicy section
  const spicySection = document.getElementById("spicySection");

  if (isSpicy) {
    spicySection.classList.remove("hidden");

    // reset tombol pedas
    document.querySelectorAll(".level-btn").forEach(btn =>
      btn.classList.remove("active")
    );

    // set default ke Normal
    const firstBtn = document.querySelectorAll(".level-btn")[0];
    if (firstBtn) firstBtn.classList.add("active");

  } else {
    spicySection.classList.add("hidden");
    selectedLevel = ""; // minuman ga perlu level pedas
  }

  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("modalTitle").innerText = nama;
  document.getElementById("modalPrice").innerText = rupiah(harga);
  document.getElementById("modalImg").src = img;

  setTimeout(() => {
    document.getElementById("modalBackdrop").classList.remove("opacity-0");
    document.getElementById("modalCard").classList.remove("opacity-0", "scale-95");
  }, 10);
}

// CLOSE MODAL
function closeModal() {
  document.getElementById("modalBackdrop").classList.add("opacity-0");
  document.getElementById("modalCard").classList.add("opacity-0", "scale-95");

  setTimeout(() => {
    document.getElementById("modal").classList.add("hidden");
  }, 200);
}

// LEVEL
function selectLevel(el, level) {
  selectedLevel = level;

  document.querySelectorAll(".level-btn").forEach(btn =>
    btn.classList.remove("active")
  );

  el.classList.add("active");
}

// QTY
function plusQty() {
  qty++;
  document.getElementById("qty").innerText = qty;
}

function minusQty() {
  if (qty > 1) {
    qty--;
    document.getElementById("qty").innerText = qty;
  }
}

// ADD TO CART
function addFromModal() {
  if (!selectedItem) return;

  cart.push({
    nama: selectedItem.nama,
    harga: selectedItem.harga,
    level: selectedLevel,
    qty: qty
  });

  saveCart();
  updateCartCount();
  renderCart();

  closeModal();

  // reset lagi
  qty = 1;
  selectedLevel = "Normal";
}

// 🔥 UPDATE BADGE (SUDAH DIPERBAIKI UTK VERSI HP)
function updateCartCount() {
  let total = 0;
  cart.forEach(item => total += item.qty);

  // 1. Update angka di tombol melayang bawah (selalu ada di HP & Desktop)
  const cartCountEl = document.getElementById("cartCount");
  if (cartCountEl) {
    cartCountEl.innerText = total;
  }

  // 2. Update angka di Navbar Desktop (Gunakan validasi IF agar tidak error di HP)
  const navbarCartCountEl = document.getElementById("navbarCartCount");
  if (navbarCartCountEl) {
    navbarCartCountEl.innerText = total;
  }
}

// CHECKOUT WA
function checkoutWA() {
  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  const nama = document.getElementById("custName").value;
  const alamat = document.getElementById("custAddress").value;
  const catatan = document.getElementById("custNote").value;

  let text = "Halo saya mau order:\n\n";

  if (nama) text += `Nama: ${nama}\n`;
  if (alamat) text += `Alamat: ${alamat}\n`;
  if (catatan) text += `Catatan: ${catatan}\n`;

  text += "\n";

  let total = 0;

  cart.forEach((item, i) => {
    let subtotal = item.qty * item.harga;
    total += subtotal;

    text += `${i+1}. ${item.nama}${item.level ? " (" + item.level + ")" : ""} x${item.qty} - ${rupiah(subtotal)}\n`;
  });

  text += `\nSubtotal: ${rupiah(total)}`;
  text += `\nTotal: ${rupiah(total)}`;

  const url = "https://wa.me/6288971827752?text=" + encodeURIComponent(text);
  window.location.href = url;

  // reset
  cart = [];
  saveCart();
  updateCartCount();
  renderCart();

  document.getElementById("custName").value = "";
  document.getElementById("custAddress").value = "";
  document.getElementById("custNote").value = "";
}

function openCart() {
  const popup = document.getElementById("cartPopup");
  const backdrop = document.getElementById("cartBackdrop");
  const panel = document.getElementById("cartPanel");

  popup.classList.remove("hidden");

  setTimeout(() => {
    backdrop.classList.remove("opacity-0");
    panel.classList.remove("translate-y-full");
  }, 10);
}

function closeCart() {
  const backdrop = document.getElementById("cartBackdrop");
  const panel = document.getElementById("cartPanel");

  backdrop.classList.add("opacity-0");
  panel.classList.add("translate-y-full");

  setTimeout(() => {
    document.getElementById("cartPopup").classList.add("hidden");
  }, 200);
}

// RENDER CART
function renderCart() {
  const container = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");

  if (!container || !totalEl) return;

  container.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    let subtotal = item.qty * item.harga;
    total += subtotal;

    container.innerHTML += `
      <div class="flex justify-between items-center border rounded-lg p-3">
        <div>
          <p class="text-sm font-medium">${item.nama}</p>
            <p class="text-xs text-zinc-500">
                ${item.level ? item.level + " • " : ""}x${item.qty}
            </p>
        </div>

        <div class="text-right">
          <p class="text-sm">${rupiah(subtotal)}</p>
          <button onclick="removeItem(${index})"
            class="text-xs text-red-500">Hapus</button>
        </div>
      </div>
    `;
  });

  totalEl.innerHTML = `
    <div class="text-sm">Subtotal: ${rupiah(total)}</div>
    <div class="font-bold mt-1">Total: ${rupiah(total)}</div>
  `;
}

// REMOVE
function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

// STORAGE
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  const data = localStorage.getItem("cart");

  if (data) {
    cart = JSON.parse(data);
    updateCartCount();
    renderCart();
  }
}

function saveCustomer() {
  // Tambahkan validasi agar tidak error jika dijalankan sebelum elemen di-load penuh
  const nameEl = document.getElementById("custName");
  const addrEl = document.getElementById("custAddress");
  if (nameEl) localStorage.setItem("custName", nameEl.value);
  if (addrEl) localStorage.setItem("custAddress", addrEl.value);
}

function loadCustomer() {
  const nameEl = document.getElementById("custName");
  const addrEl = document.getElementById("custAddress");
  if (nameEl) nameEl.value = localStorage.getItem("custName") || "";
  if (addrEl) addrEl.value = localStorage.getItem("custAddress") || "";
}

// INIT
loadCart();
loadCustomer();

// AOS
if (typeof AOS !== "undefined") {
  AOS.init({
    duration: 1000,
    once: true,
    easing: 'ease-out-cubic'
  });
}
