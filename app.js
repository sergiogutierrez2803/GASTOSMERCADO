/**
 * Control de Mercado — app.js
 * Lógica principal de la aplicación
 * Tecnologías: JavaScript Vanilla, LocalStorage
 */

'use strict';

// ============================================================
// CONSTANTES Y CONFIGURACIÓN
// ============================================================

/** Presupuesto mensual por persona en pesos colombianos */
const PRESUPUESTO_INICIAL = 500000;

/** Clave de almacenamiento en LocalStorage */
const STORAGE_KEY = 'controlMercado_v1';

// ============================================================
// ESTADO DE LA APLICACIÓN
// ============================================================

/**
 * Estado global de la app.
 * Se carga desde LocalStorage al iniciar y se persiste en cada cambio.
 * @type {{ paola: number, sergio: number, historial: Array }}
 */
let estado = {
  paola:     0,        // Total gastado por Paola
  sergio:    0,        // Total gastado por Sergio
  historial: []        // Array de objetos de gasto
};

/** Filtro activo en el historial ('todos' | 'Paola' | 'Sergio') */
let filtroActivo = 'todos';

// ============================================================
// PERSISTENCIA — LocalStorage
// ============================================================

/**
 * Guarda el estado actual en LocalStorage.
 */
function guardarEstado() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

/**
 * Carga el estado desde LocalStorage.
 * Si no existe o hay un error, usa el estado inicial.
 */
function cargarEstado() {
  try {
    const datos = localStorage.getItem(STORAGE_KEY);
    if (datos) {
      const parsed = JSON.parse(datos);
      // Validar estructura mínima antes de asignar
      if (
        typeof parsed.paola === 'number' &&
        typeof parsed.sergio === 'number' &&
        Array.isArray(parsed.historial)
      ) {
        estado = parsed;
      }
    }
  } catch (e) {
    console.warn('Error cargando estado desde LocalStorage:', e);
  }
}

// ============================================================
// FORMATO DE VALORES
// ============================================================

/**
 * Formatea un número como pesos colombianos sin decimales.
 * Ej: 500000 → "$500.000"
 * @param {number} valor
 * @returns {string}
 */
function formatearPesos(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(valor);
}

/**
 * Formatea una fecha ISO a texto legible.
 * @param {string} isoString
 * @returns {string} Ej: "24 ago 2025 · 10:35 a.m."
 */
function formatearFecha(isoString) {
  const fecha = new Date(isoString);
  const opciones = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  return fecha.toLocaleString('es-CO', opciones).replace(',', ' ·');
}

// ============================================================
// ACTUALIZACIÓN DE LA INTERFAZ
// ============================================================

/**
 * Actualiza todas las tarjetas y el historial en pantalla.
 */
function actualizarUI() {
  actualizarTarjeta('Paola', estado.paola);
  actualizarTarjeta('Sergio', estado.sergio);
  renderizarHistorial();
  actualizarContadorHistorial();
}

/**
 * Actualiza los valores y la barra de progreso de una tarjeta.
 * @param {'Paola'|'Sergio'} persona
 * @param {number} totalGastado
 */
function actualizarTarjeta(persona, totalGastado) {
  const nombreLower   = persona.toLowerCase();
  const disponible    = PRESUPUESTO_INICIAL - totalGastado;
  const porcentaje    = Math.min((totalGastado / PRESUPUESTO_INICIAL) * 100, 100);
  const porcentajeStr = `${Math.round(porcentaje)}%`;

  // Actualizar textos
  document.getElementById(`gastado${persona}`).textContent    = formatearPesos(totalGastado);
  document.getElementById(`disponible${persona}`).textContent = formatearPesos(disponible);
  document.getElementById(`porcentaje${persona}`).textContent = porcentajeStr;

  // Actualizar barra de progreso
  const barra = document.getElementById(`barra${persona}`);
  barra.style.width = `${porcentaje}%`;

  // Cambiar color de la barra según el porcentaje
  barra.classList.remove('barra-warning', 'barra-danger');
  if (porcentaje >= 90) {
    barra.classList.add('barra-danger');
  } else if (porcentaje >= 70) {
    barra.classList.add('barra-warning');
  }

  // Cambiar color del saldo disponible según criticidad
  const elDisponible = document.getElementById(`disponible${persona}`);
  elDisponible.classList.remove('disponible-bajo', 'disponible-critico');
  if (disponible <= 0) {
    elDisponible.classList.add('disponible-critico');
    elDisponible.textContent = disponible < 0
      ? `−${formatearPesos(Math.abs(disponible))} ⚠️`
      : '$0';
  } else if (disponible < 100000) {
    elDisponible.classList.add('disponible-bajo');
  }
}

