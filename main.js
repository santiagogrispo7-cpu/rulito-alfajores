/* ════════════════════════════════════════════════════
   AUTH SYSTEM
════════════════════════════════════════════════════ */
const AUTH_KEY    = 'rulito_users';
const SESSION_KEY = 'rulito_session';

function getUsers()   { try { return JSON.parse(localStorage.getItem(AUTH_KEY)  || '{}'); } catch(e){ return {}; } }
function getSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch(e){ return null; } }
function saveUsers(u) { localStorage.setItem(AUTH_KEY, JSON.stringify(u)); }
function saveSession(s){ localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

let currentUser = getSession();

function openAuthModal(tab) {
    switchTab(tab || 'login');
    document.getElementById('auth-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('open');
    document.body.style.overflow = '';
}

document.getElementById('auth-close-btn').addEventListener('click', closeAuthModal);
document.getElementById('auth-modal').addEventListener('click', function(e){
    if (e.target === this) closeAuthModal();
});

function switchTab(tab) {
    document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
    document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-register').classList.toggle('active', tab === 'register');
    clearMsgs();
}

function clearMsgs() {
    ['login-msg','register-msg'].forEach(id => {
        const el = document.getElementById(id);
        el.className = 'hidden mb-4';
        el.innerHTML = '';
    });
}

function showMsg(id, type, text) {
    const el = document.getElementById(id);
    el.className = (type === 'err' ? 'auth-err' : 'auth-ok') + ' mb-4';
    el.innerHTML = text;
}

function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

function doLogin() {
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const pass  = document.getElementById('login-pass').value;
    if (!email || !pass) { showMsg('login-msg','err','Completá todos los campos.'); return; }
    const users = getUsers();
    if (!users[email]) { showMsg('login-msg','err','No encontramos esa cuenta. ¿Ya te registraste?'); return; }
    if (users[email].pass !== btoa(pass)) { showMsg('login-msg','err','Contraseña incorrecta.'); return; }
    currentUser = { email, name: users[email].name };
    saveSession(currentUser);
    showMsg('login-msg','ok','<i class="fas fa-check-circle mr-1"></i> ¡Bienvenido, ' + users[email].name + '!');
    setTimeout(() => { closeAuthModal(); updateUserUI(); }, 900);
}

function doRegister() {
    const name  = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const pass  = document.getElementById('reg-pass').value;
    const pass2 = document.getElementById('reg-pass2').value;
    if (!name || !email || !pass || !pass2) { showMsg('register-msg','err','Completá todos los campos.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showMsg('register-msg','err','Ingresá un correo válido.'); return; }
    if (pass.length < 6) { showMsg('register-msg','err','La contraseña debe tener al menos 6 caracteres.'); return; }
    if (pass !== pass2) { showMsg('register-msg','err','Las contraseñas no coinciden.'); return; }
    const users = getUsers();
    if (users[email]) { showMsg('register-msg','err','Ya existe una cuenta con ese correo.'); return; }
    users[email] = { name, pass: btoa(pass) };
    saveUsers(users);
    currentUser = { email, name };
    saveSession(currentUser);
    showMsg('register-msg','ok','<i class="fas fa-check-circle mr-1"></i> ¡Cuenta creada con éxito!');
    setTimeout(() => { closeAuthModal(); updateUserUI(); }, 900);
}

function doLogout() {
    currentUser = null;
    clearSession();
    cart = {};
    renderCart();
    updateUserUI();
    closeUserMenu();
}

function updateUserUI() {
    const loggedIn = !!currentUser;
    document.getElementById('btn-login-nav').classList.toggle('hidden', loggedIn);
    document.getElementById('btn-user-nav').classList.toggle('hidden', !loggedIn);
    if (loggedIn) {
        const first = currentUser.name.split(' ')[0];
        document.getElementById('user-display-name').textContent    = first;
        document.getElementById('user-avatar-letter').textContent   = currentUser.name[0].toUpperCase();
        document.getElementById('dropdown-user-name').textContent   = currentUser.name;
        document.getElementById('dropdown-user-email').textContent  = currentUser.email;
    }
}

function toggleUserMenu() {
    document.getElementById('user-menu-dropdown').classList.toggle('open');
}
function closeUserMenu() {
    document.getElementById('user-menu-dropdown').classList.remove('open');
}
document.addEventListener('click', function(e){
    if (!document.getElementById('user-area').contains(e.target)) closeUserMenu();
});

/* Adaptar color del user-menu-btn según scroll */
function updateUserBtnColors(scrolled) {
    const btn = document.getElementById('user-menu-btn');
    if (!btn) return;
    if (scrolled) {
        btn.classList.replace('text-white','text-gray-800');
        btn.classList.replace('border-white/30','border-gray-200');
        btn.classList.replace('hover:bg-white/20','hover:bg-gray-100');
    } else {
        btn.classList.replace('text-gray-800','text-white');
        btn.classList.replace('border-gray-200','border-white/30');
        btn.classList.replace('hover:bg-gray-100','hover:bg-white/20');
    }
}

/* AUTH NUDGE */
let nudgeTimer;
function showNudge() {
    const nudge = document.getElementById('auth-nudge');
    nudge.classList.add('show');
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => nudge.classList.remove('show'), 4000);
}

function requireAuth(action) {
    if (!currentUser) { showNudge(); return false; }
    return true;
}

/* Botón WhatsApp de contacto (requiere auth) */
function handleContactWsp() {
    if (!requireAuth()) return;
    window.open('https://wa.me/5493329629186', '_blank', 'noopener,noreferrer');
}

/* Inicializar UI */
updateUserUI();

/* Si no hay sesión, mostrar modal al cargar */
if (!currentUser) {
    // mostramos modal con pequeño delay para que la página cargue primero
    setTimeout(() => openAuthModal('login'), 800);
}


/* ════════════════════════════════════════════════════
   SLIDESHOW
════════════════════════════════════════════════════ */
const TOTAL_SLIDES = document.querySelectorAll('.hero-slide').length;
let currentSlide = 0;

const dotsContainer = document.getElementById('slide-dots');
for (let i = 0; i < TOTAL_SLIDES; i++) {
    const btn = document.createElement('button');
    btn.className = 'slide-dot' + (i === 0 ? ' active' : '');
    btn.setAttribute('aria-label', 'Ir al slide ' + (i + 1));
    btn.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(btn);
}
function goToSlide(n) {
    document.getElementById('slide-' + currentSlide).classList.remove('active');
    dotsContainer.children[currentSlide].classList.remove('active');
    currentSlide = n;
    document.getElementById('slide-' + currentSlide).classList.add('active');
    dotsContainer.children[currentSlide].classList.add('active');
}
setInterval(() => goToSlide((currentSlide + 1) % TOTAL_SLIDES), 5000);


/* ════════════════════════════════════════════════════
   SMOOTH SCROLL
════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        closeMobileMenu();
    });
});


/* ════════════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════════════ */
const header       = document.getElementById('main-header');
const hamburgerBtn = document.getElementById('hamburger-btn');
const mobileMenu   = document.getElementById('mobile-menu');
const ham1 = document.getElementById('ham-1');
const ham2 = document.getElementById('ham-2');
const ham3 = document.getElementById('ham-3');
let menuOpen = false;

function openMobileMenu()  { menuOpen = true;  mobileMenu.classList.add('open');    ham1.style.transform='translateY(8px) rotate(45deg)';  ham2.style.opacity='0'; ham3.style.transform='translateY(-8px) rotate(-45deg)'; }
function closeMobileMenu() { menuOpen = false; mobileMenu.classList.remove('open'); ham1.style.transform=''; ham2.style.opacity=''; ham3.style.transform=''; }
hamburgerBtn.addEventListener('click', () => menuOpen ? closeMobileMenu() : openMobileMenu());

const cartBtn = document.getElementById('cart-btn');

window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 80;
    header.classList.toggle('bg-white/10',      !scrolled);
    header.classList.toggle('border-white/10',  !scrolled);
    header.classList.toggle('bg-white/95',       scrolled);
    header.classList.toggle('shadow-xl',         scrolled);
    header.classList.toggle('border-gray-100',   scrolled);
    header.querySelectorAll('.nav-link').forEach(a => {
        a.classList.toggle('text-white',          !scrolled);
        a.classList.toggle('hover:text-blue-200', !scrolled);
        a.classList.toggle('text-gray-700',        scrolled);
        a.classList.toggle('hover:text-blue-700',  scrolled);
    });
    hamburgerBtn.classList.toggle('text-white',    !scrolled);
    hamburgerBtn.classList.toggle('text-blue-800',  scrolled);
    cartBtn.classList.toggle('text-white',         !scrolled);
    cartBtn.classList.toggle('hover:bg-white/20',  !scrolled);
    cartBtn.classList.toggle('text-blue-800',       scrolled);
    cartBtn.classList.toggle('hover:bg-blue-50',    scrolled);
    updateUserBtnColors(scrolled);
    const loginBtn = document.querySelector('#btn-login-nav button');
    if (loginBtn) {
        loginBtn.classList.toggle('text-white', !scrolled);
        loginBtn.classList.toggle('text-blue-900', scrolled);
    }
}, { passive: true });


/* ════════════════════════════════════════════════════
   CARRITO
════════════════════════════════════════════════════ */
const cartPanel   = document.getElementById('cart-panel');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsEl = document.getElementById('cart-items');
const cartEmptyEl = document.getElementById('cart-empty');
const cartFooter  = document.getElementById('cart-footer');
const cartCountEl = document.getElementById('cart-count');
const cartWaLink  = document.getElementById('cart-whatsapp');

let cart = {};

function openCart()  { cartPanel.classList.add('open');    cartOverlay.classList.add('open');    document.body.style.overflow = 'hidden'; }
function closeCart() { cartPanel.classList.remove('open'); cartOverlay.classList.remove('open'); document.body.style.overflow = ''; }
function clearCart() { cart = {}; renderCart(); }

cartBtn.addEventListener('click', openCart);
document.getElementById('close-cart-btn').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.getElementById('clear-cart-btn').addEventListener('click', clearCart);

function addToCart(idx) {
    if (!requireAuth()) return;
    if (!cart[idx]) cart[idx] = { name: products[idx].name, qty: 0 };
    cart[idx].qty++;
    renderCart();
    const btn = document.getElementById('cart-btn-' + idx);
    if (btn) {
        btn.classList.add('added');
        btn.innerHTML = '<i class="fas fa-check"></i> ¡Listo!';
        setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = '<i class="fas fa-cart-plus"></i> Carrito'; }, 1400);
    }
}

