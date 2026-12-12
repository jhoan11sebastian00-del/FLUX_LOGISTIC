# Construccion tecnica y arquitectura de FLUX Logistic

## 1. Presentacion del proyecto

FLUX Logistic es una aplicacion web full stack orientada a la optimizacion
logistica de ultima milla para pequenas y medianas empresas de Colombia. Fue
desarrollada como proyecto formativo del programa Analisis y Desarrollo de
Software del SENA.

La plataforma permite gestionar usuarios, roles, rutas, vehiculos, envios,
paquetes y eventos de seguimiento. Actualmente usa una interfaz web responsive
y una base de datos MySQL.

## 2. Como se construyo el software

### 2.1. Diseno de la interfaz

El frontend fue construido con React y Vite.

- React permite crear componentes reutilizables.
- React Router controla las rutas publicas y el panel privado.
- Vite proporciona el servidor de desarrollo y genera el build de produccion.
- CSS Grid, Flexbox y variables CSS permiten adaptar la interfaz a diferentes
  dispositivos.
- Las paginas se cargan de forma diferida mediante `lazy` y `Suspense`, lo que
  reduce el contenido JavaScript necesario al cargar la aplicacion.

Las rutas principales son `/`, `/nosotros`, `/contacto`, `/login`, `/registro`
y `/panel`.

### 2.2. Desarrollo del servidor

El backend fue construido con Node.js y Express.

El servidor realiza las siguientes funciones:

- Procesa solicitudes HTTP y JSON.
- Expone una API REST bajo `/api`.
- Valida datos enviados por los formularios.
- Administra la autenticacion y los permisos por rol.
- Lee y modifica registros de MySQL.
- Sirve el frontend compilado en produccion.
- Devuelve respuestas y errores en formato JSON.
- Detiene el arranque si la base de datos o su configuracion no son validas.

### 2.3. Diseno de la base de datos

Se utilizo MySQL como sistema gestor de base de datos. La base principal se
denomina `flux_logistic`.

Las entidades principales son:

- `usuario`
- `rol`
- `ciudad`
- `ruta`
- `vehiculo`
- `sensor`
- `envio`
- `paquete`
- `categoria`
- `seguimiento`
- `contacto`

Las relaciones permiten asociar usuarios con roles, envios con rutas,
vehiculos, clientes y coordinadores, paquetes con envios y categorias, y eventos
de seguimiento con envios y vehiculos.

El esquema se encuentra en `BD_FLUX.sql`.

### 2.4. Integracion frontend-backend

El flujo de comunicacion es el siguiente:

1. El usuario ejecuta una accion en React.
2. El frontend realiza una solicitud HTTP a la API.
3. Express valida la solicitud y la sesion.
4. La capa de almacenamiento ejecuta las operaciones en MySQL.
5. La API devuelve el resultado.
6. React actualiza la vista correspondiente.

Las lecturas y escrituras MySQL estan centralizadas en
`src/server/data/store.js`. Las operaciones que cambian datos utilizan
transacciones:

1. Leer el estado actual.
2. Crear una copia de trabajo.
3. Aplicar los cambios solicitados.
4. Comparar los registros modificados.
5. Confirmar la transaccion o revertirla ante un error.

### 2.5. Autenticacion

La autenticacion utiliza:

- Contraseñas cifradas con `crypto.scryptSync`.
- Cookies HTTP-only.
- Firma HMAC-SHA256.
- Expiracion de sesion de 12 horas.
- Validacion del usuario activo durante las solicitudes protegidas.

Las rutas protegidas verifican la firma y expiracion de la cookie antes de
permitir el acceso.

### 2.6. Autorizacion por roles

Los roles disponibles son:

- Administrador.
- Coordinador.
- Conductor.
- Cliente.

Las rutas restringidas utilizan un middleware de permisos. Por ejemplo, las
operaciones administrativas estan disponibles solo para usuarios con rol
administrador. Los envios visibles dependen del rol:

- El administrador puede ver todos los envios.
- El coordinador ve los envios asignados.
- El conductor ve los envios asociados a sus vehiculos.
- El cliente ve sus propios envios.

### 2.7. Calculos funcionales

La API utiliza la formula de Haversine para calcular distancias geodesicas en
kilometros entre coordenadas geograficas. Esta medida permite estimar distancias
asociadas a rutas y recorridos.

### 2.8. Despliegue

El proyecto incluye `render.yaml` para configurar un Web Service en Render.

El proceso configurado es:

