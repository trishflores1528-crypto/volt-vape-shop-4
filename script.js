// ===================== AGE VERIFICATION =====================
const AGE_KEY = 'volt_age_verified';
const ageModal = document.getElementById('age-modal');
const exitScreen = document.getElementById('exit-screen');
const siteContent = document.getElementById('site-content');

function unlockSite() {
  ageModal.classList.add('hidden');
  siteContent.classList.remove('hidden');
}

if (sessionStorage.getItem(AGE_KEY) === 'yes') {
  unlockSite();
}

document.getElementById('age-yes').addEventListener('click', () => {
  sessionStorage.setItem(AGE_KEY, 'yes');
  unlockSite();
});

document.getElementById('age-no').addEventListener('click', () => {
  ageModal.classList.add('hidden');
  exitScreen.classList.remove('hidden');
});

// ===================== CART STATE =====================
let cart = [];

const cartToggle = document.getElementById('cart-toggle');
const cartPanel = document.getElementById('cart-panel');
const cartOverlay = document.getElementById('cart-overlay');
const cartClose = document.getElementById('cart-close');
const cartItemsEl = document.getElementById('cart-items');
const cartEmptyEl = document.getElementById('cart-empty');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

function openCart() {
  cartPanel.classList.remove('translate-x-full');
  cartOverlay.classList.remove('hidden');
}

function closeCart() {
  cartPanel.classList.add('translate-x-full');
  cartOverlay.classList.add('hidden');
}

cartToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function formatPeso(amount) {
  return '₱' + amount.toLocaleString('en-PH');
}

function addToCart(id, name, price) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  renderCart();
  openCart();
}

function updateQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  renderCart();
}

function renderCart() {
  cartItemsEl.querySelectorAll('.cart-line').forEach((el) => el.remove());

  if (cart.length === 0) {
    cartEmptyEl.classList.remove('hidden');
    checkoutBtn.disabled = true;
  } else {
    cartEmptyEl.classList.add('hidden');
    checkoutBtn.disabled = false;
  }

  let total = 0;
  let count = 0;

  cart.forEach((item) => {
    total += item.price * item.qty;
    count += item.qty;

    const line = document.createElement('div');
    line.className = 'cart-line flex items-center justify-between gap-3 bg-ink rounded-xl p-3 fade-in';
    line.innerHTML = `
      <div class="min-w-0">
        <p class="text-sm font-semibold truncate">${item.name}</p>
        <p class="text-xs text-gray-500">${formatPeso(item.price)} each</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button class="qty-minus w-7 h-7 rounded-md bg-panel border border-gray-700 hover:border-neon" data-id="${item.id}">-</button>
        <span class="text-sm w-4 text-center">${item.qty}</span>
        <button class="qty-plus w-7 h-7 rounded-md bg-panel border border-gray-700 hover:border-neon" data-id="${item.id}">+</button>
      </div>
    `;
    cartItemsEl.appendChild(line);
  });

  cartItemsEl.querySelectorAll('.qty-minus').forEach((btn) => {
    btn.addEventListener('click', () => updateQty(btn.dataset.id, -1));
  });
  cartItemsEl.querySelectorAll('.qty-plus').forEach((btn) => {
    btn.addEventListener('click', () => updateQty(btn.dataset.id, 1));
  });

  cartCountEl.textContent = count;
  cartTotalEl.textContent = formatPeso(total);
}

document.querySelectorAll('.add-to-cart').forEach((btn) => {
  btn.addEventListener('click', () => {
    addToCart(btn.dataset.id, btn.dataset.name, Number(btn.dataset.price));
  });
});

// ===================== CHECKOUT MODAL =====================
const checkoutModal = document.getElementById('checkout-modal');
const checkoutSummary = document.getElementById('checkout-summary');
const checkoutTotal = document.getElementById('checkout-total');
const orderSummaryField = document.getElementById('order_summary_field');
const orderTotalField = document.getElementById('order_total_field');

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) return;

  checkoutSummary.innerHTML = '';
  let total = 0;
  const summaryLines = [];

  cart.forEach((item) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    summaryLines.push(`${item.name} x${item.qty} — ${formatPeso(lineTotal)}`);

    const row = document.createElement('div');
    row.className = 'flex justify-between';
    row.innerHTML = `<span>${item.name} x${item.qty}</span><span>${formatPeso(lineTotal)}</span>`;
    checkoutSummary.appendChild(row);
  });

  checkoutTotal.textContent = formatPeso(total);
  orderSummaryField.value = summaryLines.join('; ');
  orderTotalField.value = formatPeso(total);

  closeCart();
  checkoutModal.classList.remove('hidden');
});

document.getElementById('checkout-close').addEventListener('click', () => {
  checkoutModal.classList.add('hidden');
});
