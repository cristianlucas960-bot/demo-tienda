let carrito = [];

const productosEjemplo = [
    { id: 1, nombre: "Jean Roto Denim Clásico", categoria: "jeans", precio: 24999, precioViejo: 35700, promo: "30% OFF", stock: "disponible", imagen: "https://unsplash.com" },
    { id: 2, nombre: "Remera Básica Bordo", categoria: "remeras", precio: 9999, precioViejo: 14500, promo: "30% OFF", stock: "disponible", imagen: "https://unsplash.com" },
    { id: 3, nombre: "Bermuda Denim Slim", categoria: "bermudas", precio: 18499, precioViejo: 26400, promo: "30% OFF", stock: "disponible", imagen: "https://unsplash.com" },
    { id: 4, nombre: "Polo Pique Clásico", categoria: "camisas", precio: 14999, precioViejo: "", promo: "NUEVO", stock: "disponible", imagen: "https://unsplash.com" }
];

const svgCarritoBoton = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>`;

const htmlCarritoVacio = `
    <div class="empty-cart-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p>Tu carrito está vacío</p>
        <span>Elegí un talle y tocá "Agregar" en cualquier prenda</span>
    </div>
`;

document.addEventListener('DOMContentLoaded', () => {
    crearToast();
    cargarTienda();
    actualizarCarrito();
    actualizarLinkWhatsapp();
});

function crearToast() {
    if (!document.getElementById('toast-msg')) {
        const toast = document.createElement('div');
        toast.id = 'toast-msg';
        toast.className = 'toast-notification';
        document.body.appendChild(toast);
    }
}

let toastTimer;
function mostrarAvisoAgregado(nombre, talle) {
    const toast = document.getElementById('toast-msg');
    const iconoCarrito = document.querySelector('.cart-trigger-btn');

    if (iconoCarrito) {
        iconoCarrito.classList.add('bump');
        setTimeout(() => iconoCarrito.classList.remove('bump'), 300);
    }

    if (toast) {
        toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#25D366;"></i> Agregado: ${nombre} (${talle})`;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
}

function actualizarLinkWhatsapp() {
    let tel = '5493530000000';
    try {
        tel = localStorage.getItem('zulegio_whatsapp') || tel;
    } catch (e) {}

    const url = 'https://wa.me' + tel;
    const linkBanner = document.getElementById('whatsapp-banner-link');
    const linkFloat = document.getElementById('whatsapp-float-btn');

    if (linkBanner) linkBanner.href = url;
    if (linkFloat) linkFloat.href = url;
}


function obtenerTallesPorCategoria(categoria) {
    if (categoria === 'jeans' || categoria === 'bermudas') {
        return ['38', '40', '42', '44', '46'];
    }
    return ['S', 'M', 'L', 'XL'];
}

function seleccionarTalle(boton) {
    const caja = boton.closest('.ml-size-box');
    caja.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
    boton.classList.add('selected');

    const etiquetaValor = caja.querySelector('.selected-size-text');
    if (etiquetaValor) {
        etiquetaValor.textContent = boton.textContent;
    }
}

