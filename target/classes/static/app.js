/* =============================================
   Configuración
   ============================================= */
const API = '/api/productos';
const DIAS_ALERTA = 7; // días antes de caducidad para mostrar alerta

/* =============================================
   Estado local
   ============================================= */
let productos = [];
let productoAEliminar = null;

/* =============================================
   Utilidades de fecha
   ============================================= */
function diasParaCaducar(fechaStr) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(fechaStr + 'T00:00:00');
  return Math.floor((fecha - hoy) / (1000 * 60 * 60 * 24));
}

function estadoProducto(fechaStr) {
  const dias = diasParaCaducar(fechaStr);
  if (dias < 0)              return 'caducado';
  if (dias <= DIAS_ALERTA)   return 'proximo';
  return 'ok';
}

function formatFecha(fechaStr) {
  const [y, m, d] = fechaStr.split('-');
  return `${d}/${m}/${y}`;
}

/* =============================================
   API calls
   ============================================= */
async function apiGet() {
  const res = await fetch(API);
  if (!res.ok) throw new Error('Error al cargar productos');
  return res.json();
}

async function apiPost(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error al crear producto');
  return res.json();
}

async function apiPut(id, data) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error al actualizar producto');
  return res.json();
}

async function apiDelete(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error al eliminar producto');
}

/* =============================================
   Renderizado
   ============================================= */
function renderAlertas() {
  const container = document.getElementById('alertas-container');
  const proximos = productos.filter(p => estadoProducto(p.fechaCaducidad) === 'proximo');
  const caducados = productos.filter(p => estadoProducto(p.fechaCaducidad) === 'caducado');

  container.innerHTML = '';

  if (proximos.length > 0) {
    container.insertAdjacentHTML('beforeend', `
      <div class="alerta-banner">
        <h3>⚠️ Productos próximos a caducar (en ${DIAS_ALERTA} días o menos)</h3>
        <ul>
          ${proximos.map(p => {
            const dias = diasParaCaducar(p.fechaCaducidad);
            const texto = dias === 0 ? 'caduca HOY' : `caduca en ${dias} día${dias !== 1 ? 's' : ''}`;
            return `<li class="alerta-item">🍽️ ${p.nombre} — ${texto}</li>`;
          }).join('')}
        </ul>
      </div>
    `);
  }

  if (caducados.length > 0) {
    container.insertAdjacentHTML('beforeend', `
      <div class="alerta-banner" style="border-left-color:#dc2626;background:#fee2e2;">
        <h3 style="color:#991b1b">❌ Productos caducados (${caducados.length})</h3>
        <ul>
          ${caducados.map(p => `<li class="alerta-item" style="background:#fca5a5;border-color:#f87171;color:#7f1d1d">🗑️ ${p.nombre} — caducó el ${formatFecha(p.fechaCaducidad)}</li>`).join('')}
        </ul>
      </div>
    `);
  }
}

