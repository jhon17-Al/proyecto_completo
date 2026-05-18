/*
 * ============================================================
 * login.js — Lógica de la página de inicio de sesión
 * ============================================================
 * Controla el formulario de login en index.html. Su flujo es:
 * 1. Si el usuario ya tiene sesión activa, lo redirige al dashboard.
 * 2. Al enviar el formulario, valida que los campos no estén vacíos.
 * 3. Envía las credenciales al backend via Api.post().
 * 4. Si la respuesta es exitosa, guarda la sesión y redirige.
 * 5. Si falla, muestra el mensaje de error con Modal.error().
 *
 * Depende de: api.js (Api), modal.js (Modal)
 * ============================================================
 */

// Verificación anticipada: si ya existe un token válido en localStorage,
// no tiene sentido mostrar el login; se redirige directo al dashboard.
if (Api.getToken()) window.location.href = 'dashboard.html';

// Escucha el evento "submit" del formulario de login.
// "async" permite usar await dentro del manejador.
document.getElementById('loginForm').addEventListener('submit', async (e) => {

    // Cancela el comportamiento predeterminado del formulario (recargar la página).
    e.preventDefault();

    // Lectura de valores desde los inputs. .trim() elimina espacios en blanco
    // al inicio y al final del campo de usuario/correo.
    const usernameOrEmail = document.getElementById('usernameOrEmail').value.trim();
    const password = document.getElementById('password').value;

    // Validación básica en el cliente: evita enviar una petición vacía al servidor.
    if (!usernameOrEmail || !password) {
        Modal.error('Por favor completa todos los campos.');
        return;
    }

    // Deshabilita el botón y muestra un spinner para indicar que se está procesando.
    // Evita que el usuario haga clic varias veces mientras espera la respuesta.
    const btn = document.getElementById('loginBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>&nbsp;Ingresando...';

    // Petición POST al endpoint de login con las credenciales ingresadas.
    // La función es async, por lo que la ejecución se pausa aquí hasta recibir respuesta.
    const res = await Api.post('/auth/login', { usernameOrEmail, password });

    if (res.ok && res.data?.data) {
        // Login exitoso: extrae el token y los datos del usuario de la respuesta.
        // El operador ?. (optional chaining) evita errores si data es null.
        const { token, username, email } = res.data.data;

        // Persiste la sesión en localStorage para que otras páginas puedan acceder.
        Api.setSession(token, { username, email });

        // Redirige al dashboard ahora que la sesión está establecida.
        window.location.href = 'dashboard.html';
    } else {
        // Login fallido: muestra el mensaje de error del servidor o uno genérico.
        const msg = res.data?.message || 'Credenciales inválidas. Intenta de nuevo.';
        Modal.error(msg);

        // Reactiva el botón para que el usuario pueda intentarlo nuevamente.
        btn.disabled = false;
        btn.textContent = 'Iniciar Sesión';
    }
});