function changeQty(idx, delta) {
    if (!cart[idx]) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) delete cart[idx];
    renderCart();
}

function renderCart() {
    const keys     = Object.keys(cart);
    const totalQty = keys.reduce((s, k) => s + cart[k].qty, 0);
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.toggle('show', totalQty > 0);
    cartItemsEl.querySelectorAll('.cart-row').forEach(r => r.remove());
    if (keys.length === 0) {
        cartEmptyEl.style.display = 'flex';
        cartFooter.classList.add('hidden');
        return;
    }
    cartEmptyEl.style.display = 'none';
    cartFooter.classList.remove('hidden');
    let msg = 'Hola! Quiero consultar por los siguientes alfajores:\n';
    keys.forEach(k => { msg += `- ${cart[k].qty}x ${cart[k].name}\n`; });
    if (currentUser) msg += `\nMi nombre es ${currentUser.name}.`;
    msg += '\n¿Me podés decir el precio y disponibilidad? ¡Gracias!';
    cartWaLink.href = 'https://wa.me/5493329629186?text=' + encodeURIComponent(msg);
    keys.forEach(k => {
        const row = document.createElement('div');
        row.className = 'cart-row flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100';
        row.innerHTML = `
            <div class="flex-1 min-w-0">
                <p class="font-medium text-sm text-gray-800 leading-tight">${cart[k].name}</p>
            </div>
            <div class="flex items-center gap-2">
                <button class="qty-btn" data-idx="${k}" data-delta="-1" style="width:28px;height:28px;border-radius:50%;border:1px solid #e5e7eb;background:white;cursor:pointer;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;">&minus;</button>
                <span style="width:24px;text-align:center;font-weight:600;">${cart[k].qty}</span>
                <button class="qty-btn" data-idx="${k}" data-delta="1"  style="width:28px;height:28px;border-radius:50%;border:1px solid #e5e7eb;background:white;cursor:pointer;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;">+</button>
            </div>`;
        cartItemsEl.appendChild(row);
    });
    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => changeQty(btn.dataset.idx, parseInt(btn.dataset.delta)));
    });
}


