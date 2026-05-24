/* -------------------------------------------------------------
 * ShopEasy E-Commerce JavaScript Logic
 * Includes: Cart operations, detail modal, login modal,
 * theme toggle, newsletter, and animated toast system.
 * ------------------------------------------------------------- */

// 1. Mock Product Database
const PRODUCTS = {
  1: {
    id: 1,
    name: "Premium Sports Shoes",
    price: 999,
    category: "Footwear",
    image: "images/shoes.png",
    tag: "Featured",
    rating: 4.9,
    stars: 5,
    desc: "Engineered with breathable mesh and responsive ultra-glow carbon-fiber foam, these premium sports shoes provide unparalleled comfort and energy return for daily running and high-impact training. Features include a non-slip outsole and sleek reflective patterns for low-light visibility."
  },
  2: {
    id: 2,
    name: "Luxury Smart Watch",
    price: 1499,
    category: "Accessories",
    image: "images/watch.png",
    tag: "Trending",
    rating: 4.8,
    stars: 4.5,
    desc: "A masterpiece of digital craftsmanship. Seamlessly features an always-on 1.4-inch AMOLED sapphire glass display, advanced continuous heart rate analytics, integrated sleep tracking, GPS navigation, and up to 7 days of active battery life. Wrapped in a stunning surgical-grade steel bezel and high-grade leather strap."
  }
};

// 2. State Management
let cart = [];
let currentUser = null;

// 3. Document Elements
const themeToggleBtn = document.getElementById('theme-toggle');
const cartTriggerBtn = document.getElementById('cart-trigger');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartOverlay = document.getElementById('cart-overlay');
const cartDrawer = document.getElementById('cart-drawer');
const cartEmptyState = document.getElementById('cart-empty-state');
const cartItemsList = document.getElementById('cart-items-list');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSummaryPanel = document.getElementById('cart-summary-panel');
const cartBadge = document.getElementById('cart-badge');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const cartShopNowBtn = document.getElementById('cart-shop-now');

const openLoginBtn = document.getElementById('open-login-btn');
const closeLoginBtn = document.getElementById('close-login-btn');
const loginModalOverlay = document.getElementById('login-modal-overlay');
const userStatusText = document.getElementById('user-status-text');
const loginTab = document.getElementById('tab-login');
const signupTab = document.getElementById('tab-signup');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

const productModalOverlay = document.getElementById('product-modal-overlay');
const closeProductModalBtn = document.getElementById('close-product-modal-btn');
const modalProductImg = document.getElementById('modal-product-img');
const modalProductTag = document.getElementById('modal-product-tag');
const modalProductName = document.getElementById('modal-product-name');
const modalProductStars = document.getElementById('modal-product-stars');
const modalProductRatingVal = document.getElementById('modal-product-rating-val');
const modalProductPrice = document.getElementById('modal-product-price');
const modalProductDesc = document.getElementById('modal-product-desc');
const modalAddToCartBtn = document.getElementById('modal-add-to-cart-btn');

const newsletterForm = document.getElementById('newsletter-form');

