const svgEditar = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
const svgEliminar = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`;

function obtenerProductos() {
    const guardados = localStorage.getItem('zulegio_productos');
    if (!guardados) {
        localStorage.setItem('zulegio_productos', JSON.stringify([]));
        return [];
    }
    return JSON.parse(guardados);
}

function verificarClave() {
    const pass = document.getElementById('admin-pass').value;
    if (pass === '1234') {
        document.getElementById('login-screen').style.display = 'none';
        cargarPanel();
    } else {
        alert('Clave incorrecta. Probá con 1234');
    }
}

function cargarPanel() {
    document.getElementById('config-whatsapp').value = localStorage.getItem('zulegio_whatsapp') || '5493530000000';
    renderizarLista();
}

function guardarWhatsapp() {
    const tel = document.getElementById('config-whatsapp').value.trim();
    localStorage.setItem('zulegio_whatsapp', tel);
    alert('WhatsApp actualizado y sincronizado con la tienda.');
}

function procesarImagen(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const maxW = 500;
            const scale = maxW / img.width;
            canvas.width = maxW;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            document.getElementById('prod-img').value = canvas.toDataURL('image/jpeg', 0.78);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function guardarProducto(e) {
    e.preventDefault();
    const productos = obtenerProductos();
    const editId = document.getElementById('edit-id').value;

    const nuevoProd = {
        id: editId ? Number(editId) : Date.now(),
        nombre: document.getElementById('prod-nombre').value,
        categoria: document.getElementById('prod-categoria').value,
        precio: Number(document.getElementById('prod-precio').value),
        precioViejo: document.getElementById('prod-precio-viejo').value ? Number(document.getElementById('prod-precio-viejo').value) : "",
        promo: document.getElementById('prod-promo').value,
        stock: document.getElementById('prod-stock').value,
        imagen: document.getElementById('prod-img').value
    };

    if (editId) {
        const index = productos.findIndex(p => p.id === Number(editId));
        productos[index] = nuevoProd;
    } else {
        productos.unshift(nuevoProd);
    }

    localStorage.setItem('zulegio_productos', JSON.stringify(productos));
    cancelarEdicion();
    renderizarLista();
}

function editarProducto(id) {
    const prod = obtenerProductos().find(p => p.id === id);
    if (!prod) return;

    document.getElementById('edit-id').value = prod.id;
    document.getElementById('prod-nombre').value = prod.nombre;
    document.getElementById('prod-categoria').value = prod.categoria;
    document.getElementById('prod-precio').value = prod.precio;
    document.getElementById('prod-precio-viejo').value = prod.precioViejo || '';
    document.getElementById('prod-promo').value = prod.promo || '';
    document.getElementById('prod-stock').value = prod.stock || 'disponible';
    document.getElementById('prod-img').value = prod.imagen;

    document.getElementById('form-title').textContent = 'Editando Prenda';
    document.getElementById('btn-submit').textContent = 'Actualizar Cambios';
    document.getElementById('btn-cancel').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelarEdicion() {
    document.getElementById('product-form').reset();
    document.getElementById('edit-id').value = '';
    document.getElementById('form-title').textContent = 'Agregar Nueva Prenda';
    document.getElementById('btn-submit').textContent = 'Guardar Prenda en Tienda';
    document.getElementById('btn-cancel').style.display = 'none';
}

function cambiarStockRapido(id) {
    const productos = obtenerProductos();
    const prod = productos.find(p => p.id === id);
    prod.stock = prod.stock === 'agotado' ? 'disponible' : 'agotado';
    localStorage.setItem('zulegio_productos', JSON.stringify(productos));
    renderizarLista();
}

function eliminarProducto(id) {
    if (!confirm('¿Seguro que querés eliminar esta prenda de la tienda?')) return;
    const filtrados = obtenerProductos().filter(p => p.id !== id);
    localStorage.setItem('zulegio_productos', JSON.stringify(filtrados));
    renderizarLista();
}

function renderizarLista() {
    const productos = obtenerProductos();
    const filtro = (document.getElementById('search-inventory')?.value || '').toLowerCase();
    const lista = document.getElementById('admin-products-list');
    lista.innerHTML = '';

    document.getElementById('stat-total').textContent = productos.length;
    document.getElementById('stat-promos').textContent = productos.filter(p => p.promo).length;
    document.getElementById('stat-nostock').textContent = productos.filter(p => p.stock === 'agotado').length;

    const filtrados = productos.filter(p =>
        p.nombre.toLowerCase().includes(filtro) ||
        p.categoria.toLowerCase().includes(filtro)
    );

    if (filtrados.length === 0) {
        lista.innerHTML = '<p style="text-align:center; color:#9ca3af; padding:25px;">No se encontraron prendas.</p>';
        return;
    }

    filtrados.forEach(p => {
        const esAgotado = p.stock === 'agotado';
        lista.innerHTML += `
            <div class="product-row ${esAgotado ? 'status-out' : 'status-available'}">
                <div class="prod-left">
                    <img src="${p.imagen}" alt="${p.nombre}">
                    <div class="prod-details">
                        <h4>${p.nombre}</h4>
                        <small>${p.categoria.toUpperCase()} &bull; $${Number(p.precio).toLocaleString('es-AR')}</small>
                        ${p.promo ? `<span class="promo-pill">${p.promo}</span>` : ''}
                    </div>
                </div>
                <div class="prod-actions">
                    <button class="btn-stock" onclick="cambiarStockRapido(${p.id})">
                        ${esAgotado ? 'Marcar Disponible' : 'Marcar Agotado'}
                    </button>
                    <button class="icon-action-btn btn-edit" onclick="editarProducto(${p.id})" title="Editar prenda">
                        ${svgEditar}
                    </button>
                    <button class="icon-action-btn btn-del" onclick="eliminarProducto(${p.id})" title="Eliminar prenda">
                        ${svgEliminar}
                    </button>
                </div>
            </div>
        `;
    });
}
function abrirModalGuia() {
    if (typeof cargarGuiaEnPanel === 'function') cargarGuiaEnPanel();
    document.getElementById('modal-guia-talles')?.classList.add('open');
}

function cerrarModalGuia() {
    document.getElementById('modal-guia-talles')?.classList.remove('open');
}

function guardarGuiaTalles() {
    const guia = {
        s: document.getElementById('talle-s').value,
        m: document.getElementById('talle-m').value,
        l: document.getElementById('talle-l').value,
        xl: document.getElementById('talle-xl').value,
        p38: document.getElementById('talle-38').value,
        p40: document.getElementById('talle-40').value,
        p42: document.getElementById('talle-42').value,
        p44: document.getElementById('talle-44').value
    };
    localStorage.setItem('zulegio_guia_talles', JSON.stringify(guia));
    cerrarModalGuia();
    alert('Guía de talles actualizada en la tienda.');
}