/* ════════════════════════════════════════════════════
   PRODUCTOS
════════════════════════════════════════════════════ */
const products = [
    { name: "Docena de Alfajores",       desc: "Una caja con 12 alfajores variados para que pruebes todos nuestros sabores. Ideal para regalar o compartir en familia.",                                                               images: ["images/docenas.jpeg"],                                                                                               icon: "🎁" },
    { name: "Media docena",              desc: "Seis alfajores de distintos sabores, perfecta para una primera probada o un antojo compartido.",                                                                                        images: ["images/media-doc-surt.jpeg", "images/media-doc-surt3.jpeg", "images/imagen 1.jpeg"],                                   icon: "🍫" },
    { name: "Alfajor Tradicional",       desc: "Galleta de cacao relleno de dulce de leche, bañado con chocolate semiamargo o blanco.",                                                                                                images: ["images/tradicional.jpeg"],                                                                                           icon: "🍪" },
    { name: "Alfajor de Franui",         desc: "Galletas de cacao relleno con dulce de leche con corazón de franui, bañado en chocolate semiamargo o blanco.",                                                                         images: ["images/alf-franui.jpeg","images/alf-franui3.jpeg","images/franui-choco-blanco2.jpeg","images/franui-choco-blanco.jpeg"], icon: "🍓" },
    { name: "Alfajor de Franui",         desc: "Galletas de cacao relleno con ganache de chocolate negro con corazón de franui, bañado en chocolate semiamargo.",                                                                      images: ["images/franui-ganache-negro.jpeg","images/franui-ganache-negro2.jpeg"],                                               icon: "🍓" },
    { name: "Alfajor de Franui",         desc: "Galletas de cacao relleno con ganache de chocolate blanco con corazón de franui, bañado en chocolate blanco.",                                                                         images: ["images/franui-ganache-blanco.jpeg"],                                                                                  icon: "🍓" },
    { name: "Alfajor de Campari",        desc: "Galletas de cacao relleno de dulce de leche con reducción de Campari bañado en chocolate semiamargo.",                                                                                 images: ["images/alf-campari.jpeg","images/alf-campari2.jpeg"],                                                                icon: "🍹" },
    { name: "Alfajor triple Oreo",       desc: "Galleta de cacao intenso relleno con crema oreo bañado en chocolate semiamargo.",                                                                                                      images: ["images/alf-oreo.jpeg","images/alf-oreo2.jpeg","images/alf-oreo3.jpeg"],                                              icon: "🖤" },
    { name: "Alfajor de Fernet",         desc: "Galletas de cacao relleno de dulce de leche con reducción de fernet bañado en chocolate semiamargo.",                                                                                  images: ["images/alf-fernet.jpeg","images/alf-fernet2.jpeg"],                                                                  icon: "🌿" },
    { name: "Alfajor Malbec",            desc: "Galletas de cacao relleno de dulce de leche con corazón de jalea de malbec, bañado en chocolate semiamargo.",                                                                          images: ["images/vino4.jpeg","images/alf-vino2.jpeg"],                                                                         icon: "🍷" },
    { name: "Alfajor Dulce de Leche con Corazón de Frutilla", desc: "Galleta de vainilla relleno con dulce de leche con corazón de mermelada de frutilla.",                                                              images: ["images/alf-frutilla.jpeg","images/alf-frutilla2.jpeg","images/alf-frutilla3.jpeg"],                                   icon: "🍓" },
    { name: "Alfajor de Pistacho",       desc: "Galleta de pistacho relleno de dulce de leche.",                                                                                                                                       images: ["images/alf-pistacho.jpeg","images/alf-pistacho2.jpeg","images/alf-pistacho3.jpeg"],                                   icon: "🌰" },
    { name: "Alfajor de Nuez",           desc: "Galleta de nuez relleno de dulce de leche.",                                                                                                                                           images: ["images/alf-nuez.jpeg","images/alf-nuez2.jpeg","images/alf-nuez3.jpeg"],                                               icon: "🥜" },
    { name: "Alfajor de Maní",           desc: "Galleta de maní relleno con ganache de chocolate negro, bañado en chocolate semiamargo.",                                                                                               images: ["images/alf-mani.jpeg"],                                                                                              icon: "🥜" },
    { name: "Alfajor Nevado",            desc: "Galletas de cacao relleno de dulce de leche cubierto de merengue italiano.",                                                                                                            images: ["images/nevado.jpeg"],                                                                                                icon: "❄️" },
    { name: "Alfajor Ganache Blanco con Dulce de Leche", desc: "Galletas de cacao relleno con ganache de chocolate blanco con dulce de leche.",                                                                          images: ["images/ganache-blanco-c-ddl.jpeg"],                                                                                  icon: "❄️" },
];

