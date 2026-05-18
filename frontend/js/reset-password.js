/*
 * ============================================================
 * reset-password.js — Lógica para establecer una nueva contraseña
 * ============================================================
 * Controla el formulario de reset-password.html, que el usuario
 * abre desde el enlace enviado a su correo. Ese enlace incluye un
 * token único en la URL (ej: ?token=abc123) que identifica y autoriza
 * el cambio de contraseña en el backend. Su flujo es:
 * 1. Extrae el token del parámetro "token" en la URL.
 * 2. Si no hay token, bloquea el flujo con un modal de error.
 * 3. Al enviar el formulario, valida los campos de contraseña.
 * 4. Envía el token y la nueva contraseña al backend.
 * 5. Si es exitoso, redirige al login; si falla, muestra el error.
 *
 * Depende de: api.js (Api), modal.js (Modal)
 * ============================================================
 */

// Extrae el parámetro "token" de la query string de la URL actual.
// URLSearchParams facilita leer parámetros como ?token=xyz sin parsear manualmente.
// Si el enlace no contiene el token, get() devuelve null.
const token = new URLSearchParams(window.location.search).get('token');

// Si no hay token (el usuario llegó a esta página directamente sin el enlace),
// se muestra un error y al cerrar el modal se redirige al login.
// Nota: el código debajo del if seguirá ejecutándose; para detenerlo completamente
// sería necesario un return o un throw, pero el modal ya cubre el caso con su callback.
if (!token) {
    Modal.error(
        'El enlace de recuperación no es válido o ha expirado.',
        () => { window.location.href = 'index.html'; }
    );
}

// Escucha el envío del formulario de nueva contraseña.
document.getElementById('resetForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Lectura de los dos campos de contraseña.
    const newPassword     = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // ── Validaciones del lado del cliente ────────────────────────────────

    // 1. Ningún campo puede estar vacío.
    if (!newPassword || !confirmPassword) {
        Modal.error('Por favor completa todos los campos.');
        return;
    }

    // 2. La contraseña debe cumplir el mínimo de longitud requerido por el backend.
    if (newPassword.length < 6) {
        Modal.error('La contraseña debe tener al menos 6 caracteres.');
        return;
    }

    // 3. Ambos campos deben coincidir para confirmar que no hubo error de tipeo.
    if (newPassword !== confirmPassword) {
        Modal.error('Las contraseñas no coinciden.');
        return;
    }

    // ── Envío al backend ─────────────────────────────────────────────────

    // Bloquea el botón y muestra indicador de carga mientras se procesa.
    const btn = document.getElementById('resetBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>&nbsp;Actualizando...';

    // Envía el token (para que el backend verifique que la solicitud es legítima)
    // junto con la nueva contraseña y su confirmación al endpoint de reset.
    const res = await Api.post('/auth/reset-password', {
        token, newPassword, confirmPassword
    });

    if (res.ok) {
        // Cambio exitoso: informa al usuario y redirige al login cuando cierra el modal.
        Modal.success(
            'Contraseña actualizada exitosamente. Ahora puedes iniciar sesión.',
            () => { window.location.href = 'index.html'; }
        );
    } else {
        // Error del servidor (token expirado, inválido, etc.).
        const msg = res.data?.message || 'Error al actualizar la contraseña.';
        Modal.error(msg);

        // Reactiva el botón para que el usuario pueda intentarlo nuevamente.
        btn.disabled = false;
        btn.textContent = 'Cambiar Contraseña';
    }
});