/**
 * Renderiza el historial de gastos filtrado en el DOM.
 */
function renderizarHistorial() {
  const lista = document.getElementById('historialLista');
  const vacio = document.getElementById('historialVacio');

  // Filtrar según el filtro activo
  const gastosFiltrados = filtroActivo === 'todos'
    ? [...estado.historial]
    : estado.historial.filter(g => g.persona === filtroActivo);

  // Mostrar/ocultar estado vacío
  if (gastosFiltrados.length === 0) {
    lista.innerHTML = '';
    vacio.style.display = 'block';
    return;
  }

  vacio.style.display = 'none';

  // Ordenar del más reciente al más antiguo
  const gastosOrdenados = [...gastosFiltrados].sort(
    (a, b) => new Date(b.fecha) - new Date(a.fecha)
  );

  // Generar HTML de cada ítem
  lista.innerHTML = gastosOrdenados.map(gasto => `
    <li class="historial-item item-${gasto.persona.toLowerCase()}" data-id="${gasto.id}">
      <span class="item-badge">${gasto.persona === 'Paola' ? '👩' : '👨'}</span>
      <div class="item-info">
        <div class="item-persona">${gasto.persona}</div>
        <div class="item-descripcion">${escapeHTML(gasto.descripcion || 'Sin descripción')}</div>
        <div class="item-fecha">${formatearFecha(gasto.fecha)}</div>
      </div>
      <div class="item-valor">${formatearPesos(gasto.valor)}</div>
      <button
        class="btn-eliminar"
        onclick="eliminarGasto('${gasto.id}')"
        aria-label="Eliminar gasto de ${escapeHTML(gasto.descripcion || 'sin descripción')}"
        title="Eliminar gasto"
      >🗑</button>
    </li>
  `).join('');
}

/**
 * Actualiza el contador de registros en el encabezado del historial.
 */
function actualizarContadorHistorial() {
  const total = estado.historial.length;
  const el = document.getElementById('historialContador');
  el.textContent = total === 1 ? '1 registro' : `${total} registros`;
}

/**
 * Muestra el mes y año actual en el encabezado.
 */
function mostrarMesActual() {
  const hoy = new Date();
  const opciones = { month: 'long', year: 'numeric' };
  const texto = hoy.toLocaleDateString('es-CO', opciones);
  document.getElementById('mesActual').textContent = texto;
}

// ============================================================
// SEGURIDAD — Escape HTML
// ============================================================

/**
 * Escapa caracteres especiales HTML para evitar XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

// ============================================================
// ACCIONES — Agregar gasto
// ============================================================

/**
 * Maneja el envío del formulario de gasto.
 * @param {Event} event
 */
function agregarGasto(event) {
  event.preventDefault();

  const errorEl = document.getElementById('formError');
  errorEl.classList.remove('visible');
  errorEl.textContent = '';

  // Obtener persona seleccionada
  const radioSeleccionado = document.querySelector('input[name="persona"]:checked');
  if (!radioSeleccionado) {
    mostrarError('Por favor selecciona una persona (Paola o Sergio).');
    return;
  }
  const persona = radioSeleccionado.value;

  // Obtener y validar el valor
  const inputValor = document.getElementById('inputValor');
  const valorRaw   = inputValor.value.trim();
  const valor      = parseFloat(valorRaw);

  if (!valorRaw || isNaN(valor) || valor <= 0) {
    mostrarError('Ingresa un valor válido mayor a $0.');
    inputValor.focus();
    return;
  }

  if (!Number.isInteger(valor)) {
    mostrarError('Por favor ingresa un número entero (sin decimales).');
    inputValor.focus();
    return;
  }

  // Validar que no supere el presupuesto (advertencia opcional, no bloquea)
  const gastadoActual = estado[persona.toLowerCase()];
  const disponible    = PRESUPUESTO_INICIAL - gastadoActual;
  if (valor > disponible && disponible > 0) {
    // Solo advertencia, no bloquea el registro
  }

  // Obtener descripción
  const descripcion = document.getElementById('inputDescripcion').value.trim();

  // Crear objeto de gasto
  const nuevoGasto = {
    id:          crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2),
    persona,
    valor,
    descripcion: descripcion || '',
    fecha:       new Date().toISOString()
  };

  // Actualizar estado
  estado[persona.toLowerCase()] += valor;
  estado.historial.push(nuevoGasto);

  // Persistir y actualizar UI
  guardarEstado();
  actualizarUI();

  // Limpiar formulario
  document.getElementById('inputValor').value       = '';
  document.getElementById('inputDescripcion').value = '';

  // Notificación
  mostrarToast(`✅ Gasto de ${formatearPesos(valor)} registrado para ${persona}`);
}