const icons   = products.map(p => p.icon);
const grid    = document.getElementById('products-grid');
const imgCache = {};

products.forEach((product, idx) => {
    imgCache[idx] = product.images.map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });

    const card  = document.createElement('div');
    card.className = 'bg-white rounded-2xl shadow-md border border-blue-100 overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300';
    card.id = 'card-' + idx;
    card.dataset.current = '0';
    card.dataset.total   = product.images.length;

    const multi = product.images.length > 1;

    card.innerHTML = `
        <div class="relative w-full" style="height:240px;overflow:hidden;">
            <div id="img-${idx}" class="card-placeholder w-full h-full" style="height:240px;">
                <span style="font-size:52px;">${product.icon}</span>
                <span>Cargando imagen…</span>
            </div>
            ${multi ? `
            <button class="img-nav" data-idx="${idx}" data-dir="-1" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:rgba(26,74,138,.8);border:none;cursor:pointer;color:white;font-size:12px;display:flex;align-items:center;justify-content:center;z-index:10;"><i class="fas fa-chevron-left"></i></button>
            <button class="img-nav" data-idx="${idx}" data-dir="1"  style="position:absolute;right:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:rgba(26,74,138,.8);border:none;cursor:pointer;color:white;font-size:12px;display:flex;align-items:center;justify-content:center;z-index:10;"><i class="fas fa-chevron-right"></i></button>
            <div id="dotimg-${idx}" style="position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:5px;">
                ${product.images.map((_,i) => `<span class="dimg-${idx}" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${i===0?'#1a4a8a':'#93c5fd'};transform:${i===0?'scale(1.3)':'scale(1)'};transition:all .2s;"></span>`).join('')}
            </div>` : ''}
        </div>
        <div class="flex flex-col flex-1 p-5 gap-3">
            <h3 class="font-playfair font-bold text-lg leading-snug text-gray-900">${product.name}</h3>
            <p class="text-gray-500 text-sm leading-relaxed flex-1">${product.desc}</p>
            <div class="product-actions">
                <button id="cart-btn-${idx}" class="btn-cart cart-action-btn" data-idx="${idx}">
                    <i class="fas fa-cart-plus"></i> Carrito
                </button>
                <button class="btn-wsp wsp-action-btn" data-idx="${idx}">
                    <i class="fab fa-whatsapp"></i> Pedir
                </button>
            </div>
        </div>`;

    grid.appendChild(card);
});

