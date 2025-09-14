/* Modern NeoKart front-end app.js
   - Single source of truth PRODUCTS
   - Renders homepage sections, products list, product detail
   - Cart persisted in localStorage, toasts shown on add
   - Basic checkout demo and mock auth (localStorage)
*/

const PRODUCTS = [
  {id:1, title:'Aurora Wireless Headphones', price:79.99, category:'electronics', rating:4.6, img:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8d2lyZWxlc3MlMjBoZWFkcGhvbmVzfGVufDB8fDB8fHww', desc:'Noise-isolating over-ear headphones with long battery life.'},
  {id:2, title:'Lumen Mechanical Keyboard', price:119.99, category:'electronics', rating:4.4, img:'https://images.unsplash.com/photo-1602025882379-e01cf08baa51?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWVjaGFuaWNhbCUyMGtleWJvYXJkfGVufDB8fDB8fHww', desc:'Tactile switches, RGB, compact layout.'},
  {id:3, title:'Vapor Casual Sneakers', price:59.99, category:'fashion', rating:4.1, img:'https://media.istockphoto.com/id/1249369867/photo/a-pair-shoe-of-latest-trend.webp?a=1&b=1&s=612x612&w=0&k=20&c=70aPJdsqLaaN9Km3EzSgKM7tq921tJEtG2ElrJhNLic=', desc:'Lightweight breathable sneakers.'},
  {id:4, title:'Nebula Smartwatch', price:199.99, category:'electronics', rating:4.8, img:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHNtYXJ0d2F0Y2h8ZW58MHx8MHx8fDA%3D', desc:'Heart-rate & activity tracking smart watch.'},
  {id:5, title:'Pixel Desk Lamp', price:29.99, category:'home', rating:4.0, img:'https://images.unsplash.com/photo-1621447980929-6638614633c8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZGVzayUyMGxhbXB8ZW58MHx8MHx8fDA%3D', desc:'Touch-control lamp with adjustable brightness.'},
  {id:6, title:'Canvas Denim Jacket', price:89.99, category:'fashion', rating:4.2, img:'https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZGVuaW0lMjBqYWNrZXR8ZW58MHx8MHx8fDA%3D', desc:'Stylish denim jacket, premium fit.'},
  {id:7, title:'Eco Blender', price:49.99, category:'home', rating:3.9, img:'https://images.unsplash.com/photo-1750751860233-7aeca6866345?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZWNvJTIwYmxlbmRlcnxlbnwwfHwwfHx8MA%3D%3D', desc:'Powerful blender for smoothies.'},
  {id:8, title:'Photon LED TV 43"', price:299.99, category:'electronics', rating:4.5, img:'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGxlZCUyMHR2fGVufDB8fDB8fHww', desc:'4K HDR Smart TV with streaming apps.'}
];

const CART_KEY = 'neo_cart_v3';
const USER_KEY = 'neo_user_v1';

/* helpers */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const formatPrice = p => (p>=100 ? '₹' + Math.round(p*80) : '$' + p.toFixed(2)); // demo currency mix

/* CART management */
function loadCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY))||[] } catch(e){ return []; } }
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateNavCounts(); }
function addToCart(productId, qty=1, opts={toast:true, btn:null}) {
  const cart = loadCart();
  const item = cart.find(i=>i.id===productId);
  if(item) item.qty += qty; else cart.push({id:productId, qty});
  saveCart(cart);
  if(opts.btn){ opts.btn.classList.add('pressed'); setTimeout(()=>opts.btn.classList.remove('pressed'),180); }
  if(opts.toast) showToast('Added to cart', PRODUCTS.find(p=>p.id===productId).title);
}
function removeFromCart(productId){
  const cart = loadCart().filter(i=>i.id!==productId);
  saveCart(cart);
}
function setQty(productId, qty){
  const cart = loadCart();
  const it = cart.find(i=>i.id===productId);
  if(!it) return;
  it.qty = qty;
  if(it.qty <= 0) removeFromCart(productId); else saveCart(cart);
}
function cartTotal(){
  const cart = loadCart();
  return cart.reduce((s,i)=> s + (PRODUCTS.find(p=>p.id===i.id).price * i.qty), 0);
}
function updateNavCounts(){
  const totalQty = loadCart().reduce((s,i)=>s+i.qty,0);
  $$('#nav-cart-count').forEach(el=>el.textContent = totalQty);
  const el2 = $('#nav-cart-count'); if(el2) el2.textContent = totalQty;
  const els = [$('[id="nav-cart-count"]'), $('#nav-cart-count'), $('#nav-cart-count-2'), $('#nav-cart-count-3')];
  els.forEach(e=>{ if(e) e.textContent = totalQty; });
}

