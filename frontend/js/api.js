/*
 * ============================================================
 * api.js — Módulo central de comunicación con el backend
 * ============================================================
 * Este archivo define el objeto global "Api", que centraliza
 * toda la comunicación HTTP con el servidor (peticiones GET y POST),
 * el manejo de la sesión del usuario mediante localStorage, y las
 * redirecciones de autenticación. Todos los demás archivos JS
 * dependen de este módulo para hablar con el backend.
 * ============================================================
 */

// URL base del servidor backend. Todas las peticiones se construyen
// concatenando esta base con el endpoint específico (ej: "/auth/login").
const API_BASE = 'http://localhost:8080/api';

// Objeto principal que agrupa todas las funciones relacionadas con la API
// y la sesión. Al ser una constante global, cualquier otro script cargado
// después de este archivo puede usar "Api.método()".
const Api = {

    // ── Sesión / localStorage ─────────────────────────────────────────────

    // Devuelve el token JWT guardado en localStorage, o null si no existe.
    // Se usa para saber si el usuario está autenticado.
    getToken() {
        return localStorage.getItem('jwt_token');
    },

    // Guarda el token JWT y los datos básicos del usuario (username, email)
    // en localStorage. Se llama justo después de un login exitoso.
    setSession(token, user) {
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('user', JSON.stringify(user));
    },

    // Recupera y parsea el objeto de usuario almacenado en localStorage.
    // Devuelve null si no hay usuario o si el JSON está corrupto.
    getUser() {
        try { return JSON.parse(localStorage.getItem('user')); }
        catch { return null; }
    },

    // Elimina el token y los datos del usuario de localStorage.
    // Equivale a "cerrar sesión" a nivel de almacenamiento local.
    clearSession() {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user');
    },

    // Cierra la sesión limpiando el localStorage y redirige al login.
    // Es llamado desde el botón "Cerrar sesión" del dashboard.
    logout() {
        this.clearSession();
        window.location.href = 'index.html';
    },

    // Verifica que el usuario esté autenticado. Si no hay token,
    // redirige al login y devuelve false. Si hay token, devuelve true.
    // Se usa al inicio del dashboard para proteger la página.
    requireAuth() {
        if (!this.getToken()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    },

    // ── HTTP ──────────────────────────────────────────────────────────────

    // Función genérica que ejecuta cualquier petición HTTP al backend.
    // - endpoint: ruta relativa, ej. "/auth/login"
    // - options: opciones de fetch (method, body, etc.)
    // Agrega automáticamente el header Content-Type y el token JWT si existe.
    // Devuelve siempre un objeto { ok, status, data } para manejo uniforme.
    async request(endpoint, options = {}) {
        const token = this.getToken();

        // Cabeceras base; se agrega Authorization si hay token activo
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (options.headers) Object.assign(headers, options.headers);

        try {
            const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

            // Si el servidor responde 401 (no autorizado), la sesión expiró:
            // se cierra la sesión y se corta la ejecución devolviendo un error.
            if (res.status === 401) {
                this.logout();
                return { ok: false, status: 401, data: null };
            }

            // Intenta parsear el cuerpo como JSON; si no tiene cuerpo, data queda null.
            let data = null;
            try { data = await res.json(); } catch { /* sin cuerpo */ }

            // res.ok es true cuando el código HTTP está entre 200 y 299.
            return { ok: res.ok, status: res.status, data };

        } catch (err) {
            // Captura errores de red (sin conexión, servidor caído, etc.)
            return { ok: false, status: 0, data: { message: 'Sin conexión con el servidor' } };
        }
    },

    // Método POST: serializa el cuerpo como JSON y delega en request().
    // Usado para login, registro, registrar venta, etc.
    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) });
    },

    // Método GET: petición sin cuerpo. Usado para cargar catálogos (enums).
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }
};
