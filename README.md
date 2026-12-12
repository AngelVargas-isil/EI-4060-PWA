# EI — Plataforma de Gestión de Solicitudes Académicas

**Curso:** Programación Web II · **Código:** 30690 · **Institución:** ISIL · **Periodo:** 202620
**Evaluación:** Evaluación Integral (EI) — sesiones 14 y 15

## Integrantes

| Nombre completo | Rol | Participación |
|---|---|---|
| Angel Jesús Vargas Manrique | Despliegue | Actividad 1: despliegue full-stack en Vercel, Render y MongoDB Atlas |
| | Integración | Actividad 2: integración end-to-end y configuración remota |
| | Seguridad | Actividad 3: HTTPS/SSL, XSS, CSRF y Helmet.js |
| | Auditoría | Actividad 4: Lighthouse, pruebas y conclusiones |

## Descripción

Cierre del caso progresivo de la Plataforma de Gestión de Solicitudes Académicas. La solución de la PA4 (backend Node.js/Express con JWT y frontend Next.js con SSR y SSG) se lleva a una arquitectura en la nube: el frontend se publica en Vercel, el backend en Render y los datos se guardan en MongoDB Atlas. Sobre esa arquitectura se demuestra el funcionamiento de extremo a extremo, se aplican controles de seguridad y se audita la aplicación con Lighthouse.

## Objetivo

Desplegar la aplicación full-stack en la nube, integrar frontend, backend y base de datos remota con una configuración de entorno adecuada, aplicar medidas de seguridad (HTTPS/SSL, XSS, CSRF y Helmet.js) y sustentar el estado final de la solución mediante auditoría, pruebas y argumentación técnica, según los contenidos de las sesiones 14 y 15.

## Arquitectura y despliegue

