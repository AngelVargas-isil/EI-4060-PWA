# EI — Plataforma de Gestión de Solicitudes Académicas

**Curso:** Programación Web II · **Código:** 30690 · **Institución:** ISIL · **Periodo:** 202620 **Evaluación:** Evaluación Integral (EI) — sesiones 14 y 15

## Integrantes

| **Nombre completo**          | **Rol**     | **Participación**                                                    |
| ---------------------------- | ----------- | -------------------------------------------------------------------- |
| Angel Jesús Vargas Manrique  | Despliegue  | Actividad 1: despliegue full-stack en Vercel, Render y MongoDB Atlas |
| Roy Giovanni Quiroz Morales  | Integración | Actividad 2: integración end-to-end y configuración remota           |
| Joseph Mathios Labra Espinal | Seguridad   | Actividad 3: HTTPS/SSL, XSS, CSRF y Helmet.js                        |
| Ayrton Mihail Palomino Loli  | Auditoría   | Actividad 4: Lighthouse, pruebas y conclusiones                      |

## Descripción

Cierre del caso progresivo de la Plataforma de Gestión de Solicitudes Académicas. La solución de la PA4 (backend Node.js/Express con JWT y frontend Next.js con SSR y SSG) se lleva a una arquitectura en la nube: el frontend se publica en Vercel, el backend en Render y los datos se guardan en MongoDB Atlas. Sobre esa arquitectura se demuestra el funcionamiento de extremo a extremo, se aplican controles de seguridad y se audita la aplicación con Lighthouse.

## Objetivo

Desplegar la aplicación full-stack en la nube, integrar frontend, backend y base de datos remota con una configuración de entorno adecuada, aplicar medidas de seguridad (HTTPS/SSL, XSS, CSRF y Helmet.js) y sustentar el estado final de la solución mediante auditoría, pruebas y argumentación técnica, según los contenidos de las sesiones 14 y 15.

## Arquitectura y despliegue

