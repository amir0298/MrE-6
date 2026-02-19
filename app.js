// === DOM Elements ===
// Main Views & Desktop Nav
const homeView = document.getElementById('homeView');
const productsView = document.getElementById('productsView');
const navHome = document.getElementById('navHome');
const navProducts = document.getElementById('navProducts');
const navAbout = document.getElementById('navAbout');
const navContact = document.getElementById('navContact');
const logoBtn = document.getElementById('logoBtn');
const shopNowBtn = document.getElementById('shopNowBtn');

// Mobile Nav Elements
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileNavHome = document.getElementById('mobileNavHome');
const mobileNavProducts = document.getElementById('mobileNavProducts');
const mobileNavAbout = document.getElementById('mobileNavAbout');
const mobileNavContact = document.getElementById('mobileNavContact');

// Containers
const trendingContainer = document.getElementById('trendingContainer');
const productsContainer = document.getElementById('productsContainer');
const categoryContainer = document.getElementById('categoryContainer');
const loadingSpinner = document.getElementById('loadingSpinner');

// Modal Elements
const productModal = document.getElementById('productModal');
const modalContent = document.getElementById('modalContent');
const closeModalBtn = document.getElementById('closeModalBtn');

// Cart Elements
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');

// Footer & Checkout Elements
const checkoutBtn = document.getElementById('checkoutBtn');
const subscribeForm = document.getElementById('subscribeForm');
const subscribeInput = document.getElementById('subscribeInput');
const toastContainer = document.getElementById('toastContainer');

// State Variables
let allProducts = [];
let cart = JSON.parse(localStorage.getItem('swiftcart_cart')) || [];

// === Initialization ===
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    fetchCategories();
    updateCartUI();
});

// === Navigation & Mobile Menu Logic ===
function showView(view) {
    if (view === 'home') {
        homeView.classList.remove('hidden');
        productsView.classList.add('hidden');
        
        // Desktop Active State
        navHome.classList.replace('text-gray-500', 'text-gray-900');
        navProducts.classList.replace('text-gray-900', 'text-gray-500');
        
        // Mobile Active State
        mobileNavHome.classList.add('text-indigo-600', 'bg-indigo-50');
        mobileNavHome.classList.remove('text-gray-500');
        mobileNavProducts.classList.remove('text-indigo-600', 'bg-indigo-50');
        mobileNavProducts.classList.add('text-gray-500');

    } else if (view === 'products') {
        homeView.classList.add('hidden');
        productsView.classList.remove('hidden');
        
        // Desktop Active State
        navProducts.classList.replace('text-gray-500', 'text-gray-900');
        navHome.classList.replace('text-gray-900', 'text-gray-500');
        
        // Mobile Active State
        mobileNavProducts.classList.add('text-indigo-600', 'bg-indigo-50');
        mobileNavProducts.classList.remove('text-gray-500');
        mobileNavHome.classList.remove('text-indigo-600', 'bg-indigo-50');
        mobileNavHome.classList.add('text-gray-500');
    }
}

// Toggle Mobile Menu
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = mobileMenuBtn.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.classList.replace('fa-xmark', 'fa-bars');
    } else {
        icon.classList.replace('fa-bars', 'fa-xmark');
    }
});

function closeMobileMenu() {
    mobileMenu.classList.add('hidden');
    mobileMenuBtn.querySelector('i').classList.replace('fa-xmark', 'fa-bars');
}

// Nav Listeners
navHome.addEventListener('click', () => showView('home'));
logoBtn.addEventListener('click', () => showView('home'));
navProducts.addEventListener('click', () => showView('products'));
shopNowBtn.addEventListener('click', () => showView('products'));

mobileNavHome.addEventListener('click', () => { showView('home'); closeMobileMenu(); });
mobileNavProducts.addEventListener('click', () => { showView('products'); closeMobileMenu(); });

// === API Fetching ===
async function fetchProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        allProducts = await response.json();
        
        // Render Trending (first 3 highest rated)
        const trending = [...allProducts].sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 3);
        renderProducts(trending, trendingContainer);
        
        // Render All Products
        renderProducts(allProducts, productsContainer);
    } catch (error) {
        console.error("Error fetching products:", error);
    }
}