// -------------------------------------------------------------
// 4. Toast Notification Utility
// -------------------------------------------------------------
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const iconName = type === 'success' ? 'check-circle' : 'info';
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <span class="toast-message">${message}</span>
  `;
  
  container.appendChild(toast);
  lucide.createIcons();
  
  // Slide out and remove toast
  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards';
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3000);
}

// -------------------------------------------------------------
// 5. Theme Toggle Logic (Light / Dark)
// -------------------------------------------------------------
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    document.body.classList.remove('dark-theme');
  } else {
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
  }
}

themeToggleBtn.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark-theme');
  if (isDark) {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    localStorage.setItem('theme', 'light');
    showToast('Switched to Light Theme', 'info');
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    localStorage.setItem('theme', 'dark');
    showToast('Switched to Dark Theme', 'info');
  }
});

// -------------------------------------------------------------
// 6. E-Commerce Cart Logic
// -------------------------------------------------------------
function toggleCart(isOpen) {
  if (isOpen) {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    cartDrawer.setAttribute('aria-hidden', 'false');
  } else {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }
}

cartTriggerBtn.addEventListener('click', () => toggleCart(true));
closeCartBtn.addEventListener('click', () => toggleCart(false));
cartOverlay.addEventListener('click', () => toggleCart(false));
cartShopNowBtn.addEventListener('click', () => toggleCart(false));

// Update Quantity
function updateQuantity(productId, amount) {
  const cartItem = cart.find(item => item.id === productId);
  if (!cartItem) return;
  
  cartItem.quantity += amount;
  if (cartItem.quantity <= 0) {
    cart = cart.filter(item => item.id !== productId);
    showToast(`${PRODUCTS[productId].name} removed from cart`, 'info');
  }
  
  renderCart();
}

// Add to Cart
function addToCart(productId) {
  const product = PRODUCTS[productId];
  if (!product) return;
  
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
    showToast(`Added another ${product.name} to cart`);
  } else {
    cart.push({ id: productId, quantity: 1 });
    showToast(`${product.name} added to cart`);
  }
  
  // Animation feedback on the main add-to-cart button
  const triggerBtns = document.querySelectorAll(`.add-to-cart-btn[data-id="${productId}"]`);
  triggerBtns.forEach(btn => {
    const originalText = btn.innerHTML;
    btn.innerHTML = `<i data-lucide="check"></i> Added!`;
    btn.style.background = '#10B981';
    btn.style.borderColor = '#10B981';
    btn.style.color = '#fff';
    lucide.createIcons();
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      lucide.createIcons();
    }, 1500);
  });

  renderCart();
}

// Remove completely from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  showToast(`${PRODUCTS[productId].name} removed from cart`, 'info');
  renderCart();
}

// Render Cart Drawer Content
function renderCart() {
  // Update badge count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.innerText = totalItems;
  
  if (cart.length === 0) {
    cartEmptyState.style.display = 'flex';
    cartItemsList.style.display = 'none';
    cartSummaryPanel.style.display = 'none';
    return;
  }
  
  cartEmptyState.style.display = 'none';
  cartItemsList.style.display = 'flex';
  cartSummaryPanel.style.display = 'block';
  
  // Populate cart items
  cartItemsList.innerHTML = '';
  let subtotal = 0;
  
  cart.forEach(item => {
    const product = PRODUCTS[item.id];
    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;
    
    const cartItemEl = document.createElement('div');
    cartItemEl.className = 'cart-item';
    cartItemEl.innerHTML = `
      <div class="cart-item-img-wrap">
        <img src="${product.image}" alt="${product.name}" class="cart-item-img">
      </div>
      <div class="cart-item-details">
        <div>
          <h4 class="cart-item-name">${product.name}</h4>
          <span class="cart-item-price">₹${product.price.toLocaleString('en-IN')}</span>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-controls">
            <button class="qty-btn dec-qty" data-id="${item.id}" aria-label="Decrease quantity">
              <i data-lucide="minus"></i>
            </button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn inc-qty" data-id="${item.id}" aria-label="Increase quantity">
              <i data-lucide="plus"></i>
            </button>
          </div>
          <button class="remove-item-btn" data-id="${item.id}" aria-label="Remove item">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `;
    cartItemsList.appendChild(cartItemEl);
  });
  
  cartSubtotalEl.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
  cartTotalEl.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
  lucide.createIcons();
}

// Delegation for Cart Item actions (+ / - / remove)
cartItemsList.addEventListener('click', (e) => {
  const target = e.target;
  const decBtn = target.closest('.dec-qty');
  const incBtn = target.closest('.inc-qty');
  const removeBtn = target.closest('.remove-item-btn');
  
  if (decBtn) {
    const id = parseInt(decBtn.getAttribute('data-id'));
    updateQuantity(id, -1);
  } else if (incBtn) {
    const id = parseInt(incBtn.getAttribute('data-id'));
    updateQuantity(id, 1);
  } else if (removeBtn) {
    const id = parseInt(removeBtn.getAttribute('data-id'));
    removeFromCart(id);
  }
});

// Checkout Action
checkoutBtn.addEventListener('click', () => {
  const total = cartTotalEl.innerText;
  
  // Show spinner or animated text
  checkoutBtn.disabled = true;
  const originalText = checkoutBtn.innerHTML;
  checkoutBtn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Processing Payment...`;
  lucide.createIcons();
  
  setTimeout(() => {
    showToast(`Order Placed! Thank you for purchasing for ${total}.`, 'success');
    cart = [];
    renderCart();
    toggleCart(false);
    
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = originalText;
    lucide.createIcons();
  }, 2000);
});

// Setup click event for Product cards Add-to-Cart
document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const id = parseInt(btn.getAttribute('data-id'));
    addToCart(id);
  });
});

