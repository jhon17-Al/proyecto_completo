# Integrado 2 — Backend API de Ventas

Backend REST construido con **Spring Boot 3.2 + Java 17**. Gestiona autenticación de usuarios, registro de ventas y estadísticas. Usa base de datos H2 en memoria y JWT para seguridad.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Framework | Spring Boot 3.2.5 |
| Seguridad | Spring Security + JWT (jjwt 0.11.5) |
| Persistencia | Spring Data JPA + H2 (en memoria) |
| Email | Spring Mail (Gmail SMTP) |
| Documentación | SpringDoc OpenAPI (Swagger UI) |
| Build | Maven |

---

## Requisitos previos

- Java 17+
- Maven 3.8+

---

## Levantar el proyecto

```bash
./mvnw spring-boot:run
```

El servidor arranca en `http://localhost:8080`.

---

## Swagger UI (pruebas interactivas)

Una vez levantado el servidor, abre en el navegador:

```
http://localhost:8080/swagger-ui/index.html
```

### Cómo probar endpoints protegidos en Swagger

1. Llama a `POST /api/auth/register` para crear un usuario.
2. Llama a `POST /api/auth/login` con las credenciales.
3. Copia el `token` de la respuesta.
4. Haz clic en el botón **Authorize** (candado) arriba a la derecha.
5. Pega el token en el campo `Value` con el prefijo `Bearer `:
   ```
   Bearer eyJhbGciOiJIUzI1NiJ9...
   ```
6. Confirma con **Authorize**. Todos los endpoints protegidos ya funcionarán.

---

## Consola H2 (base de datos)

```
http://localhost:8080/h2-console
```

| Campo | Valor |
|---|---|
| JDBC URL | `jdbc:h2:mem:integradodb` |
| User | `sa` |
| Password | *(vacío)* |

> La base de datos es **en memoria**: se reinicia cada vez que el servidor se apaga.

---

## Endpoints

### Auth — `/api/auth` (público)

| Método | Ruta | Descripción | Body requerido |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar nuevo usuario | `RegisterRequest` |
| POST | `/api/auth/login` | Iniciar sesión, devuelve JWT | `LoginRequest` |
| POST | `/api/auth/forgot-password` | Enviar email de recuperación | `ForgotPasswordRequest` |
| POST | `/api/auth/reset-password` | Cambiar contraseña con token | `ResetPasswordRequest` |

#### RegisterRequest
```json
{
  "username": "juanito",
  "email": "juan@example.com",
  "password": "123456",
  "confirmPassword": "123456"
}
```

#### LoginRequest
```json
{
  "usernameOrEmail": "juanito",
  "password": "123456"
}
```

---

### Ventas — `/api/ventas` (requiere JWT)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/ventas` | Registrar una venta |
| GET | `/api/ventas` | Listar todas las ventas |

#### VentaRequest
```json
{
  "vendedor": "CARLOS_GARCIA",
  "fechaVenta": "2026-05-11",
  "local": "LOCAL_NORTE",
  "producto": "PRODUCTO_A",
  "valorTotal": 150000
}
```

---

### Estadísticas — `/api/estadisticas` (requiere JWT)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/estadisticas/producto` | Ventas agrupadas por producto |
| GET | `/api/estadisticas/vendedor` | Ventas agrupadas por vendedor |
| POST | `/api/estadisticas/imagen` | Subir imagen asociada a estadística |

#### POST `/api/estadisticas/imagen` — parámetros form-data

| Param | Tipo | Ejemplo |
|---|---|---|
| `tipo` | String | `PRODUCTO` o `VENDEDOR` |
| `referencia` | String | `PRODUCTO_A` |
| `file` | MultipartFile | imagen .jpg/.png (máx 5MB) |

---

### Enums — `/api/enums` (público)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/enums` | Devuelve todos los valores posibles de vendedor, local y producto |

---

## Valores de Enums

**Vendedores:** `CARLOS_GARCIA`, `MARIA_LOPEZ`, `PEDRO_MARTINEZ`, `ANA_RODRIGUEZ`, `LUIS_HERNANDEZ`, `SOFIA_TORRES`, `JUAN_RAMIREZ`

**Locales:** `LOCAL_NORTE`, `LOCAL_SUR`, `LOCAL_ESTE`, `LOCAL_OESTE`, `LOCAL_CENTRO`, `LOCAL_PLAZA`, `LOCAL_MERCADO`

**Productos:** `PRODUCTO_A`, `PRODUCTO_B`, `PRODUCTO_C`, `PRODUCTO_D`, `PRODUCTO_E`, `PRODUCTO_F`, `PRODUCTO_G`

---

## Estructura del proyecto

```
src/main/java/com/integrado2/
├── config/
│   ├── CorsConfig.java          # CORS para todos los orígenes
│   ├── SecurityConfig.java      # Spring Security + JWT filter
│   └── SwaggerConfig.java       # OpenAPI / Swagger UI
├── controller/
│   ├── AuthController.java      # /api/auth/**
│   ├── VentaController.java     # /api/ventas
│   ├── EstadisticaController.java # /api/estadisticas
│   └── EnumsController.java     # /api/enums
├── dto/                         # Objetos de entrada/salida
├── entity/                      # Entidades JPA (User, Venta, EstadisticaImagen)
├── enums/                       # Vendedor, Local, Producto
├── exception/                   # Manejo global de errores
├── repository/                  # Interfaces JPA
├── security/                    # JwtUtil + JwtAuthenticationFilter
└── service/                     # Lógica de negocio
```

---

## Seguridad

- **Rutas públicas:** `/api/auth/**`, `/api/enums/**`, `/h2-console/**`, `/swagger-ui/**`, `/v3/api-docs/**`
- **Rutas protegidas:** todo lo demás requiere el header `Authorization: Bearer <token>`
- El token JWT expira en **24 horas** (`jwt.expiration=86400000` ms)

---

## Conexión con el Frontend

El frontend debe apuntar a `http://localhost:8080`. Ver la sección **Conexión Back-Front** en la documentación del proyecto para el flujo completo de autenticación y consumo de la API.
