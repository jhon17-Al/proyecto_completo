/*
 * ============================================================
 * modal.js — Componente de ventanas emergentes (modales)
 * ============================================================
 * Define el objeto global "Modal", que permite mostrar alertas
 * visuales al usuario de tres tipos: éxito (verde), error (rojo)
 * e información (azul). Los modales se crean dinámicamente en el
 * DOM al llamar a cualquiera de los métodos, y se destruyen al
 * cerrarlos. No depende de ninguna librería externa.
 * ============================================================
 */

const Modal = {

    // Configuración visual de cada tipo de modal:
    // cada tipo define su icono, color de fondo y título mostrado.
    _cfg: {
        success: { icon: '✓', color: '#22c55e', title: 'Éxito' },
        error:   { icon: '✕', color: '#ef4444', title: 'Error' },
        info:    { icon: 'i', color: '#3b82f6', title: 'Información' }
    },

    // Método principal que construye e inyecta el modal en el DOM.
    // - type: 'success' | 'error' | 'info'
    // - message: texto que se muestra al usuario
    // - onClose: función opcional que se ejecuta cuando el usuario cierra el modal
    show(type, message, onClose) {

        // Si ya hay un modal abierto, lo elimina antes de crear el nuevo.
        // Evita que se apilen múltiples modales en pantalla.
        const existing = document.getElementById('modal-overlay');
        if (existing) existing.remove();

        // Obtiene la configuración visual según el tipo recibido.
        const cfg = this._cfg[type];

        // Crea el elemento contenedor (overlay oscuro que cubre toda la pantalla).
        const overlay = document.createElement('div');
        overlay.id = 'modal-overlay';

        // Construye el HTML interno del modal usando template literals.
        // Los estilos de color se aplican en línea para que sean independientes
        // del tipo y no requieran múltiples clases CSS.
        overlay.innerHTML = `
            <div class="modal-box">
                <div class="modal-icon" style="background:${cfg.color}">
                    <span>${cfg.icon}</span>
                </div>
                <h3 class="modal-title">${cfg.title}</h3>
                <p class="modal-message">${message}</p>
                <button class="btn modal-btn" style="background:${cfg.color}">Aceptar</button>
            </div>`;

        // Agrega el modal al final del <body> para que quede sobre todo el contenido.
        document.body.appendChild(overlay);

        // Función de cierre: elimina el overlay del DOM y ejecuta el callback si existe.
        const close = () => {
            overlay.remove();
            if (typeof onClose === 'function') onClose();
        };

        // Cierra el modal al hacer clic en el botón "Aceptar".
        overlay.querySelector('.modal-btn').addEventListener('click', close);

        // Cierra el modal al hacer clic fuera del cuadro (en el fondo oscuro).
        // e.target === overlay verifica que el clic fue en el fondo, no en el cuadro.
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    },

    // Atajos para cada tipo. Permiten escribir Modal.success(...) en lugar
    // de Modal.show('success', ...), haciendo el código más legible.
    success(msg, cb) { this.show('success', msg, cb); },
    error(msg, cb)   { this.show('error',   msg, cb); },
    info(msg, cb)    { this.show('info',     msg, cb); }
};