// -------------------------------------------------------------
// 7. Product Detail Modal Logic
// -------------------------------------------------------------
function openProductModal(productId) {
  const product = PRODUCTS[productId];
  if (!product) return;
  
  modalProductImg.src = product.image;
  modalProductImg.alt = product.name;
  modalProductName.innerText = product.name;
  modalProductPrice.innerText = `₹${product.price.toLocaleString('en-IN')}`;
  modalProductDesc.innerText = product.desc;
  modalProductTag.innerText = product.tag;
  modalProductRatingVal.innerText = `(${product.rating})`;
  
  // Configure rating stars
  modalProductStars.innerHTML = '';
  const fullStars = Math.floor(product.stars);
  const hasHalf = product.stars % 1 !== 0;
  
  for (let i = 0; i < 5; i++) {
    const star = document.createElement('i');
    if (i < fullStars) {
      star.setAttribute('data-lucide', 'star');
      star.className = 'star-filled';
    } else if (i === fullStars && hasHalf) {
      star.setAttribute('data-lucide', 'star-half');
      star.className = 'star-filled';
    } else {
      star.setAttribute('data-lucide', 'star');
    }
    modalProductStars.appendChild(star);
  }
  
  // Setup Cart Button inside Modal
  modalAddToCartBtn.setAttribute('data-id', product.id);
  modalAddToCartBtn.onclick = () => {
    addToCart(product.id);
    productModalOverlay.classList.remove('active');
  };
  
  productModalOverlay.classList.add('active');
  lucide.createIcons();
}

// Add view details listeners
document.querySelectorAll('.view-details-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const id = parseInt(btn.getAttribute('data-id'));
    openProductModal(id);
  });
});

// Support clicking card image itself to open modal
document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('click', (e) => {
    // Avoid double trigger if adding to cart or viewing overlay buttons
    if (e.target.closest('.add-to-cart-btn') || e.target.closest('.overlay-btn')) return;
    const id = parseInt(card.getAttribute('data-id'));
    openProductModal(id);
  });
});

closeProductModalBtn.addEventListener('click', () => {
  productModalOverlay.classList.remove('active');
});

productModalOverlay.addEventListener('click', (e) => {
  if (e.target === productModalOverlay) {
    productModalOverlay.classList.remove('active');
  }
});

// -------------------------------------------------------------
// 8. User Login / Sign Up Modal Logic
// -------------------------------------------------------------
function toggleLoginModal(isOpen) {
  if (isOpen) {
    loginModalOverlay.classList.add('active');
  } else {
    loginModalOverlay.classList.remove('active');
  }
}

openLoginBtn.addEventListener('click', () => {
  if (currentUser) {
    // Perform log out
    currentUser = null;
    userStatusText.innerText = 'Login';
    showToast('Logged out successfully', 'info');
    openLoginBtn.innerHTML = `<i data-lucide="user"></i><span id="user-status-text">Login</span>`;
    lucide.createIcons();
  } else {
    toggleLoginModal(true);
  }
});

closeLoginBtn.addEventListener('click', () => toggleLoginModal(false));
loginModalOverlay.addEventListener('click', (e) => {
  if (e.target === loginModalOverlay) toggleLoginModal(false);
});

// Switch Login/Signup tabs
loginTab.addEventListener('click', () => {
  loginTab.classList.add('active');
  signupTab.classList.remove('active');
  loginForm.classList.add('active');
  signupForm.classList.remove('active');
});

signupTab.addEventListener('click', () => {
  signupTab.classList.add('active');
  loginTab.classList.remove('active');
  signupForm.classList.add('active');
  loginForm.classList.remove('active');
});

// Form Submission
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  
  currentUser = { email, name: email.split('@')[0] };
  userStatusText.innerText = `Hi, ${currentUser.name.substring(0, 8)}`;
  openLoginBtn.innerHTML = `<i data-lucide="log-out"></i><span id="user-status-text">Hi, ${currentUser.name.substring(0, 6)}</span>`;
  lucide.createIcons();
  
  toggleLoginModal(false);
  showToast(`Welcome back, ${currentUser.name}!`, 'success');
  loginForm.reset();
});

signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  
  currentUser = { email, name };
  userStatusText.innerText = `Hi, ${currentUser.name.substring(0, 8)}`;
  openLoginBtn.innerHTML = `<i data-lucide="log-out"></i><span id="user-status-text">Hi, ${currentUser.name.substring(0, 6)}</span>`;
  lucide.createIcons();
  
  toggleLoginModal(false);
  showToast(`Account created! Welcome, ${currentUser.name}!`, 'success');
  signupForm.reset();
});

// -------------------------------------------------------------
// 9. Newsletter Subscription
// -------------------------------------------------------------
newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const emailInput = newsletterForm.querySelector('input');
  const email = emailInput.value;
  showToast(`Successfully subscribed ${email}!`, 'success');
  newsletterForm.reset();
});

// -------------------------------------------------------------
// 10. Initialization
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderCart();
  lucide.createIcons();
});