/* TOASTS */
function showToast(title, message='') {
  const container = document.getElementById('nk-toast-container') || $('#nk-toast-container');
  if(!container) return;
  const id = 't'+Date.now();
  const html = `
    <div id="${id}" class="toast align-items-center text-bg-dark border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body"><strong>${title}</strong><div class="small text-muted">${message}</div></div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  container.insertAdjacentHTML('beforeend', html);
  const el = document.getElementById(id);
  const bs = new bootstrap.Toast(el,{ delay: 2200 });
  bs.show();
  el.addEventListener('hidden.bs.toast', ()=>el.remove());
}

/* HOME render */
function renderHome() {
  // deals row
  const dealsRow = document.getElementById('dealsRow');
  if(dealsRow){
    const topDeals = PRODUCTS.slice(0,6);
    dealsRow.innerHTML = topDeals.map(p=>`
      <div class="card p-2 bg-panel text-light" style="min-width:220px;">
        <img src="${p.img}" class="card-img-top" style="height:140px;object-fit:cover;border-radius:8px;">
        <div class="card-body">
          <h6 class="mb-1">${p.title}</h6>
          <div class="d-flex justify-content-between align-items-center">
            <div class="text-success">${formatPrice(p.price)}</div>
            <button class="btn btn-sm nk-btn add-from-deal" data-id="${p.id}">Add</button>
          </div>
        </div>
      </div>`).join('');
    $$('.add-from-deal').forEach(b=>b.addEventListener('click', e=> addToCart(Number(e.currentTarget.dataset.id),1,{btn:e.currentTarget})));
  }

  // trending grid
  const trendingGrid = document.getElementById('trendingGrid');
  if(trendingGrid){
    const sample = PRODUCTS.concat(PRODUCTS).slice(0,8);
    trendingGrid.innerHTML = sample.map(p=>`
      <div class="col-6 col-md-3">
        <div class="product-card p-2">
          <a href="pages/product.html?id=${p.id}" class="d-block"><img src="${p.img}" alt=""></a>
          <div class="mt-2">
            <div class="small text-muted">${p.category}</div>
            <div class="fw-bold">${p.title}</div>
            <div class="d-flex justify-content-between align-items-center mt-2">
              <div class="text-success">${formatPrice(p.price)}</div>
              <div>
                <button class="btn btn-sm btn-outline-light view-btn" data-id="${p.id}">View</button>
                <button class="btn btn-sm nk-btn add-btn" data-id="${p.id}">Add</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
    $$('.add-btn').forEach(b=>b.addEventListener('click', e=> addToCart(Number(e.currentTarget.dataset.id),1,{btn:e.currentTarget})));
    $$('.view-btn').forEach(b=>b.addEventListener('click', e=> { location.href = 'pages/product.html?id=' + e.currentTarget.dataset.id; }));
  }

  // electronics mini grid
  const elMini = document.getElementById('electronicsMiniGrid');
  if(elMini){
    const list = PRODUCTS.filter(p=>p.category==='electronics').slice(0,3);
    elMini.innerHTML = list.map(p=>`
      <div class="col-6"><div class="card bg-panel p-2"><img src="${p.img}" style="height:110px;object-fit:cover;border-radius:8px;"><div class="mt-2 small">${p.title}</div></div></div>
    `).join('');
  }

  // fashion mini grid
  const fMini = document.getElementById('fashionMiniGrid');
  if(fMini){
    const list = PRODUCTS.filter(p=>p.category==='fashion').slice(0,3);
    fMini.innerHTML = list.map(p=>`
      <div class="col-6"><div class="card bg-panel p-2"><img src="${p.img}" style="height:110px;object-fit:cover;border-radius:8px;"><div class="mt-2 small">${p.title}</div></div></div>
    `).join('');
  }
}