products.forEach((_, idx) => showImg(idx, 0));

/* Event delegation */
grid.addEventListener('click', e => {
    const navBtn = e.target.closest('.img-nav');
    if (navBtn) {
        const idx = parseInt(navBtn.dataset.idx);
        const dir = parseInt(navBtn.dataset.dir);
        const card = document.getElementById('card-' + idx);
        let cur = parseInt(card.dataset.current);
        const tot = parseInt(card.dataset.total);
        cur = (cur + dir + tot) % tot;
        card.dataset.current = cur;
        const imgEl = document.getElementById('img-' + idx);
        if (imgEl) { imgEl.style.opacity = '0.3'; setTimeout(() => imgEl.style.opacity = '1', 300); }
        showImg(idx, cur);
        document.querySelectorAll('.dimg-' + idx).forEach((d, i) => {
            d.style.background = i === cur ? '#1a4a8a' : '#93c5fd';
            d.style.transform  = i === cur ? 'scale(1.3)' : 'scale(1)';
        });
    }

    const cartActionBtn = e.target.closest('.cart-action-btn');
    if (cartActionBtn) {
        addToCart(parseInt(cartActionBtn.dataset.idx));
    }

    const wspBtn = e.target.closest('.wsp-action-btn');
    if (wspBtn) {
        if (!requireAuth()) return;
        const idx = parseInt(wspBtn.dataset.idx);
        let msg = `Hola! Quiero consultar por el *${products[idx].name}*. ¿Me podés decir el precio y disponibilidad? ¡Gracias!`;
        if (currentUser) msg += `\n\nMi nombre es ${currentUser.name}.`;
        window.open('https://wa.me/5493329629186?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
    }
});

/* Carga de imágenes */
function showImg(idx, n) {
    const container  = document.getElementById('img-' + idx);
    if (!container) return;
    const cachedImg  = imgCache[idx][n];
    if (cachedImg.complete && cachedImg.naturalWidth > 0) {
        mountImg(container, cachedImg, idx);
    } else {
        cachedImg.onload  = () => mountImg(container, cachedImg, idx);
        cachedImg.onerror = () => {
            container.className = 'card-placeholder w-full h-full';
            container.style.height = '240px';
            container.innerHTML = `<span style="font-size:52px;">${icons[idx]}</span><span>Sin imagen aún</span>`;
        };
    }
}
function mountImg(container, img, idx) {
    const clone = img.cloneNode();
    clone.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    container.innerHTML = '';
    container.style.cssText = 'height:240px;display:block;background:none;';
    container.appendChild(clone);
}

/* Enter key en formularios */
document.getElementById('login-pass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('login-email').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('reg-pass2').addEventListener('keydown', e => { if (e.key === 'Enter') doRegister(); });