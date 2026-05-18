# Integrado2 — Sistema de Gestión de Ventas (Frontend)

Interfaz web para el registro de ventas y visualización de estadísticas comerciales de **GCO**. Construida en HTML, CSS y JavaScript puro (sin frameworks), se comunica con una API REST de Spring Boot mediante autenticación JWT.

---

## Tabla de contenidos

- [Características](#características)
- [Requisitos previos](#requisitos-previos)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Flujo de la aplicación](#flujo-de-la-aplicación)
- [Configuración](#configuración)
- [Levantar el entorno de desarrollo](#levantar-el-entorno-de-desarrollo)
- [API consumida](#api-consumida)
- [Seguridad](#seguridad)
- [Despliegue en producción](#despliegue-en-producción)

---

## Características

| Módulo | Descripción |
|---|---|
| Autenticación | Login con usuario o correo electrónico |
| Registro | Creación de cuenta con validación de contraseñas |
| Recuperación de contraseña | Envío de enlace por correo (flujo forgot / reset) |
| Registro de ventas | Formulario con catálogos dinámicos (vendedor, local, producto) |
| Estadísticas | Visualización de gráficas comerciales estáticas |
| Sesión | Persistencia mediante JWT en `localStorage`, cierre de sesión seguro |

---

## Requisitos previos

- **Backend** (Spring Boot) en ejecución en `http://localhost:8080`
- Navegador moderno (Chrome 90+, Firefox 88+, Edge 90+)
- Servidor de archivos estáticos local (p. ej. VS Code **Live Server**, extensión para IntelliJ, o cualquier servidor HTTP)

> No se requiere Node.js, npm ni ningún proceso de build. El frontend es HTML/CSS/JS puro.

---

## Estructura del proyecto

```
frontend/
│
├── index.html                  # Pantalla de inicio de sesión
├── register.html               # Pantalla de registro de cuenta
├── forgot-password.html        # Solicitud de recuperación de contraseña
├── reset-password.html         # Formulario de nueva contraseña (vía token)
├── dashboard.html              # Panel principal (ventas + estadísticas)
│
├── css/
│   └── styles.css              # Hoja de estilos global (variables, componentes, responsive)
│
├── js/
│   ├── api.js                  # Módulo central HTTP: peticiones, sesión JWT, redirecciones
│   ├── modal.js                # Componente de diálogos (éxito / error)
│   ├── login.js                # Lógica del formulario de inicio de sesión
│   ├── register.js             # Lógica del formulario de registro
│   ├── forgot-password.js      # Lógica de solicitud de recuperación
│   ├── reset-password.js       # Lógica del formulario de nueva contraseña
│   └── dashboard.js            # Lógica del panel: toggle de secciones, formulario de venta
│
└── assets/
    ├── img/
    │   ├── logo-gco.png        # Logo de la marca (favicon y header)
    │   ├── fondo.jpeg          # Imagen de fondo de pantallas de autenticación
    │   ├── fondo2.png          # Imagen de fondo alternativa
    │   ├── marcas.jpeg         # Banner de marcas en el dashboard
    │   └── svg.png             # Ícono auxiliar
    ├── graficas/
    │   ├── tortas_vendedores.png       # Gráfica circular — distribución por vendedor
    │   ├── ventas_por_vendedores.png   # Gráfica de barras — ventas por vendedor
    │   ├── ventas_febrero.png          # Gráfica de línea — ventas por mes
    │   └── ventas_por_talla.png        # Gráfica de barras — ventas por talla/producto
    └── stat1.svg … stat4.svg   # Íconos auxiliares de estadísticas
```

---

## Flujo de la aplicación

```
index.html (Login)
    │
    ├─── ¿No tienes cuenta? ──► register.html
    │
    ├─── ¿Olvidaste tu contraseña? ──► forgot-password.html ──► reset-password.html
    │
    └─── Login exitoso ──► dashboard.html
                               │
                               ├── Tab "Registro de Ventas"
                               │       └── Formulario → POST /api/ventas
                               │
                               └── Tab "Estadísticas"
                                       └── Imágenes estáticas (assets/graficas/)
```

**Guard de autenticación:** `dashboard.html` verifica al cargar que exista un token JWT válido en `localStorage`. Si no hay token, redirige automáticamente a `index.html`. Cualquier respuesta `401` del backend también cierra la sesión y redirige al login.

---

## Configuración

La única variable de configuración del frontend es la URL base del backend, definida en `js/api.js`:

```js
// js/api.js — línea 15
const API_BASE = 'http://localhost:8080/api';
```

Para apuntar a otro entorno (staging, producción), reemplaza este valor con la URL correspondiente antes de desplegar.

---

## Levantar el entorno de desarrollo

### 1. Iniciar el backend

```bash
cd backend
./mvnw spring-boot:run
```

El backend queda disponible en `http://localhost:8080`.

### 2. Servir el frontend

**Opción A — VS Code Live Server**
1. Abre la carpeta `frontend/` en VS Code.
2. Clic derecho sobre `index.html` → **Open with Live Server**.
3. El navegador abre automáticamente en `http://127.0.0.1:5500`.

**Opción B — Python (sin dependencias)**
```bash
cd frontend
python -m http.server 5500
# Abre http://localhost:5500 en el navegador
```

**Opción C — Node.js `serve`**
```bash
cd frontend
npx serve -l 5500
```

> El backend debe tener configurado CORS para aceptar el origen del servidor de archivos (por defecto `http://localhost:5500`). Esto ya está configurado en `CorsConfig.java`.

---

## API consumida

Todos los endpoints son relativos a `http://localhost:8080/api`. Los endpoints protegidos requieren el header `Authorization: Bearer <token>`.

### Autenticación

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/auth/register` | Público | Crea una nueva cuenta |
| `POST` | `/auth/login` | Público | Inicia sesión, devuelve JWT |
| `POST` | `/auth/forgot-password` | Público | Envía email de recuperación |
| `POST` | `/auth/reset-password` | Público | Establece nueva contraseña con token |

### Catálogos

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/enums` | Protegido | Devuelve listas de vendedores, locales y productos |

### Ventas

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/ventas` | Protegido | Registra una nueva venta |
| `GET` | `/ventas` | Protegido | Lista todas las ventas registradas |

### Formato de respuesta

Todos los endpoints devuelven el mismo envoltorio:

```json
{
  "success": true,
  "message": "Descripción del resultado",
  "data": { ... }
}
```

---

## Seguridad

- **JWT** almacenado en `localStorage`. El token expira en 24 horas (configurable en el backend).
- **Guard de ruta:** `Api.requireAuth()` protege `dashboard.html` del acceso sin autenticación.
- **Expiración automática:** cualquier respuesta `401` del servidor cierra la sesión y redirige al login.
- **Sin secretos en frontend:** no se almacena ningún dato sensible más allá del token JWT y el perfil básico del usuario (username, email).

---

## Despliegue en producción

1. **Actualizar `API_BASE`** en `js/api.js` con la URL del backend en producción.
2. Copiar la carpeta `frontend/` completa al servidor de archivos estáticos (Nginx, Apache, S3 + CloudFront, etc.).
3. Configurar el servidor para servir `index.html` como documento raíz.
4. Asegurarse de que el backend tenga CORS habilitado para el dominio de producción.

**Ejemplo de configuración Nginx:**

```nginx
server {
    listen 80;
    server_name tudominio.com;
    root /var/www/integrado2/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

> Desarrollado por **Jhon Alexander David Hernandez** — Proyecto Integrado 2.
