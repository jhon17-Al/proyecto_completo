/*
 * ============================================================
 * dashboard.js — Lógica principal del panel de control
 * ============================================================
 * Es el archivo más complejo del frontend. Gestiona todas las
 * interacciones de dashboard.html, que tiene dos secciones
 * principales accesibles mediante un toggle switch:
 *   - Registro de Ventas: formulario para crear una nueva venta.
 *   - Estadísticas: vista estática con gráficas en SVG.
 *
 * Su flujo al cargar la página:
 * 1. Verifica que el usuario esté autenticado (guard de auth).
 * 2. Muestra el nombre y correo del usuario en el header.
 * 3. Establece la fecha de hoy en el campo de fecha.
 * 4. Llama al backend para cargar los catálogos de selects (enums).
 * 5. Queda a la espera de que el usuario envíe el formulario.
 *
 * Depende de: api.js (Api), modal.js (Modal)
 * ============================================================
 */

// ── Guard de autenticación ────────────────────────────────────────────────
// Si no hay token válido, requireAuth() redirige al login y devuelve false.
// El "throw" detiene la ejecución de todo el script en ese caso, evitando
// que el resto del código intente acceder al DOM sin estar autenticado.
if (!Api.requireAuth()) throw new Error('not authenticated');

// ── Datos del usuario en el header ───────────────────────────────────────
// Muestra el username y el email en los elementos del encabezado.
// getUser() lee el objeto guardado en localStorage durante el login.
const user = Api.getUser();
if (user) {
    document.getElementById('headerUsername').textContent = user.username;
    document.getElementById('headerEmail').textContent   = user.email;
}

// ── Toggle switch entre secciones ────────────────────────────────────────
// Controla cuál de las dos secciones (ventas / estadísticas) está visible.
// Es llamada desde los atributos onclick del HTML del toggle.
// - tab: 'ventas' | 'estadisticas'
function switchTab(tab) {
    const isVentas = tab === 'ventas';

    // Activa o desactiva la clase "active" en los botones del toggle.
    // classList.toggle(clase, condición) agrega la clase si la condición es true,
    // o la elimina si es false; más eficiente que if/else separados.
    document.getElementById('thumbVentas')
        .classList.toggle('active', isVentas);
    document.getElementById('thumbEstadisticas')
        .classList.toggle('active', !isVentas);

    // Lo mismo para los contenedores de cada sección.
    // La clase "active" en CSS controla si la sección es visible o no.
    document.getElementById('secVentas')
        .classList.toggle('active', isVentas);
    document.getElementById('secEstadisticas')
        .classList.toggle('active', !isVentas);
}

// ── Carga de catálogos desde el backend ──────────────────────────────────
// Obtiene las listas de vendedores, locales y productos definidos en el
// servidor para poblar los <select> del formulario de ventas.
// Se declara como función async para poder usar await dentro.
async function loadEnums() {
    const res = await Api.get('/enums');

    // Si el backend no responde correctamente, no se puede usar el formulario.
    if (!res.ok) {
        Modal.error('No se pudieron cargar los catálogos. Recarga la página.');
        return;
    }

    // Desestructura las tres listas del objeto de respuesta.
    const { vendedores, locales, productos } = res.data.data;

    // Función auxiliar local: recibe el id de un <select> y un array de valores,
    // y agrega un <option> por cada valor al selector correspondiente.
    // v.replace(/_/g, ' ') convierte "NOMBRE_COMPUESTO" en "NOMBRE COMPUESTO"
    // para que sea más legible en la interfaz.
    const fill = (selectId, values) => {
        const sel = document.getElementById(selectId);
        values.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v;
            opt.textContent = v.replace(/_/g, ' ');
            sel.appendChild(opt);
        });
    };

    // Llena cada select con su respectivo catálogo.
    fill('vendedor', vendedores);
    fill('local',    locales);
    fill('producto', productos);
}

// Establece la fecha de hoy como valor por defecto del campo de fecha.
// valueAsDate acepta objetos Date directamente, sin necesidad de formatear strings.
document.getElementById('fechaVenta').valueAsDate = new Date();

// ── Registro de venta ─────────────────────────────────────────────────────
// Escucha el envío del formulario de venta y envía los datos al backend.
document.getElementById('ventaForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Lectura de todos los campos del formulario.
    const vendedor   = document.getElementById('vendedor').value;
    const fechaVenta = document.getElementById('fechaVenta').value;
    const local      = document.getElementById('local').value;
    const producto   = document.getElementById('producto').value;
    const valorRaw   = document.getElementById('valorTotal').value;

    // Validación: todos los campos son obligatorios.
    if (!vendedor || !fechaVenta || !local || !producto || !valorRaw) {
        Modal.error('Todos los campos son obligatorios para registrar la venta.');
        return;
    }

    // Convierte el valor ingresado a número decimal.
    // parseFloat devuelve NaN si el string no es un número válido.
    const valorTotal = parseFloat(valorRaw);

    // Valida que el valor sea un número positivo mayor a cero.
    if (isNaN(valorTotal) || valorTotal <= 0) {
        Modal.error('El valor total debe ser un número mayor a cero.');
        return;
    }

    // Bloquea el botón y muestra indicador de carga durante el envío.
    const btn = document.getElementById('ventaBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>&nbsp;Registrando...';

    // Envía los datos de la venta al endpoint correspondiente del backend.
    const res = await Api.post('/ventas', {
        vendedor, fechaVenta, local, producto, valorTotal
    });

    // Reactiva el botón independientemente del resultado, para permitir reintentos.
    btn.disabled = false;
    btn.textContent = 'Registrar Venta';

    if (res.ok) {
        // Venta registrada: muestra éxito y, al cerrar el modal, limpia el formulario
        // y restaura la fecha al día de hoy para la siguiente venta.
        Modal.success('¡Venta registrada exitosamente!', () => {
            document.getElementById('ventaForm').reset();
            document.getElementById('fechaVenta').valueAsDate = new Date();
        });
    } else {
        // Error del backend: muestra el mensaje recibido o uno genérico.
        const msg = res.data?.message || 'Error al registrar la venta.';
        Modal.error(msg);
    }
});

// ── Inicialización ────────────────────────────────────────────────────────
// Carga los catálogos al abrir la página. Se llama al final para asegurar
// que todo el código anterior ya está definido antes de ejecutarse.
loadEnums();