/* PRODUCTS PAGE */
function populateProductFilters(){
  const sel = document.getElementById('filterCategory');
  if(!sel) return;
  const cats = ['all', ...new Set(PRODUCTS.map(p=>p.category))];
  sel.innerHTML = cats.map(c=>`<option value="${c}">${c[0].toUpperCase()+c.slice(1)}</option>`).join('');
}
function renderProductsGrid(){
  const grid = document.getElementById('productsGrid'); if(!grid) return;
  const q = (document.getElementById('pageSearch')||{}).value?.toLowerCase() || '';
  const cat = (document.getElementById('filterCategory')||{}).value || 'all';
  const price = (document.getElementById('filterPrice')||{}).value || 'all';
  let items = PRODUCTS.filter(p=> (cat==='all' || p.category===cat) && p.title.toLowerCase().includes(q));
  if(price !== 'all'){
    const [min,max] = price.split('-').map(Number);
    items = items.filter(p=> p.price >= (min||0) && (max? p.price <= max : true));
  }
  if(items.length===0) grid.innerHTML = '<p class="muted">No products found</p>';
  grid.innerHTML = items.map(p=>`
     <div class="col-6 col-md-4 col-lg-3">
       <div class="product-card p-3">
         <a href="product.html?id=${p.id}" class="d-block"><img src="${p.img}" alt=""></a>
         <div class="mt-2 small text-muted">${p.category}</div>
         <div class="fw-bold">${p.title}</div>
         <div class="d-flex justify-content-between align-items-center mt-2">
           <div class="text-success">${formatPrice(p.price)}</div>
           <div>
             <button class="btn btn-sm btn-outline-light view-btn" data-id="${p.id}">View</button>
             <button class="btn btn-sm nk-btn add-btn" data-id="${p.id}">Add</button>
           </div>
         </div>
       </div>
     </div>
  `).join('');
  $$('.add-btn').forEach(b=>b.addEventListener('click', e=> addToCart(Number(e.currentTarget.dataset.id),1,{btn:e.currentTarget})));
  $$('.view-btn').forEach(b=>b.addEventListener('click', e=> location.href = 'product.html?id=' + e.currentTarget.dataset.id));
}

/* PRODUCT DETAIL page rendering */
function renderProductDetailPage(){
  const container = document.getElementById('productDetailContainer') || document.getElementById('productDetail') || document.body;
  if(!container) return;
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('id'));
  if(!id) return;
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p){ container.innerHTML = '<p class="muted">Product not found</p>'; return; }

  container.innerHTML = `
    <div class="row g-4">
      <div class="col-md-6"><img src="${p.img}" class="img-fluid rounded"></div>
      <div class="col-md-6">
        <h2>${p.title}</h2>
        <div class="small text-muted mb-2">${p.category} • ⭐ ${p.rating}</div>
        <div class="h4 text-success">${formatPrice(p.price)}</div>
        <p class="muted">${p.desc}</p>
        <div class="d-flex gap-2 mt-3">
          <input id="qtyInput" type="number" min="1" value="1" class="form-control w-25">
          <button id="addToCartBtn" class="btn nk-btn">Add to Cart</button>
          <button id="buyNowBtn" class="btn nk-outline">Buy Now</button>
        </div>
      </div>
    </div>
  `;
  $('#addToCartBtn').addEventListener('click', ()=> addToCart(p.id, Number($('#qtyInput').value)||1, {btn:$('#addToCartBtn')}));
  $('#buyNowBtn').addEventListener('click', ()=> { addToCart(p.id, Number($('#qtyInput').value)||1); location.href = 'cart.html'; });
}

/* CART page rendering */
function renderCartPage(){
  const container = document.getElementById('cartItemsContainer');
  if(!container) return;
  const cart = loadCart();
  if(cart.length===0){ container.innerHTML = '<p class="muted">Your cart is empty.</p>'; $('#orderSummary') && ($('#orderSummary').innerHTML = ''); return; }
  container.innerHTML = cart.map(it=>{
    const p = PRODUCTS.find(x=>x.id===it.id);
    return `
      <div class="d-flex gap-3 align-items-center bg-panel p-3 mb-3 rounded">
        <img src="${p.img}" style="width:110px;height:80px;object-fit:cover;border-radius:8px;">
        <div class="flex-grow-1">
          <div class="fw-bold">${p.title}</div>
          <div class="small text-muted">${p.category}</div>
        </div>
        <div class="text-success">${formatPrice(p.price)}</div>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-outline-light qty-minus" data-id="${p.id}">−</button>
          <input class="form-control qty-input" data-id="${p.id}" style="width:60px" value="${it.qty}">
          <button class="btn btn-sm btn-outline-light qty-plus" data-id="${p.id}">+</button>
          <button class="btn btn-sm btn-danger remove-item" data-id="${p.id}">Remove</button>
        </div>
      </div>
    `;
  }).join('');
  // bind
  $$('.remove-item').forEach(b=> b.addEventListener('click', e=> { removeFromCart(Number(e.currentTarget.dataset.id)); renderCartPage(); renderOrderSummary(); }));
  $$('.qty-plus').forEach(b=> b.addEventListener('click', e=> { const id=Number(e.currentTarget.dataset.id); const cart=loadCart(); const it=cart.find(x=>x.id===id); setQty(id, it.qty+1); renderCartPage(); renderOrderSummary(); }));
  $$('.qty-minus').forEach(b=> b.addEventListener('click', e=> { const id=Number(e.currentTarget.dataset.id); const cart=loadCart(); const it=cart.find(x=>x.id===id); setQty(id, Math.max(0,it.qty-1)); renderCartPage(); renderOrderSummary(); }));
  $$('.qty-input').forEach(inp=>inp.addEventListener('change', e=> setQty(Number(e.currentTarget.dataset.id), Math.max(0, Number(e.currentTarget.value)||1) )));
  renderOrderSummary();
}