| **Componente**     | **Plataforma** | **URL**                                                                       |
| ------------------ | -------------- | ----------------------------------------------------------------------------- |
| Frontend (Next.js) | Vercel         | [https://ei-4060-pwa.vercel.app](https://ei-4060-pwa.vercel.app/)             |
| Backend (Express)  | Render         | [https://ei-4060-backend.onrender.com](https://ei-4060-backend.onrender.com/) |
| Base de datos      | MongoDB Atlas  | Cluster `Cluster0`, base `solicitudes_academicas`                             |

```
Navegador ──HTTPS──> Next.js (Vercel) ──HTTPS + Bearer JWT──> Express (Render) ──TLS──> MongoDB Atlas
           cookie HttpOnly                 SSR y Route Handlers           Mongoose

```

**Estructura del repositorio**

```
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

| **Variable**                                    | **Dónde**                      | **Para qué sirve**                                                                              |
| ----------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------- |
| `MONGODB_URI`                                   | Render y `backend/.env`        | Cadena de conexión a MongoDB Atlas (`mongodb+srv://...`)                                        |
| `JWT_SECRET`                                    | Render y `backend/.env`        | Clave para firmar y verificar los tokens JWT                                                    |
| `JWT_EXPIRES_IN`                                | Render y `backend/.env`        | Duración del token (`1h`)                                                                       |
| `CORS_ORIGIN`                                   | Render y `backend/.env`        | Origen permitido: `https://ei-4060-pwa.vercel.app` en Render y `http://localhost:3000` en local |
| `PORT`                                          | Solo `backend/.env`            | Puerto local (`3001`); en Render la asigna la plataforma                                        |
| `ADMIN_NOMBRE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Solo `backend/.env`            | Datos del administrador que crea `npm run crear-admin`                                          |
| `API_URL`                                       | Vercel y `frontend/.env.local` | URL del backend; la leen solo el servidor de Next y sus Route Handlers                          |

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
- **El primer deploy en Render falló con `status 254`.** Dejé vacío el Root Directory ([06-render-configuracion-inicial.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/06-render-configuracion-inicial.png)), así que Render ejecutó `npm install` en la raíz del repositorio, donde no hay `package.json`. Lo resolví poniendo `backend` como Root Directory en *Settings* y redesplegando.
- **El backend se llamaba `pa2-solicitudes-academicas`.** El `package.json` venía de la PA2, porque la PA4 reutilizó ese backend. Lo renombré a `ei-solicitudes-academicas-backend`.
- **Primera petición lenta.** La instancia gratuita de Render se apaga tras unos minutos sin uso y tarda alrededor de 50 segundos en responder la primera vez. Antes de revisar la aplicación conviene abrir la URL del backend para despertarlo.

### Actividad 2: Integración end-to-end y configuración remota

**Responsable:** Integración - Roy Quiroz

#### Flujo integrado

1. El usuario se registra desde `/registro`. El frontend llama al Route Handler de Next (`/api/auth/register`), que reenvía los datos a Render (`POST /auth/register`).
2. Express valida los campos, asigna exclusivamente el rol `estudiante`, cifra la contraseña con bcrypt y persiste el usuario en Atlas. Devuelve JWT al Route Handler; Next lo guarda como cookie `HttpOnly`.
3. El login sigue el patrón equivalente por `/api/auth/login`. El JWT no se entrega al JavaScript del navegador.
4. Las páginas protegidas verifican la cookie y consultan `/auth/perfil`. La página `/solicitudes` redirige a `/login` cuando falta una sesión válida.
5. Las operaciones del navegador se envían a Route Handlers same-origin `/api/solicitudes`. Next lee la cookie y reenvía a Render el token mediante `Authorization: Bearer`; Express aplica autenticación y reglas de rol/propiedad.
6. Los datos se guardan en MongoDB Atlas. No se usa una cookie compartida entre Vercel y Render ni CORS con credenciales: el navegador se comunica con el mismo origen Vercel y el servidor Next realiza la llamada remota.

#### Matriz de permisos

| **Operación**            | **Estudiante**            | **Administrador** |
| ------------------------ | ------------------------- | ----------------- |
| Listar solicitudes       | Solo propias              | Todas             |
| Crear solicitud          | Sí, a su nombre           | Sí                |
| Consultar por ID         | Solo propia               | Cualquiera        |
| Editar curso/descripción | Solo propias y Pendientes | Cualquiera        |
| Cambiar estado           | No                        | Sí                |
| Eliminar                 | No                        | Sí                |

#### Variables de entorno

- **Render:** `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`. `PORT` lo asigna Render. Nunca versionar secretos.
- **Vercel:** `API_URL=https://ei-4060-backend.onrender.com` (sin `/` final).
- **Local:** `frontend/.env.local` con `API_URL=http://localhost:3001`; backend con su `.env` basado en `.env.example`.

#### Prueba manual E2E en producción

1. Abrir el backend Render para despertar la instancia gratuita y esperar respuesta JSON.
2. Abrir Vercel → `/registro`; registrar un usuario de prueba.
3. En DevTools → Application/Storage → Cookies, comprobar cookie `token`: `HttpOnly`, `Secure` en producción, `SameSite=Lax`, `Path=/`. No copiar ni publicar su valor.
4. Confirmar redirección a `/solicitudes`; revisar DevTools → Network: `POST /api/auth/register`, `GET /auth/perfil` (servidor Next hacia Render) y `GET /api/solicitudes`. Las llamadas del navegador a endpoints de negocio son same-origin `/api/...`; el salto a Render ocurre server-to-server.
5. Crear solicitud y verificar respuesta `201`; refrescar listado, abrir MongoDB Atlas → Database → Browse Collections → `solicitudes` y confirmar documento y usuario asociado.
6. Editar una solicitud Pendiente; confirmar persistencia en Atlas.
7. Probar con usuario estudiante que PATCH con `estado`, DELETE y acceso a solicitud de otro usuario se rechacen (`403`); comprobar que DELETE administrativo funciona con cuenta admin.
8. Cerrar sesión y abrir `/solicitudes`: debe redirigir al login. Repetir request sin cookie para comprobar `401`.
9. En Network conservar capturas de status, método y URL (ocultar cookies, JWT, contraseñas y datos personales). Grabar la secuencia completa.

**Nota de evidencia:** el repositorio contiene las capturas reales de la Actividad 1. Las capturas y grabaciones de producción para esta actividad deben añadirse después de ejecutar la prueba en las cuentas desplegadas; no se simulan ni se presentan como realizadas.

### Actividad 3: Seguridad de la aplicación desplegada

**Responsable:** Joseph Labra

**Cómo lo trabajé**

1. **Verifiqué la redirección HTTPS.** Realicé pruebas utilizando `curl.exe -I` sobre las direcciones HTTP de Render y Vercel para comprobar que ambas plataformas redirijan automáticamente las conexiones hacia HTTPS. Render respondió con el código `301 Moved Permanently`, mientras que Vercel devolvió `308 Permanent Redirect`.
2. **Comprobé los certificados SSL/TLS.** Revisé los certificados digitales de los dominios publicados en Vercel y Render mediante el visualizador de certificados del navegador. En ambos casos se identificó a Google Trust Services como entidad emisora.
3. **Verifiqué las cabeceras de seguridad con Helmet.js.** Ejecuté solicitudes HTTP desde la terminal utilizando `curl.exe -I`, tanto en el backend local como en el backend desplegado en Render. Comprobé la presencia de cabeceras como `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options` y las políticas de seguridad entre orígenes.
4. **Realicé una prueba de protección CSRF.** Envié una solicitud POST de prueba al endpoint `/api/auth/login` sin incluir el encabezado `Origin`. El servidor rechazó la petición y devolvió el código `403 Forbidden`, acompañado del mensaje `Origen no permitido`.
5. **Realicé pruebas de vulnerabilidad XSS.** Ingresé contenido de prueba con etiquetas HTML y JavaScript en los campos de curso y descripción de una solicitud, utilizando etiquetas como `<img>` y `<script>`. Posteriormente, revisé el listado y el detalle de la solicitud para comprobar que el contenido no se ejecutara como código.
6. **Verifiqué la protección de la cookie de sesión.** Ingresé a las herramientas de desarrollador del navegador, en la sección Application → Cookies, y comprobé que la cookie `token` tuviera habilitado el atributo `HttpOnly` y configurado `SameSite=Lax`. Esta comprobación se realizó en el entorno local.

**Qué hice y por qué**

- **HTTPS/SSL.** Verifiqué que la comunicación con los servicios publicados se realice mediante conexiones cifradas, evitando el uso de HTTP sin protección y comprobando los certificados digitales de los dominios.
- **Helmet.js.** Revisé las cabeceras HTTP de seguridad para reducir riesgos relacionados con la ejecución de contenido no autorizado, la carga de recursos externos y otros ataques habituales en aplicaciones web.
- **Protección CSRF.** Comprobé que las solicitudes sin un origen permitido sean rechazadas por el servidor, evitando aceptar peticiones que no cumplan la validación de origen configurada.
- **Protección XSS.** Evalué el comportamiento de los campos de entrada frente a contenido HTML y JavaScript potencialmente malicioso, verificando que las etiquetas de prueba no se ejecutaran en la interfaz.
- **Cookies HttpOnly.** Comprobé que el token de autenticación se almacene en una cookie que no pueda ser consultada directamente mediante JavaScript del navegador, reduciendo el riesgo de exposición de la sesión ante ataques XSS.

**Resultados obtenidos**

Las pruebas realizadas permitieron comprobar que los servicios publicados redirigen las conexiones HTTP hacia HTTPS y cuentan con certificados digitales emitidos por Google Trust Services. Asimismo, se verificó la presencia de cabeceras de seguridad en el backend local y en Render.

En las pruebas de seguridad, el servidor rechazó una solicitud sin encabezado `Origin` con una respuesta `403 Forbidden`, mientras que las pruebas XSS permitieron comprobar que las etiquetas ingresadas no se ejecutaron en la interfaz. Finalmente, se verificó que la cookie de sesión presenta el atributo `HttpOnly` habilitado y la configuración `SameSite=Lax`.

### Actividad 4: Auditoría con Lighthouse, evidencias y mejora

**Responsable:** Auditoría - Ayrton Palomino

#### Cómo lo trabajé

1. **Auditoría con Lighthouse.** Abrí `https://ei-4060-pwa.vercel.app` en una ventana de incógnito de Chrome, sin extensiones, y ejecuté Lighthouse desde DevTools con las cuatro categorías, una vez en modo **Mobile** y otra en **Desktop**. Se auditó la página pública de inicio, porque `/solicitudes` exige sesión. Guardé los reportes completos en HTML.
2. **Interpretación de resultados.** Revisé las secciones *Opportunities* y *Diagnostics* de cada categoría, además de la consola del navegador, para identificar qué afecta cada puntaje.
3. **Pruebas de la API desplegada.** Ejecuté las pruebas desde la consola del navegador sobre el sitio de Vercel, usando `fetch` hacia las rutas `/api/...`. Así cada prueba recorre el flujo real: Vercel → Route Handler de Next → Render → Atlas. Usé cuentas de prueba con rol estudiante y registré el código de estado y el cuerpo de cada respuesta.
4. **Repetición tras el despliegue de seguridad.** La primera prueba de XSS mostró que el backend desplegado todavía no aplicaba la sanitización de la Actividad 3. Después de actualizarse el servicio, repetí la prueba y conservé las evidencias del antes y después.

#### Resultados de Lighthouse

Reportes completos: [`reporte-mobile.html`](evidencias/lighthouse/reporte-mobile.html) y [`reporte-desktop.html`](evidencias/lighthouse/reporte-desktop.html).

| Categoría | Mobile | Desktop |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 92 | 92 |
| Best Practices | 96 | 96 |
| SEO | 100 | 100 |

#### Hallazgos y plan de mejora (priorizado)

| Prioridad | Hallazgo | Mejora propuesta | Por qué importa | Estado |
|---|---|---|---|---|
| Alta | El backend desplegado guardaba una etiqueta `<script>` en `curso` antes de actualizar la versión con la sanitización de la Actividad 3. | Actualizar el despliegue en Render y repetir la prueba. | El XSS almacenado puede afectar a quienes consulten esa solicitud. | Corregido y verificado; revisar evidencias 10 y 10a. |
| Media | Error 404 en consola: el script de Vercel Web Analytics no carga. Es una causa probable del puntaje 96 en Best Practices. | Activar Web Analytics en Vercel o retirar el componente `<Analytics />` si no se utilizará. | Evita errores en consola y mejora la limpieza del diagnóstico. | Propuesto |
| Media | Contraste insuficiente en los textos del pie de página, detectado en Mobile y Desktop. El texto `#64748b` sobre `#f1f5f9` alcanza 4.34:1 y el texto secundario `#9ca8b7` sobre `#f1f5f9` alcanza 2.2:1; ambos están por debajo del mínimo WCAG AA de 4.5:1 para texto normal. | Oscurecer los colores de ambos textos del footer y volver a ejecutar Lighthouse para comprobar que alcancen al menos 4.5:1. | Mejora la legibilidad para personas con baja visión o dificultades para distinguir colores. | Identificado; corrección propuesta, pendiente de aplicar y verificar |
| Media | La instancia gratuita de Render se suspende por inactividad y la primera petición puede tardar alrededor de 50 segundos. | Mantener la instancia activa con un mecanismo permitido o utilizar un plan sin suspensión. | Reduce la espera que experimenta el usuario al ingresar después de un periodo de inactividad. | Propuesto |
| Baja | El encabezado de la página todavía muestra “PA4 \| Gestión Académica”. | Cambiarlo a “EI \| Gestión Académica”. | Mantiene la coherencia con la evaluación entregada. | Propuesto |
| Baja | No se probó la eliminación con una cuenta administradora. | Crear una cuenta administradora con el procedimiento documentado y repetir la prueba de eliminación. | Completa la comprobación de permisos del rol administrador. | Pendiente |

#### Pruebas de la API desplegada

Las pruebas se ejecutaron sobre `https://ei-4060-pwa.vercel.app` con un usuario de rol estudiante. Las capturas están en [`evidencias/actividad4/pruebas/`](evidencias/actividad4/pruebas/).

| N.° | Prueba | Método y ruta | Esperado | Obtenido | Evidencia |
|---:|---|---|---:|---|---|
| 1 | Registro | POST `/api/auth/register` | 201 | 201 | [01-registro-201.png](evidencias/actividad4/pruebas/01-registro-201.png) |
| 2 | Inicio de sesión | POST `/api/auth/login` | 200 | 200 | [02-login-200.png](evidencias/actividad4/pruebas/02-login-200.png) |
| 3 | Ruta protegida sin sesión | POST `/api/solicitudes` | 401 | 401, “Sesión requerida” | [03-sin-sesion-401.png](evidencias/actividad4/pruebas/03-sin-sesion-401.png) |
| 4 | Crear solicitud | POST `/api/solicitudes` | 201 | 201 | [04-crear-201.png](evidencias/actividad4/pruebas/04-crear-201.png) |
| 5 | Listar solicitudes | GET `/api/solicitudes` | 200 | 200 | [05-listar-200.png](evidencias/actividad4/pruebas/05-listar-200.png) |
| 6 | Actualizar curso y descripción | PUT `/api/solicitudes/:id` | 200 | 200 | [06-actualizar-put-200.png](evidencias/actividad4/pruebas/06-actualizar-put-200.png) |
| 7 | Actualizar parcialmente | PATCH `/api/solicitudes/:id` | 200 | 200 | [07-actualizar-patch-200.png](evidencias/actividad4/pruebas/07-actualizar-patch-200.png) |
| 8 | Estudiante intenta cambiar el estado | PUT con `estado` | 403 | 403, solo un administrador puede cambiar el estado | [08-cambiar-estado-estudiante-403.png](evidencias/actividad4/pruebas/08-cambiar-estado-estudiante-403.png) |
| 9 | Estudiante intenta eliminar | DELETE `/api/solicitudes/:id` | 403 | 403, se requiere rol admin | [09-eliminar-estudiante-403.png](evidencias/actividad4/pruebas/09-eliminar-estudiante-403.png) |
| 10 | Sanitización XSS (`<script>` en `curso`) | POST `/api/solicitudes` | El valor queda sanitizado | Se obtuvo “Redes”; antes de actualizar el despliegue se guardaba la etiqueta | [10-xss-sanitizado-201.png](evidencias/actividad4/pruebas/10-xss-sanitizado-201.png) · [10a-xss-antes-del-redeploy.png](evidencias/actividad4/pruebas/10a-xss-antes-del-redeploy.png) |
| 11 | Validación de contraseña corta | POST `/api/auth/register` | 400 | 400 | [11-validacion-password-400.png](evidencias/actividad4/pruebas/11-validacion-password-400.png) |
| 12 | Validación de correo inválido | POST `/api/auth/register` | 400 | 400, datos inválidos | [12-validacion-email-400.png](evidencias/actividad4/pruebas/12-validacion-email-400.png) |

**Alcance:** no se ejecutó la eliminación con una cuenta administradora porque no se contó con las credenciales para esa prueba. El control por rol quedó verificado con las pruebas 8 y 9: el estudiante no pudo cambiar el estado ni eliminar solicitudes.

#### Problemas encontrados y cómo los resolví

- **Las respuestas de la consola aparecían colapsadas.** Se utilizó una función auxiliar para imprimir el estado HTTP y el JSON completo, ejecutando una prueba a la vez.
- **Primera petición lenta.** La instancia de Render estaba inactiva; esperé a que respondiera antes de continuar con las pruebas.
- **Sanitización todavía no activa en el primer despliegue.** Se actualizó el servicio y se repitió la prueba XSS para comprobar el resultado corregido.

## Solución propuesta

La solución separa la aplicación en tres servicios en la nube. El frontend en Next.js se publica en Vercel; el backend en Express, que utiliza JWT y roles de estudiante/administrador, se publica en Render; y los datos se almacenan en MongoDB Atlas. El navegador se comunica con el origen de Vercel: las rutas `/api/...` de Next.js gestionan la cookie `HttpOnly` y reenvían las peticiones al backend de Render mediante `Authorization: Bearer`. De esta manera, el navegador no necesita compartir una cookie entre dominios ni realizar solicitudes cross-origin con credenciales. La seguridad se complementa con HTTPS/TLS, cabeceras de Helmet.js, validación y sanitización de entradas, verificación del origen frente a solicitudes CSRF y controles de acceso por rol y propiedad. Finalmente, el funcionamiento se revisa mediante pruebas sobre la versión desplegada y auditorías Lighthouse.

## Cómo ejecutar o revisar

**Versión desplegada:** abrir [https://ei-4060-pwa.vercel.app](https://ei-4060-pwa.vercel.app/). Si el backend estuvo inactivo, abrir antes [https://ei-4060-backend.onrender.com](https://ei-4060-backend.onrender.com/) y esperar a que responda.

**En local** (requiere Node.js 20.9 o superior; la base de datos es la de Atlas, no hace falta MongoDB local):

**1. Backend.** Crear `backend/.env` a partir de `backend/.env.example` con la cadena de Atlas en `MONGODB_URI`:

```
cd backend
npm install
npm run crear-admin             # solo la primera vez; crea el administrador en Atlas
npm run dev                     # http://localhost:3001
```

**2. Frontend.** Crear `frontend/.env.local` con `API_URL=http://localhost:3001`:

```
cd frontend
npm install
npm run dev                     # http://localhost:3000
```

## Cómo ejecutar/revisar

### En la nube

- Frontend: [https://ei-4060-pwa.vercel.app](https://ei-4060-pwa.vercel.app/)
- API Render: [https://ei-4060-backend.onrender.com](https://ei-4060-backend.onrender.com/)
- Base: MongoDB Atlas, cluster `Cluster0`, base `solicitudes_academicas`.
- Si Render está dormido, visitar primero la URL de la API y esperar a que responda.
- En Vercel, `API_URL` debe apuntar al backend público de Render. En Render, `CORS_ORIGIN` debe tener el origen Vercel (sin slash final).

### En local

Backend (Node.js 20.9+):

```
cd backend
cp .env.example .env
# Completar MONGODB_URI, JWT_SECRET y ADMIN_PASSWORD en .env
npm install
npm run crear-admin # solo una vez, si aún no existe el administrador
npm run dev         # http://localhost:3001
```

Frontend, en otra terminal:

```
cd frontend
cp .env.example .env.local
# En .env.local establecer API_URL=http://localhost:3001
npm install
npm run dev         # http://localhost:3000
```

No subir `.env`, `.env.local`, tokens, cookies, contraseñas ni capturas con secretos al repositorio.

## Evidencias de funcionamiento

Las capturas de cada actividad están en [`evidencias/`](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias). Actividad 1 contiene evidencia desplegada; para Actividad 2 agrega capturas/clip obtenidos durante el recorrido E2E descrito arriba. Se recomienda nombrarlas:

- `evidencias/actividad2/01-registro-vercel.png`
- `evidencias/actividad2/02-cookie-httpOnly.png` (sin mostrar el valor)
- `evidencias/actividad2/03-network-login-render.png`
- `evidencias/actividad2/04-post-solicitud.png`
- `evidencias/actividad2/05-atlas-documento.png`
- `evidencias/actividad2/06-edicion-persistida.png`
- `evidencias/actividad2/07-denegacion-permisos.png`
- `evidencias/actividad2/08-cierre-sesion-ruta-protegida.png`
- `evidencias/actividad2/e2e-produccion.mp4` (opcional; nunca incluir credenciales o JWT)

**Actividad 4:**

| **Prueba** | **Resultado esperado** | **Evidencia** |
|---|---|---|
| Lighthouse en modo Mobile | Reporte de las cuatro categorías | [reporte-mobile.html](evidencias/lighthouse/reporte-mobile.html) |
| Lighthouse en modo Desktop | Reporte de las cuatro categorías | [reporte-desktop.html](evidencias/lighthouse/reporte-desktop.html) |
| Pruebas de API desplegada (1 al 12) | Códigos HTTP y mensajes esperados | [Carpeta de capturas](evidencias/actividad4/pruebas/) |

**Actividad 1:**

| **Prueba**                                     | **Resultado esperado**                                                  | **Evidencia**                                                                                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creación del cluster en Atlas                  | Cluster0 desplegado en AWS                                              | [01-atlas-creacion-cluster.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/01-atlas-creacion-cluster.png)             |
| Cluster en Atlas                               | Cluster0 activo, plan FREE                                              | [02-atlas-cluster-activo.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/02-atlas-cluster-activo.png)                 |
| Network Access en Atlas                        | `0.0.0.0/0` activo                                                      | [03-atlas-network-access.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/03-atlas-network-access.png)                 |
| Backend local conectado a Atlas                | «MongoDB conectado correctamente»                                       | [04-backend-local-conexion-atlas.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/04-backend-local-conexion-atlas.png) |
| Administrador creado con `npm run crear-admin` | Documento en `usuarios` con rol `admin` y contraseña cifrada con bcrypt | [05-atlas-admin-creado.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/05-atlas-admin-creado.png)                     |
| Configuración inicial del Web Service          | Root Directory vacío, causa del primer error                            | [06-render-configuracion-inicial.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/06-render-configuracion-inicial.png) |
| Variables de entorno en Render                 | Secretos ocultos                                                        | [07-render-variables-entorno.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/07-render-variables-entorno.png)         |
| URL pública de Render                          | JSON de estado de la API                                                | [08-render-api-funcionando.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/08-render-api-funcionando.png)             |
| `CORS_ORIGIN` actualizado en Render            | Origen `https://ei-4060-pwa.vercel.app`                                 | [09-render-cors-actualizado.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/09-render-cors-actualizado.png)           |
| `/solicitudes` en Vercel con sesión iniciada   | Listado obtenido por SSR desde Render y Atlas                           | [10-vercel-solicitudes-ssr.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad1/10-vercel-solicitudes-ssr.png)             |

**Actividad 2 — Integración E2E:**

| **Prueba/evidencia** | **Captura** |
|---|---|
| Registro en Vercel | [01-registro](evidencias/actividad2/01-vercel-registro.png) |
| Network del registro | [02-network-register](evidencias/actividad2/02-network-register.png) |
| Vista de solicitudes | [03-vercel-solicitudes](evidencias/actividad2/03-vercel-solicitudes.png) |
| Crear solicitud | [04-crear-solicitudes](evidencias/actividad2/04-crear-solicitudes.png) |
| Network de creación | [05-network-create](evidencias/actividad2/05-network-create.png) |
| Persistencia de usuario en Atlas | [06-atlas-usuario](evidencias/actividad2/06-atlas-usuario.png) |
| Persistencia de solicitud en Atlas | [07-atlas-solicitudes](evidencias/actividad2/07-atlas-solicitudes.png) |
| Edición de solicitud | [08-editar-solicitud](evidencias/actividad2/08-editar-solicitud.png) |
| Network de actualización | [09-network-update](evidencias/actividad2/09-network-update.png) |

**Actividad 3:**

| **Prueba**                                   | **Resultado esperado**                                                          | **Evidencia**                                                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cabeceras de seguridad en backend local      | Verificación de cabeceras HTTP mediante Helmet.js.                              | [01-helmet-cabeceras-backend.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/01-helmet-cabeceras-backend.png)       |
| Redirección HTTPS en Render                  | Respuesta HTTP 301 con redirección hacia HTTPS.                                 | [02-redireccion-https-render.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/02-redireccion-https-render.png)       |
| Redirección HTTPS en Vercel                  | Respuesta HTTP 308 con redirección hacia HTTPS.                                 | [03-redireccion-https-vercel.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/03-redireccion-https-vercel.png)       |
| Cabeceras de seguridad en Render             | Verificación de cabeceras HTTP de seguridad en el backend desplegado.           | [04-helmet-cabeceras-render.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/04-helmet-cabeceras-render.png)         |
| Certificado SSL/TLS de Vercel                | Certificado digital del dominio Vercel emitido por Google Trust Services.       | [05.1-certificado-ssl-vercel.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/05.1-certificado-ssl-vercel.png)     |
| Certificado SSL/TLS de Render                | Certificado digital del dominio Render emitido por Google Trust Services.       | [05.2-certificado-ssl-render.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/05.2-certificado-ssl-render.png)     |
| Respuesta de inicio de sesión                | Respuesta JSON con confirmación de inicio de sesión exitoso.                    | [06-login-respuesta-exitosa.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/06-login-respuesta-exitosa.png)       |
| Cookie de sesión HttpOnly                    | Verificación del atributo HttpOnly y SameSite=Lax en la cookie de sesión local. | [07-cookie-sesion-httponly-localhost.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/07-cookie-sesion-httponly-localhost.png)                                                       |
| Prueba de protección CSRF                    | Solicitud POST sin encabezado Origin rechazada con HTTP 403.                    | [08-csrf-origen-no-permitido.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/08-csrf-origen-no-permitido.png)       |
| Prueba de entrada XSS                        | Ingreso de contenido de prueba con etiquetas HTML y JavaScript.                 | [09-xss-prueba-entrada.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/09-xss-prueba-entrada.png)                 |
| Resultado de prueba XSS                      | Visualización del contenido sin ejecutar las etiquetas ingresadas.              | [10-xss-resultado-sanitizado.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/10-xss-resultado-sanitizado.png)     |
| Listado de solicitudes posterior a la prueba | Visualización de las solicitudes mediante Server-Side Rendering (SSR).          | [11-vercel-listado-solicitudes.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/11-vercel-listado-solicitudes.png) |
| Detalle de solicitud                         | Visualización de los datos de una solicitud mediante una ruta dinámica.         | [12-vercel-detalle-solicitud.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/12-vercel-detalle-solicitud.png)     |
| Verificación de inicio de sesión en Network  | Solicitud POST a `/api/auth/login` con respuesta HTTP 200 OK.                   | [13-network-login-200.png](https://github.com/AngelVargas-isil/EI-4060-PWA/blob/main/evidencias/actividad3/13-network-login-200.png)                   |

## Conclusiones

**Actividad 1:** separar la aplicación en tres servicios en la nube permitió revisar cada componente por su cuenta y comprobar que se comunican solo a través de configuración: la URL de Atlas vive en Render y la URL de Render vive en Vercel, sin cambiar código entre local y producción. Los problemas del despliegue no estuvieron en el código, sino en el entorno (DNS, directorio raíz, puertos y orígenes), lo que muestra por qué las variables de entorno y la documentación de la configuración son parte de la solución.

**Actividad 2:** La integración de Next.js en Vercel, la API Express en Render y MongoDB Atlas permitió validar el recorrido de datos de extremo a extremo: las operaciones iniciadas desde la interfaz se procesan a través de los Route Handlers, llegan al backend y quedan persistidas en la base remota. Las capturas de Network y de Atlas complementan la evidencia visual de registro, creación y actualización, mostrando tanto la interacción con los servicios como el resultado almacenado. Esta actividad también permitió distinguir las solicitudes visibles en el navegador (`/api/...`, same-origin) de las llamadas servidor-a-servidor que Next realiza hacia Render. Para cerrar la validación integral, quedan como comprobaciones separadas documentar login, atributos de cookie en producción, logout y pruebas negativas de autorización/rutas protegidas, sin exponer tokens ni datos sensibles.

**Actividad 3:** La implementación y verificación de las medidas de seguridad permitió fortalecer la protección de la Plataforma de Gestión de Solicitudes Académicas. Mediante las pruebas realizadas se comprobó el funcionamiento de HTTPS/SSL, las cabeceras de seguridad de Helmet.js y los controles frente a solicitudes no autorizadas y ataques XSS. Asimismo, la configuración de cookies HttpOnly contribuyó a proteger las sesiones de usuario. Estas verificaciones permitieron identificar la importancia de aplicar controles de seguridad durante el desarrollo y despliegue de aplicaciones web.

## Video de exposición

**Video público de YouTube:** https://youtu.be/eUg8tqp35Ec?si=7SIThm8mGkqibbir
