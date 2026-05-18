/*
 * ============================================================
 * forgot-password.js — Lógica de recuperación de contraseña
 * ============================================================
 * Controla el formulario de forgot-password.html. El usuario
 * ingresa su correo y el backend envía un enlace de recuperación
 * a esa dirección. Este archivo solo gestiona la solicitud inicial;
 * el proceso de cambiar la contraseña lo maneja reset-password.js.
 * Su flujo es:
 * 1. Valida que el campo de correo no esté vacío.
 * 2. Valida el formato del correo con expresión regular.
 * 3. Envía el correo al backend y notifica al usuario con un modal.
 *
 * Depende de: api.js (Api), modal.js (Modal)
 * ============================================================
 */

// Escucha el envío del formulario de recuperación.
document.getElementById('forgotForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Lee y normaliza el correo ingresado.
    const email = document.getElementById('email').value.trim();

    // ── Validaciones del lado del cliente ────────────────────────────────

    // 1. El campo no puede estar vacío.
    if (!email) {
        Modal.error('Por favor ingresa tu correo electrónico.');
        return;
    }

    // 2. Verifica el formato básico del correo antes de hacer la petición.
    // Evita enviar correos claramente malformados al servidor.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Modal.error('El correo electrónico no tiene un formato válido.');
        return;
    }

    // ── Envío al backend ─────────────────────────────────────────────────

    // Bloquea el botón y muestra indicador de carga.
    const btn = document.getElementById('forgotBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>&nbsp;Enviando...';

    // Envía el correo al backend para que genere y despache el enlace de recuperación.
    const res = await Api.post('/auth/forgot-password', { email });

    if (res.ok) {
        // Éxito: se le avisa al usuario que revise su bandeja (incluso la carpeta spam).
        // El callback limpia el formulario cuando el usuario cierra el modal.
        Modal.info(
            'Se ha enviado un enlace de recuperación a tu correo. Revisa también tu carpeta de spam.',
            () => { document.getElementById('forgotForm').reset(); }
        );
        // Cambia el texto del botón para indicar que ya fue enviado (sin rehabilitarlo,
        // para evitar múltiples envíos accidentales).
        btn.textContent = 'Enlace enviado';
    } else {
        // Error del servidor (correo no registrado, problema interno, etc.).
        const msg = res.data?.message || 'No se pudo enviar el correo.';
        Modal.error(msg);

        // Reactiva el botón para que el usuario pueda intentarlo de nuevo.
        btn.disabled = false;
        btn.textContent = 'Enviar enlace de recuperación';
    }
});