/* Order summary used in cart & checkout */
function renderOrderSummary(){
  const el = document.getElementById('orderSummary') || document.getElementById('checkoutSummary') || document.getElementById('order-summary');
  if(!el) return;
  const cart = loadCart();
  if(cart.length===0){ el.innerHTML = '<p class="muted">No items</p>'; return; }
  const rows = cart.map(it=> {
    const p = PRODUCTS.find(x=>x.id===it.id);
    return `<div class="d-flex justify-content-between small mb-2"><div>${p.title} x ${it.qty}</div><div>${formatPrice(p.price*it.qty)}</div></div>`;
  }).join('');
  const total = cartTotal();
  el.innerHTML = rows + `<hr><div class="d-flex justify-content-between fw-bold">Total <div>${formatPrice(total)}</div></div>`;
}

/* CHECKOUT form handler */
function initCheckout(){
  const f = document.getElementById('checkoutForm');
  if(!f) return;
  f.addEventListener('submit', e=> {
    e.preventDefault();
    // mock place order
    const orderId = 'NK' + Date.now().toString().slice(-6);
    sessionStorage.setItem('lastOrderId', orderId);
    localStorage.removeItem(CART_KEY);
    updateNavCounts();
    showToast('Order placed', 'Order ID: ' + orderId);
    setTimeout(()=> location.href = '../index.html', 900);
  });
}

/* AUTH forms demo */
function initAuthForms(){
  const lf = document.getElementById('loginForm');
  const sf = document.getElementById('signupForm');
  if(lf) lf.addEventListener('submit', e=> { e.preventDefault(); const email = lf.email?.value || lf.elements[0].value; localStorage.setItem(USER_KEY, JSON.stringify({email})); showToast('Logged in', email); setTimeout(()=> location.href='../index.html',600); });
  if(sf) sf.addEventListener('submit', e=> { e.preventDefault(); const n = sf.name?.value || 'User'; localStorage.setItem(USER_KEY, JSON.stringify({name:n})); showToast('Account created', n); setTimeout(()=> location.href='../index.html',600); });
}

/* GLOBAL search (navbar) */
function initGlobalSearch(){
  const form = $('#globalSearchForm'); if(!form) return;
  form.addEventListener('submit', e=>{ e.preventDefault(); const q = encodeURIComponent($('#globalSearchInput').value.trim()); location.href = 'pages/products.html?q='+q; });
}

/* Page initializers */
document.addEventListener('DOMContentLoaded', ()=>{
  updateNavCounts();

  // Home
  if(document.body.classList.contains('nk-dark') && document.querySelector('.main-content')) {
    renderHome();
  }

  // Products page
  if(document.getElementById('productsGrid')){
    populateProductFilters();
    populateProductFilters();
    renderProductsGrid();
    $('#pageSearch')?.addEventListener('input', renderProductsGrid);
    $('#filterCategory')?.addEventListener('change', renderProductsGrid);
    $('#filterPrice')?.addEventListener('change', renderProductsGrid);
    // init filters from query param
    const params = new URLSearchParams(location.search);
    const q = params.get('q'); if(q) $('#pageSearch').value = decodeURIComponent(q);
    const cat = params.get('cat'); if(cat) $('#filterCategory').value = cat;
    renderProductsGrid();
  }

  // Product detail
  if(document.getElementById('productDetailContainer')){
    renderProductDetailPage();
  }

  // Cart page
  if(document.getElementById('cartItemsContainer')){
    renderCartPage();
    $('#checkoutBtn')?.addEventListener('click', ()=> location.href = 'checkout.html');
  }

  // Checkout page
  if(document.getElementById('checkoutForm')) {
    renderOrderSummary();
    initCheckout();
  }

  // login/signup
  initAuthForms();

  // top-level
  initGlobalSearch();
});