function cargarTienda() {
    const contenedor = document.getElementById('products-grid');
    if (!contenedor) return;

    let productos = [];
    try {
        const guardados = localStorage.getItem('zulegio_productos');
        productos = guardados ? JSON.parse(guardados) : productosEjemplo;
    } catch (e) {
        productos = productosEjemplo;
    }

    contenedor.innerHTML = '';

    if (productos.length === 0) {
        contenedor.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #9ca3af; padding: 30px;">Aún no hay prendas cargadas en la tienda.</p>';
        return;
    }

    productos.forEach(p => {
        const agotado = p.stock === 'agotado';
        const nombreSeguro = p.nombre.replace(/'/g, "\\'");
        const talles = obtenerTallesPorCategoria(p.categoria);
        const talleInicial = talles[1] || talles[0];

        const botonesTalle = talles.map((t, idx) =>
            `<button type="button" class="size-btn ${idx === 1 ? 'selected' : ''}" onclick="seleccionarTalle(this)">${t}</button>`
        ).join('');

        contenedor.innerHTML += `
            <div class="product-card" data-category="${p.categoria}" style="${agotado ? 'opacity: 0.72;' : ''}">
                ${agotado ? '<span class="badge" style="background:#52525b;">SIN STOCK</span>' : (p.promo ? `<span class="badge offer">${p.promo}</span>` : '')}
                <div class="img-container" onclick="abrirZoom('${p.imagen}')">
                    <img src="${p.imagen}" alt="${p.nombre}">
                </div>
                <div class="product-info">
                    <h3 class="product-title">${p.nombre}</h3>
                    <div class="product-price">
                        <span class="price-current">$${Number(p.precio).toLocaleString('es-AR')}</span>
                        ${p.precioViejo ? `<span class="price-old">$${Number(p.precioViejo).toLocaleString('es-AR')}</span>` : ''}
                    </div>
                                       ${!agotado ? `
                        <div class="ml-size-box">
                            <div class="size-header-row">
                                <span class="ml-size-label" style="margin:0;">Talle: <strong class="selected-size-text">${talleInicial}</strong></span>
                                <button type="button" class="size-guide-link" onclick="abrirTablaTalles()">Guía</button>
                            </div>
                            <div class="size-selector">${botonesTalle}</div>
                        </div>
                    ` : ''}

                    <button class="add-to-cart-btn" ${agotado ? 'disabled style="background:#a1a1aa; cursor:not-allowed;"' : `onclick="prepararAgregar(this, '${nombreSeguro}', ${p.precio}, '${p.imagen}')"`}>
                        ${agotado ? 'Agotado' : `${svgCarritoBoton} Agregar al carrito`}
                    </button>
                </div>
            </div>
        `;
    });
}

function prepararAgregar(boton, nombre, precio, imagen) {
    const infoBox = boton.closest('.product-info');
    const talleActivo = infoBox?.querySelector('.size-btn.selected');
    const talle = talleActivo ? talleActivo.textContent : 'Único';
    agregarAlCarrito(nombre, precio, imagen, talle);
}

function filtrarCategoria(categoria, boton = null) {
    const tarjetas = document.querySelectorAll('.product-card');
    const titulo = document.getElementById('titulo-categoria');
    const seccion = document.getElementById('seccion-productos');

    if (boton) {
        document.querySelectorAll('.category-card').forEach(btn => btn.classList.remove('active'));
        boton.classList.add('active');
    }

    if (titulo) {
        titulo.textContent = categoria === 'todos'
            ? 'Productos Destacados'
            : categoria.charAt(0).toUpperCase() + categoria.slice(1);
    }

    tarjetas.forEach(tarjeta => {
        const catProducto = tarjeta.getAttribute('data-category');
        tarjeta.style.display = (categoria === 'todos' || catProducto === categoria) ? 'flex' : 'none';
    });

    if (seccion) seccion.scrollIntoView({ behavior: 'smooth' });
}

function toggleCarrito() {
    document.getElementById('cart-sidebar')?.classList.toggle('open');
    document.getElementById('cart-overlay')?.classList.toggle('open');
}

function toggleMenu() {
    document.getElementById('nav-links')?.classList.toggle('open');
}

function cerrarMenu() {
    document.getElementById('nav-links')?.classList.remove('open');
}

function agregarAlCarrito(nombre, precio, imagen, talle = 'M') {
    const existente = carrito.find(item => item.nombre === nombre && item.talle === talle);
    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ nombre, precio, imagen, talle, cantidad: 1 });
    }
    actualizarCarrito();
    mostrarAvisoAgregado(nombre, talle);
}

function cambiarCantidad(index, cambio) {
    carrito[index].cantidad += cambio;
    if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
    actualizarCarrito();
}

function eliminarProducto(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
}
function actualizarCarrito() {
    const contenedor = document.getElementById('cart-items');
    const contador = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    if (!contenedor) return;

    contenedor.innerHTML = '';
    let total = 0;
    let totalUnidades = 0;

    if (carrito.length === 0) {
        contenedor.innerHTML = htmlCarritoVacio;
    } else {
        carrito.forEach((item, index) => {
            total += item.precio * item.cantidad;
            totalUnidades += item.cantidad;
            contenedor.innerHTML += `
                <div class="cart-item">
                    <img src="${item.imagen}" alt="${item.nombre}">
                    <div class="cart-item-info">
                        <h4>${item.nombre}</h4>
                        <span class="cart-item-size">Talle: ${item.talle}</span>
                        <p>$${Number(item.precio).toLocaleString('es-AR')}</p>
                        <div class="cart-qty">
                            <button onclick="cambiarCantidad(${index}, -1)">-</button>
                            <span>${item.cantidad}</span>
                            <button onclick="cambiarCantidad(${index}, 1)">+</button>
                        </div>
                    </div>
                    <button class="cart-remove" onclick="eliminarProducto(${index})" title="Eliminar prenda" aria-label="Eliminar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                    </button>
                </div>
            `;
        });
    }

    if (contador) contador.textContent = totalUnidades;
    if (totalEl) totalEl.textContent = `$${total.toLocaleString('es-AR')}`;
}


function finalizarPedido() {
    if (carrito.length === 0) {
        alert('Tu carrito está vacío.');
        return;
    }

    let mensaje = 'Hola Zulegio Fashion! Quiero realizar el siguiente pedido:%0A%0A';
    let total = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        mensaje += `• ${item.cantidad}x ${item.nombre} (Talle ${item.talle}) - $${subtotal.toLocaleString('es-AR')}%0A`;
    });

    mensaje += `%0A*Total: $${total.toLocaleString('es-AR')}*`;

    let telefono = '5493530000000';
    try {
        telefono = localStorage.getItem('zulegio_whatsapp') || telefono;
    } catch (e) {}

    window.open('https://wa.me' + telefono + '?text=' + mensaje, '_blank');
}

function abrirZoom(url) {
    const modal = document.getElementById('zoom-modal');
    const img = document.getElementById('zoom-img');
    if (img) img.src = url;
    if (modal) modal.classList.add('open');
}

function cerrarZoom() {
    document.getElementById('zoom-modal')?.classList.remove('open');
}
function abrirTablaTalles() {
    document.getElementById('size-guide-modal')?.classList.add('open');
}

function cerrarTablaTalles() {
    document.getElementById('size-guide-modal')?.classList.remove('open');
}