function renderTabla() {
  const filtroTexto = document.getElementById('filtro-texto').value.toLowerCase();
  const filtroEstado = document.getElementById('filtro-estado').value;

  const filtrados = productos.filter(p => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(filtroTexto) ||
      p.tipoComida.toLowerCase().includes(filtroTexto);
    const estado = estadoProducto(p.fechaCaducidad);
    const coincideEstado = filtroEstado === 'todos' || estado === filtroEstado;
    return coincideTexto && coincideEstado;
  });

  const tbody = document.getElementById('tabla-body');
  const msgVacio = document.getElementById('msg-vacio');

  if (filtrados.length === 0) {
    tbody.innerHTML = '';
    msgVacio.style.display = 'block';
    return;
  }
  msgVacio.style.display = 'none';

  tbody.innerHTML = filtrados.map(p => {
    const estado = estadoProducto(p.fechaCaducidad);
    const dias = diasParaCaducar(p.fechaCaducidad);

    const badgeClase = { ok: 'badge-ok', proximo: 'badge-proximo', caducado: 'badge-caducado' }[estado];
    const badgeTexto = {
      ok: `✅ OK (${dias}d)`,
      proximo: `⚠️ ${dias === 0 ? 'Caduca hoy' : `${dias}d`}`,
      caducado: `❌ Caducado`
    }[estado];

    return `
      <tr>
        <td><span style="color:var(--muted);font-size:.85rem">#${p.id}</span></td>
        <td><strong>${escapeHtml(p.nombre)}</strong></td>
        <td>${escapeHtml(p.tipoComida)}</td>
        <td>${formatFecha(p.fechaCaducidad)}</td>
        <td><span class="badge ${badgeClase}">${badgeTexto}</span></td>
        <td>
          <div class="acciones">
            <button class="btn btn-secondary btn-sm" onclick="iniciarEdicion(${p.id})">✏️ Editar</button>
            <button class="btn btn-danger btn-sm" onclick="confirmarBorrado(${p.id}, '${escapeHtml(p.nombre)}')">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* =============================================
   Formulario
   ============================================= */
document.getElementById('producto-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('producto-id').value;
  const datos = {
    nombre:        document.getElementById('nombre').value.trim(),
    tipoComida:    document.getElementById('tipoComida').value.trim(),
    fechaCaducidad:document.getElementById('fechaCaducidad').value
  };

  try {
    if (id) {
      await apiPut(id, datos);
      toast('Producto actualizado correctamente', 'success');
    } else {
      await apiPost(datos);
      toast('Producto creado correctamente', 'success');
    }
    resetFormulario();
    await cargarProductos();
  } catch (err) {
    toast(err.message, 'error');
  }
});

function iniciarEdicion(id) {
  const p = productos.find(x => x.id === id);
  if (!p) return;

  document.getElementById('producto-id').value = p.id;
  document.getElementById('nombre').value = p.nombre;
  document.getElementById('tipoComida').value = p.tipoComida;
  document.getElementById('fechaCaducidad').value = p.fechaCaducidad;

  document.getElementById('form-title').textContent = '✏️ Editar producto';
  document.getElementById('btn-guardar').textContent = '💾 Actualizar';
  document.getElementById('btn-cancelar').style.display = 'inline-flex';

  document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
}

function resetFormulario() {
  document.getElementById('producto-form').reset();
  document.getElementById('producto-id').value = '';
  document.getElementById('form-title').textContent = 'Añadir producto';
  document.getElementById('btn-guardar').textContent = '💾 Guardar';
  document.getElementById('btn-cancelar').style.display = 'none';
}

document.getElementById('btn-cancelar').addEventListener('click', resetFormulario);

/* =============================================
   Modal de confirmación de borrado
   ============================================= */
function confirmarBorrado(id, nombre) {
  productoAEliminar = id;
  document.getElementById('modal-texto').textContent =
    `¿Seguro que quieres eliminar "${nombre}"? Esta acción no se puede deshacer.`;
  document.getElementById('modal-overlay').style.display = 'flex';
}

document.getElementById('btn-confirm-delete').addEventListener('click', async () => {
  document.getElementById('modal-overlay').style.display = 'none';
  try {
    await apiDelete(productoAEliminar);
    toast('Producto eliminado', 'success');
    await cargarProductos();
  } catch (err) {
    toast(err.message, 'error');
  }
  productoAEliminar = null;
});

document.getElementById('btn-cancel-delete').addEventListener('click', () => {
  document.getElementById('modal-overlay').style.display = 'none';
  productoAEliminar = null;
});

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('modal-overlay').style.display = 'none';
    productoAEliminar = null;
  }
});

/* =============================================
   Filtros
   ============================================= */
document.getElementById('filtro-texto').addEventListener('input', renderTabla);
document.getElementById('filtro-estado').addEventListener('change', renderTabla);

/* =============================================
   Toast
   ============================================= */
function toast(msg, tipo = 'success') {
  const t = document.createElement('div');
  t.className = `toast toast-${tipo}`;
  t.textContent = msg;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* =============================================
   Carga inicial
   ============================================= */
async function cargarProductos() {
  try {
    productos = await apiGet();
    renderAlertas();
    renderTabla();
  } catch (err) {
    toast('No se pudo conectar con el servidor', 'error');
  }
}

cargarProductos();