/**
 * Muestra un mensaje de error en el formulario.
 * @param {string} mensaje
 */
function mostrarError(mensaje) {
  const errorEl = document.getElementById('formError');
  errorEl.textContent = mensaje;
  errorEl.classList.add('visible');
}

// ============================================================
// ACCIONES — Eliminar gasto
// ============================================================

/**
 * Elimina un gasto del historial por su ID y actualiza el saldo.
 * @param {string} id
 */
function eliminarGasto(id) {
  const indice = estado.historial.findIndex(g => g.id === id);
  if (indice === -1) return;

  const gasto = estado.historial[indice];

  // Restar el valor al gasto de la persona
  estado[gasto.persona.toLowerCase()] = Math.max(
    0,
    estado[gasto.persona.toLowerCase()] - gasto.valor
  );

  // Eliminar del historial
  estado.historial.splice(indice, 1);

  // Persistir y actualizar UI
  guardarEstado();
  actualizarUI();

  mostrarToast(`🗑 Gasto eliminado (${formatearPesos(gasto.valor)})`);
}

// ============================================================
// ACCIONES — Filtrar historial
// ============================================================

/**
 * Aplica un filtro al historial y actualiza los botones activos.
 * @param {'todos'|'Paola'|'Sergio'} filtro
 */
function filtrarHistorial(filtro) {
  filtroActivo = filtro;

  // Actualizar clases de botones de filtro
  document.querySelectorAll('.filtro-btn').forEach(btn => {
    btn.classList.toggle('filtro-activo', btn.dataset.filtro === filtro);
  });

  renderizarHistorial();
}

// ============================================================
// ACCIONES — Reiniciar mes
// ============================================================

/**
 * Muestra el modal de confirmación de reinicio.
 */
function confirmarReinicio() {
  document.getElementById('modalOverlay').classList.add('visible');
}

/**
 * Cierra el modal de confirmación sin hacer cambios.
 */
function cerrarModal() {
  document.getElementById('modalOverlay').classList.remove('visible');
}

/**
 * Reinicia ambos presupuestos a $500.000 y limpia el historial.
 */
function reiniciarMes() {
  estado = {
    paola:     0,
    sergio:    0,
    historial: []
  };
  filtroActivo = 'todos';

  // Resetear filtros en UI
  document.querySelectorAll('.filtro-btn').forEach(btn => {
    btn.classList.toggle('filtro-activo', btn.dataset.filtro === 'todos');
  });

  guardarEstado();
  actualizarUI();
  cerrarModal();

  mostrarToast('🔄 Mes reiniciado. ¡Presupuestos restablecidos!');
}

// ============================================================
// NOTIFICACIONES — Toast
// ============================================================

/** @type {number|null} ID del timer del toast actual */
let toastTimer = null;

/**
 * Muestra una notificación temporal tipo toast.
 * @param {string} mensaje
 * @param {number} [duracion=3000] Milisegundos de duración
 */
function mostrarToast(mensaje, duracion = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.classList.add('show');

  // Si había un timer anterior, limpiarlo
  if (toastTimer) clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    toastTimer = null;
  }, duracion);
}

// ============================================================
// CIERRE DEL MODAL AL TOCAR FUERA
// ============================================================

document.addEventListener('click', function(e) {
  const overlay = document.getElementById('modalOverlay');
  if (e.target === overlay) {
    cerrarModal();
  }
});

// ============================================================
// REGISTRO DEL SERVICE WORKER (PWA)
// ============================================================

/**
 * Registra el Service Worker para habilitar funcionalidad offline.
 */
function registrarServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./service-worker.js')
        .then(reg => console.log('✅ Service Worker registrado:', reg.scope))
        .catch(err => console.warn('⚠️ Service Worker no registrado:', err));
    });
  }
}

// ============================================================
// INICIALIZACIÓN
// ============================================================

/**
 * Punto de entrada de la aplicación.
 * Se ejecuta cuando el DOM está completamente cargado.
 */
document.addEventListener('DOMContentLoaded', () => {
  cargarEstado();
  mostrarMesActual();
  actualizarUI();
  registrarServiceWorker();

  console.log('🛒 Control de Mercado iniciado correctamente.');
});
