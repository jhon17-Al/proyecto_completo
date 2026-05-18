/*
 * ============================================================
 * register.js — Lógica de la página de registro de usuario
 * ============================================================
 * Controla el formulario de creación de cuenta en register.html.
 * Aplica varias capas de validación en el cliente antes de enviar
 * los datos al servidor, para dar retroalimentación inmediata sin
 * necesidad de esperar la respuesta del backend. Su flujo es:
 * 1. Valida que todos los campos estén completos.
 * 2. Valida el formato del correo con una expresión regular.
 * 3. Verifica que la contraseña tenga al menos 6 caracteres.
 * 4. Verifica que las dos contraseñas coincidan.
 * 5. Envía el registro al backend y redirige al login si es exitoso.
 *
 * Depende de: api.js (Api), modal.js (Modal)
 * ============================================================
 */

// Escucha el envío del formulario de registro.
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Lectura de todos los campos. .trim() en texto y email elimina
    // espacios accidentales; en contraseñas no se usa para preservar
    // contraseñas con espacios intencionales.
    const username        = document.getElementById('username').value.trim();
    const email           = document.getElementById('email').value.trim();
    const password        = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // ── Validaciones del lado del cliente ────────────────────────────────

    // 1. Todos los campos deben tener valor.
    if (!username || !email || !password || !confirmPassword) {
        Modal.error('Por favor completa todos los campos.');
        return;
    }

    // 2. El correo debe cumplir el patrón básico: algo@algo.algo
    // La expresión regular verifica que no haya espacios ni arrobas de más.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Modal.error('El correo electrónico no tiene un formato válido.');
        return;
    }

    // 3. La contraseña debe tener al menos 6 caracteres (regla del backend).
    if (password.length < 6) {
        Modal.error('La contraseña debe tener al menos 6 caracteres.');
        return;
    }

    // 4. Ambas contraseñas deben ser idénticas para confirmar que no hubo error de tipeo.
    if (password !== confirmPassword) {
        Modal.error('Las contraseñas no coinciden.');
        return;
    }

    // ── Envío al backend ─────────────────────────────────────────────────

    // Deshabilita el botón y muestra estado de carga mientras se espera respuesta.
    const btn = document.getElementById('registerBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>&nbsp;Creando cuenta...';

    // Envía todos los campos al endpoint de registro.
    // Se incluye confirmPassword porque algunos backends lo validan también.
    const res = await Api.post('/auth/register', {
        username, email, password, confirmPassword
    });

    if (res.ok) {
        // Registro exitoso: muestra confirmación y redirige al login
        // cuando el usuario cierra el modal (callback del segundo argumento).
        Modal.success('¡Cuenta creada exitosamente!', () => {
            window.location.href = 'index.html';
        });
    } else {
        // Error del servidor (usuario ya existe, etc.): muestra el mensaje recibido.
        const msg = res.data?.message || 'Error al crear la cuenta.';
        Modal.error(msg);

        // Reactiva el botón para que el usuario pueda corregir los datos.
        btn.disabled = false;
        btn.textContent = 'Crear Cuenta';
    }
});