1. Instalar dependencias con `npm ci`.
2. Generar el frontend con `npm run build`.
3. Ejecutar el servidor con `npm start`.
4. Comprobar el estado mediante `/api/health`.
5. Conectar MySQL mediante variables de entorno.

## 3. Decisiones tecnicas

### React y Vite

Se seleccionaron por su enfoque modular, el desarrollo rapido de interfaces,
la carga diferida por rutas y la generacion eficiente de archivos optimizados.

### Node.js y Express

Se seleccionaron porque permiten usar JavaScript en frontend y backend y ofrecen
una implementacion sencilla de una API REST. Express tambien se integra
directamente con Node.js y puede servir los archivos producidos por Vite.

### MySQL

Se selecciono por ser una base de datos relacional adecuada para usuarios,
envios, rutas, vehiculos y paquetes. Las claves foraneas y las transacciones
permiten mantener relaciones y evitar modificaciones parciales.

### mysql2

Se utilizo `mysql2/promise` para implementar pools de conexiones y operaciones
asincronas. El pool permite reutilizar conexiones y controlar la cantidad
maxima de conexiones simultaneas.

### Persistencia exclusiva en MySQL

El proyecto no usa archivos JSON como respaldo permanente.

Esta decision evita:

- Datos divergentes entre archivos y base de datos.
- Dependencia de multiples fuentes.
- Escrituras locales no compatibles con despliegues distribuidos.

Si la conexion o el esquema requerido no estan disponibles, el servidor no se
inicia.

### Variables de entorno

Las credenciales y claves se mantienen fuera del repositorio mediante `.env`.
Las variables necesarias son:

- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `FLUX_SESSION_SECRET`
- `NODE_ENV`

En Render deben configurarse desde el panel de variables de entorno.

## 4. Arquitectura general

```text
Navegador
    |
    | HTTPS
    v
Aplicacion React SPA
    |
    | Solicitudes REST
    v
Servidor Express
    |
    | Validacion, autenticacion y reglas de negocio
    v
Capa de almacenamiento
    |
    | mysql2/promise
    v
Base de datos MySQL
```

## 5. Arquitectura del servidor

```text
src/server/
  index.js
  routes/
    api.js
  data/
    database.js
    store.js
    password.js
```

- `index.js` configura Express, inicia el servidor y valida la base.
- `routes/api.js` define los endpoints y reglas de acceso.
- `database.js` crea el pool, valida el esquema y aplica ampliaciones no
  destructivas.
- `store.js` traduce operaciones de datos a SQL.
- `password.js` administra el cifrado y la comprobacion de contraseñas.

## 6. Arquitectura del frontend

```text
src/client/
  App.jsx
  main.jsx
  components/
  hooks/
  pages/
  styles/
```

- `App.jsx` define las rutas y el layout general.
- `components/` contiene elementos reutilizables.
- `pages/` contiene las vistas principales.
- `hooks/` contiene autenticacion y utilidades de interfaz.
- `styles/` contiene los estilos responsive.

## 7. Arquitectura de despliegue

```text
Render Web Service
  - Node.js
  - API Express
  - Frontend React compilado
        |
        v
Servicio MySQL externo
```

El Web Service no puede usar directamente el MySQL instalado en el computador
local. Para un despliegue publico debe utilizarse una instancia MySQL externa
accesible desde internet.

## 8. Flujo de seguridad

1. Las variables sensibles no se incluyen en Git.
2. Las contraseñas se cifran antes de almacenarse.
3. Las sesiones usan cookies HTTP-only y firmas HMAC.
4. Los endpoints protegidos verifican autenticacion y rol.
5. Las credenciales de demostracion pueden deshabilitarse en produccion.
6. Las operaciones que modifican datos se realizan dentro de transacciones.

## 9. Estructura del repositorio

```text
.
  BD_FLUX.sql
  README.md
  docs/
  public/
  src/
    client/
    server/
  package.json
  render.yaml
  vite.config.js
```

## 10. Limitaciones actuales

- No se ha declarado un runner automatizado de pruebas.
- Las sesiones estan firmadas, pero no se almacenan en una tabla de sesiones.
- La API carga conjuntos de datos relacionados y los procesa en memoria.
- Las cuentas de demostracion deben deshabilitarse en produccion.
- La base local no puede ser usada desde Render.
- El proyecto depende de un servicio MySQL externo para funcionar en la nube.

## 11. Resultado

FLUX Logistic es una aplicacion web full stack con frontend responsive, API
REST, base de datos relacional, autenticacion basada en roles, persistencia
MySQL y configuracion preparada para despliegue en Render.