async function fetchCategories() {
    try {
        const response = await fetch('https://fakestoreapi.com/products/categories');
        const categories = await response.json();
        renderCategories(categories);
    } catch (error) {
        console.error("Error fetching categories:", error);
    }
}

async function fetchProductsByCategory(category) {
    showSpinner(true);
    productsContainer.innerHTML = ''; // Clear container
    try {
        const url = category === 'all' 
            ? 'https://fakestoreapi.com/products' 
            : `https://fakestoreapi.com/products/category/${category}`;
        const response = await fetch(url);
        const products = await response.json();
        renderProducts(products, productsContainer);
    } catch (error) {
        console.error("Error filtering products:", error);
    } finally {
        showSpinner(false);
    }
}

async function fetchSingleProduct(id) {
    try {
        const response = await fetch(`https://fakestoreapi.com/products/${id}`);
        const product = await response.json();
        renderModal(product);
    } catch (error) {
        console.error("Error fetching single product:", error);
    }
}

// === Rendering UI ===
function renderProducts(products, container) {
    container.innerHTML = products.map(product => `
        <div class="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition">
            <div class="h-48 p-4 flex justify-center items-center bg-white relative">
                <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain mix-blend-multiply">
            </div>
            <div class="p-4 flex flex-col flex-grow">
                <div class="flex justify-between items-start mb-2 gap-2">
                    <span class="text-[10px] sm:text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded line-clamp-1">${product.category}</span>
                    <div class="flex items-center text-xs sm:text-sm text-yellow-500 shrink-0">
                        <i class="fa-solid fa-star mr-1"></i> ${product.rating.rate} <span class="text-gray-400 ml-1">(${product.rating.count})</span>
                    </div>
                </div>
                <h3 class="font-semibold text-gray-800 text-sm mb-2 line-clamp-2" title="${product.title}">${product.title}</h3>
                <div class="mt-auto">
                    <p class="text-lg font-bold text-gray-900 mb-4">$${product.price.toFixed(2)}</p>
                    <div class="flex space-x-2">
                        <button onclick="openModal(${product.id})" class="flex-1 border border-indigo-600 text-indigo-600 hover:bg-indigo-50 py-1.5 sm:py-2 rounded text-xs sm:text-sm font-medium transition"><i class="fa-regular fa-eye sm:mr-1"></i> Details</button>
                        <button onclick="addToCart(${product.id})" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 sm:py-2 rounded text-xs sm:text-sm font-medium transition"><i class="fa-solid fa-cart-plus sm:mr-1"></i> Add</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCategories(categories) {
    const allCats = ['all', ...categories];
    categoryContainer.innerHTML = allCats.map(cat => {
        const isActive = cat === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100';
        // Note: Using single quotes for onclick allows double quotes inside the JS, fixing the "men's clothing" bug
        return `
            <button onclick='handleCategoryClick(this, "${cat}")' class="category-btn whitespace-nowrap px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border border-gray-200 text-xs sm:text-sm font-medium capitalize transition ${isActive}">
                ${cat}
            </button>
        `;
    }).join('');
}

// === Interaction & Logic ===
function handleCategoryClick(btnElement, category) {
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('bg-indigo-600', 'text-white');
        btn.classList.add('bg-white', 'text-gray-600');
    });
    btnElement.classList.remove('bg-white', 'text-gray-600');
    btnElement.classList.add('bg-indigo-600', 'text-white');

    fetchProductsByCategory(category);
}

function showSpinner(show) {
    if (show) loadingSpinner.classList.remove('hidden');
    else loadingSpinner.classList.add('hidden');
}

// === Modal Logic ===
function openModal(id) {
    productModal.classList.remove('hidden');
    modalContent.innerHTML = `<div class="flex w-full justify-center py-10"><div class="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>`;
    fetchSingleProduct(id);
}

function renderModal(product) {
    modalContent.innerHTML = `
        <div class="w-full md:w-1/2 flex justify-center items-center bg-gray-50 p-4 rounded-lg">
            <img src="${product.image}" alt="${product.title}" class="max-h-60 md:max-h-80 object-contain mix-blend-multiply">
        </div>
        <div class="w-full md:w-1/2 flex flex-col justify-center mt-6 md:mt-0">
            <span class="text-xs sm:text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">${product.category}</span>
            <h2 class="text-xl sm:text-2xl font-bold text-gray-900 mb-4">${product.title}</h2>
            <div class="flex items-center mb-4">
                <div class="flex text-yellow-400 mr-2 text-sm sm:text-base">
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-regular fa-star-half-stroke"></i>
                </div>
                <span class="text-gray-500 text-xs sm:text-sm">${product.rating.rate} Rating (${product.rating.count} Reviews)</span>
            </div>
            <p class="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">$${product.price.toFixed(2)}</p>
            <p class="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 leading-relaxed max-h-40 overflow-y-auto">${product.description}</p>
            <button onclick="addToCart(${product.id}); closeModal();" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-md transition shadow-md hover:shadow-lg">
                <i class="fa-solid fa-cart-shopping mr-2"></i> Add to Cart
            </button>
        </div>
    `;
}

function closeModal() {
    productModal.classList.add('hidden');
}

closeModalBtn.addEventListener('click', closeModal);
productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeModal();
});