| Componente | Plataforma | URL |
|---|---|---|
| Frontend (Next.js) | Vercel | [https://ei-4060-pwa.vercel.app](https://ei-4060-pwa.vercel.app) |
| Backend (Express) | Render | [https://ei-4060-backend.onrender.com](https://ei-4060-backend.onrender.com) |
| Base de datos | MongoDB Atlas | Cluster `Cluster0`, base `solicitudes_academicas` |

```text
Navegador ──HTTPS──> Next.js (Vercel) ──HTTPS + Bearer JWT──> Express (Render) ──TLS──> MongoDB Atlas
           cookie HttpOnly                 SSR y Route Handlers           Mongoose
```

**Estructura del repositorio**

```text
EI-4060-PWA/
├── backend/            ← Root Directory en Render
│   ├── config/db.js
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── scripts/crearAdmin.js
│   ├── .env.example
│   └── server.js
├── frontend/           ← Root Directory en Vercel
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── .env.example
│   └── next.config.mjs
├── evidencias/
│   ├── actividad1/
│   ├── actividad2/
│   ├── actividad3/
│   └── actividad4/
└── README.md
```

## Desarrollo

### Actividad 1: Despliegue full-stack en la nube

**Responsable:** Angel Vargas

**Cómo lo trabajé**

1. **Partí de la solución de la PA4.** Creé un repositorio nuevo con dos carpetas: `backend/` (la API Express con JWT y roles) y `frontend/` (el proyecto `frontend-next`). No incluí `frontend-react`, porque la EI pide un solo frontend desplegado y tener dos complicaba la configuración.
2. **Configuré MongoDB Atlas.** Creé un cluster gratuito (M0) en AWS São Paulo, revisé el usuario de base de datos con su contraseña y en *Network Access* permití el acceso desde `0.0.0.0/0`. Copié la cadena de conexión desde *Connect → Drivers* y le agregué el nombre de la base, `solicitudes_academicas`.
3. **Probé la conexión desde local.** Puse la cadena en `backend/.env`, ejecuté `npm run crear-admin` para crear el administrador directamente en Atlas y levanté el servidor con `npm run dev` hasta ver `MongoDB conectado correctamente`.
4. **Desplegué el backend en Render.** Creé un *Web Service* conectado al repositorio con Root Directory `backend`, Build Command `npm install` y Start Command `npm start`, en el plan gratuito. Cargué las variables de entorno en el panel de Render y verifiqué que la URL pública respondiera el JSON de estado de la API.
5. **Desplegué el frontend en Vercel.** Importé el repositorio con Root Directory `frontend`, Vercel detectó Next.js y agregué la variable `API_URL` con la URL de Render.
6. **Conecté los componentes.** Actualicé `CORS_ORIGIN` en Render con la URL de Vercel y probé el login con el administrador en la URL pública. El listado `/solicitudes` cargó por SSR desde Render, que a su vez consultó Atlas.

**Variables de entorno** (los valores reales solo están en los paneles de Render y Vercel y en archivos `.env` locales fuera de Git)

| Variable | Dónde | Para qué sirve |
|---|---|---|
| `MONGODB_URI` | Render y `backend/.env` | Cadena de conexión a MongoDB Atlas (`mongodb+srv://...`) |
| `JWT_SECRET` | Render y `backend/.env` | Clave para firmar y verificar los tokens JWT |
| `JWT_EXPIRES_IN` | Render y `backend/.env` | Duración del token (`1h`) |
| `CORS_ORIGIN` | Render y `backend/.env` | Origen permitido: `https://ei-4060-pwa.vercel.app` en Render y `http://localhost:3000` en local |
| `PORT` | Solo `backend/.env` | Puerto local (`3001`); en Render la asigna la plataforma |
| `ADMIN_NOMBRE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Solo `backend/.env` | Datos del administrador que crea `npm run crear-admin` |
| `API_URL` | Vercel y `frontend/.env.local` | URL del backend; la leen solo el servidor de Next y sus Route Handlers |

Las plantillas sin valores están en `backend/.env.example` y `frontend/.env.example`.

**Qué hice y por qué**

- **Una sola base de datos para todo.** El backend local y el de Render usan la misma base `solicitudes_academicas` en Atlas. Así los datos que se crean al probar son los mismos que se ven en producción y no hay que crear usuarios en cada equipo, como pasaba en la PA4 con MongoDB local.
- **Acceso desde `0.0.0.0/0` en Atlas.** El plan gratuito de Render no tiene una IP de salida fija, así que no se puede limitar la lista de IPs. La protección queda en el usuario y la contraseña de la base de datos y en que la conexión viaja cifrada con TLS.
- **El administrador se crea desde local.** `npm run crear-admin` se ejecuta en mi computadora apuntando a Atlas. Como la base es la misma, el administrador queda disponible para el backend de Render sin cargar las variables `ADMIN_*` en producción.
- **`PORT` no se configura en Render.** Render asigna el puerto en la variable `PORT` y `server.js` ya la lee con `process.env.PORT || 3001`.
- **`API_URL` sin el prefijo `NEXT_PUBLIC_`.** Solo la usan el servidor de Next (páginas SSR y el Route Handler del login), así que la URL del backend no aparece en el JavaScript que descarga el navegador. Para cambiar de backend basta con editar la variable en Vercel y volver a desplegar.
- **CORS se mantiene configurado.** En este flujo el navegador no llama a Express directamente, sino el servidor de Next, por lo que CORS no bloquea las peticiones. Aun así dejé `CORS_ORIGIN` con la URL de Vercel para que, si un cliente del navegador consume la API, solo se acepte ese origen.
- **Despliegue automático.** Render y Vercel están conectados a la rama `main`: cada push genera un despliegue nuevo, y Render solo redespliega cuando cambia algo dentro de `backend/`.

**Problemas que encontré y cómo los resolví**

- **`querySrv ECONNREFUSED` al conectar desde local.** La cadena `mongodb+srv://` necesita una consulta DNS de tipo SRV y el DNS de mi red la rechazaba. Lo resolví agregando `require('dns').setServers(['8.8.8.8', '1.1.1.1'])` al inicio de `config/db.js` y de `scripts/crearAdmin.js`, para usar DNS públicos.
- **El primer deploy en Render falló con `status 254`.** Dejé vacío el Root Directory ([06-render-configuracion-inicial.png](evidencias/actividad1/06-render-configuracion-inicial.png)), así que Render ejecutó `npm install` en la raíz del repositorio, donde no hay `package.json`. Lo resolví poniendo `backend` como Root Directory en *Settings* y redesplegando.
- **El backend se llamaba `pa2-solicitudes-academicas`.** El `package.json` venía de la PA2, porque la PA4 reutilizó ese backend. Lo renombré a `ei-solicitudes-academicas-backend`.
- **Primera petición lenta.** La instancia gratuita de Render se apaga tras unos minutos sin uso y tarda alrededor de 50 segundos en responder la primera vez. Antes de revisar la aplicación conviene abrir la URL del backend para despertarlo.

### Actividad 2: Integración funcional y configuración remota

**Responsable:**

### Actividad 3: Seguridad de la aplicación desplegada

**Responsable:**

### Actividad 4: Auditoría con Lighthouse, evidencias y mejora

**Responsable:**

## Solución propuesta

## Cómo ejecutar o revisar

**Versión desplegada:** abrir [https://ei-4060-pwa.vercel.app](https://ei-4060-pwa.vercel.app). Si el backend estuvo inactivo, abrir antes [https://ei-4060-backend.onrender.com](https://ei-4060-backend.onrender.com) y esperar a que responda.

**En local** (requiere Node.js 20.9 o superior; la base de datos es la de Atlas, no hace falta MongoDB local):

**1. Backend.** Crear `backend/.env` a partir de `backend/.env.example` con la cadena de Atlas en `MONGODB_URI`:

```bash
cd backend
npm install
npm run crear-admin             # solo la primera vez; crea el administrador en Atlas
npm run dev                     # http://localhost:3001
```

**2. Frontend.** Crear `frontend/.env.local` con `API_URL=http://localhost:3001`:

```bash
cd frontend
npm install
npm run dev                     # http://localhost:3000
```

## Evidencias

Las capturas de cada actividad están en la carpeta [`evidencias/`](evidencias).

**Actividad 1:**

| Prueba | Resultado esperado | Evidencia |
|---|---|---|
| Creación del cluster en Atlas | Cluster0 desplegado en AWS | [01-atlas-creacion-cluster.png](evidencias/actividad1/01-atlas-creacion-cluster.png) |
| Cluster en Atlas | Cluster0 activo, plan FREE | [02-atlas-cluster-activo.png](evidencias/actividad1/02-atlas-cluster-activo.png) |
| Network Access en Atlas | `0.0.0.0/0` activo | [03-atlas-network-access.png](evidencias/actividad1/03-atlas-network-access.png) |
| Backend local conectado a Atlas | «MongoDB conectado correctamente» | [04-backend-local-conexion-atlas.png](evidencias/actividad1/04-backend-local-conexion-atlas.png) |
| Administrador creado con `npm run crear-admin` | Documento en `usuarios` con rol `admin` y contraseña cifrada con bcrypt | [05-atlas-admin-creado.png](evidencias/actividad1/05-atlas-admin-creado.png) |
| Configuración inicial del Web Service | Root Directory vacío, causa del primer error | [06-render-configuracion-inicial.png](evidencias/actividad1/06-render-configuracion-inicial.png) |
| Variables de entorno en Render | Secretos ocultos | [07-render-variables-entorno.png](evidencias/actividad1/07-render-variables-entorno.png) |
| URL pública de Render | JSON de estado de la API | [08-render-api-funcionando.png](evidencias/actividad1/08-render-api-funcionando.png) |
| `CORS_ORIGIN` actualizado en Render | Origen `https://ei-4060-pwa.vercel.app` | [09-render-cors-actualizado.png](evidencias/actividad1/09-render-cors-actualizado.png) |
| `/solicitudes` en Vercel con sesión iniciada | Listado obtenido por SSR desde Render y Atlas | [10-vercel-solicitudes-ssr.png](evidencias/actividad1/10-vercel-solicitudes-ssr.png) |

## Conclusiones

**Actividad 1:** separar la aplicación en tres servicios en la nube permitió revisar cada componente por su cuenta y comprobar que se comunican solo a través de configuración: la URL de Atlas vive en Render y la URL de Render vive en Vercel, sin cambiar código entre local y producción. Los problemas del despliegue no estuvieron en el código, sino en el entorno (DNS, directorio raíz, puertos y orígenes), lo que muestra por qué las variables de entorno y la documentación de la configuración son parte de la solución.

## Video de exposición

**Video público de YouTube:** [PEGAR AQUÍ EL ENLACE]