// === Cart Logic ===
function addToCart(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveAndRenderCart();
    
    cartBtn.classList.add('scale-110');
    setTimeout(() => cartBtn.classList.remove('scale-110'), 200);
    showToast("Product added to cart", "success");
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveAndRenderCart();
}

function updateQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveAndRenderCart();
        }
    }
}

function saveAndRenderCart() {
    localStorage.setItem('swiftcart_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;

    const totalCost = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.innerText = `$${totalCost.toFixed(2)}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="text-center text-gray-500 mt-10"><i class="fa-solid fa-cart-shopping text-4xl mb-4 opacity-20"></i><p>Your cart is empty.</p></div>`;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="flex items-center gap-3 sm:gap-4 bg-white p-2 sm:p-3 border rounded-lg shadow-sm">
            <img src="${item.image}" alt="${item.title}" class="w-12 h-12 sm:w-16 sm:h-16 object-contain mix-blend-multiply">
            <div class="flex-1 overflow-hidden">
                <h4 class="text-xs sm:text-sm font-semibold line-clamp-1">${item.title}</h4>
                <p class="text-indigo-600 font-bold text-sm sm:text-base">$${item.price.toFixed(2)}</p>
                <div class="flex items-center mt-1 sm:mt-2 space-x-2">
                    <button onclick="updateQuantity(${item.id}, -1)" class="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200">-</button>
                    <span class="text-xs sm:text-sm font-medium w-4 text-center">${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)" class="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center bg-gray-100 rounded hover:bg-gray-200">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 p-2">
                <i class="fa-solid fa-trash text-sm sm:text-base"></i>
            </button>
        </div>
    `).join('');
}

// Cart Sidebar Toggles
cartBtn.addEventListener('click', () => { cartSidebar.classList.remove('hidden'); });
closeCartBtn.addEventListener('click', () => { cartSidebar.classList.add('hidden'); });
cartSidebar.addEventListener('click', (e) => { if (e.target === cartSidebar) cartSidebar.classList.add('hidden'); });

// === Toast Notification System & Extra Listeners ===
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' : (type === 'error' ? 'bg-red-500' : 'bg-indigo-600');
    
    toast.className = `${bgColor} text-white px-6 py-3 rounded shadow-lg transform transition-all duration-300 translate-y-10 opacity-0 flex items-center gap-2 font-medium z-50`;
    
    let icon = '<i class="fa-solid fa-circle-info"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => { toast.classList.remove('translate-y-10', 'opacity-0'); }, 10);
    setTimeout(() => {
        toast.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// About & Contact Listeners
const handleAbout = () => showToast("SwiftCart is your #1 e-commerce destination!", "info");
const handleContact = () => showToast("Contact us at support@swiftcart.com", "info");

navAbout.addEventListener('click', handleAbout);
mobileNavAbout.addEventListener('click', () => { handleAbout(); closeMobileMenu(); });

navContact.addEventListener('click', handleContact);
mobileNavContact.addEventListener('click', () => { handleContact(); closeMobileMenu(); });

// Checkout Listener
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        showToast("Your cart is empty!", "error");
        return;
    }
    showToast("Order placed successfully! Thank you.", "success");
    cart = [];
    saveAndRenderCart();
    cartSidebar.classList.add('hidden');
});

// Subscribe Listener
subscribeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (subscribeInput.value.trim() !== "") {
        showToast(`Subscribed with ${subscribeInput.value}`, "success");
        subscribeInput.value = "";
    }
});