# Checklist de desarrollo y optimización web

## Alcance y estado

Esta checklist registra el estado del prototipo FLUX y define criterios verificables
para evolucionarlo sin confundir una demostración con un servicio listo para
producción.

- **Implementado:** existe en el código y se puede verificar localmente.
- **Parcial:** hay una base implementada, pero falta una prueba o una condición de aceptación.
- **Bloqueante:** hay una brecha funcional que debe resolverse antes de declarar completo el requisito.

El prototipo utiliza React/Vite, Express y persistencia local en JSON. La checklist
no certifica seguridad, disponibilidad ni cumplimiento legal para producción.

## 1. Diseño adaptable

- [x] Usar layouts fluidos con CSS Grid/Flexbox y breakpoints existentes.
- [x] Mantener imágenes dentro de contenedores fluidos y declarar sus dimensiones
      intrínsecas para reducir cambios de layout.
- [x] Verificar landing y consola a 360, 390, 768, 1024 y 1440 px; contacto,
      registro y arquitectura a 360, 390 y 768 px.
- [x] Confirmar que esas vistas no desbordan horizontalmente; las tablas anchas
      conservan scroll dentro de su contenedor.
- [ ] Repetir la verificación en orientación horizontal y con zoom del navegador al 200%.
- [ ] Confirmar que no hay scroll horizontal, texto truncado ni controles fuera del viewport.
- [ ] Revisar navegación por teclado, foco visible y tamaño táctil de controles en móvil.

**Aceptación:** navegación, formularios, tablas y paneles permanecen utilizables en
los anchos definidos; cualquier tabla ancha dispone de desplazamiento contenido y
no desplaza toda la página.

## 2. Formularios y validación

- [x] Validar contacto y registro en cliente y servidor con límites de longitud,
      formatos admitidos y consentimiento explícito.
- [x] Alinear contraseña de registro en cliente/servidor (8–128 caracteres) y
      restringir el alta pública a roles permitidos.
- [x] Validar credenciales de inicio de sesión tanto en cliente como en servidor.
- [x] Mostrar errores de campo y conservar errores generales de servidor/red.
- [ ] Probar entradas vacías, espacios, longitudes límite, formato inválido,
      consentimiento ausente, rol no permitido y respuestas de red fallidas.
- [ ] Revisar el texto y fundamento legal del consentimiento antes de producción.
- [!] **Bloqueante — despacho en `/menu`:** el formulario envía `POST /api/rutas`
      y la tabla intenta actualizar con `PATCH /api/rutas/:id`; esos contratos no
      están implementados. Además, `GET /api/rutas` entrega rutas entre ciudades,
      mientras que la vista espera despachos, resumen y campos operativos. Hasta
      definir un contrato de despacho coherente y validarlo en el servidor (o retirar
      ese flujo), no declarar completa la validación de todos los formularios ni
      presentar ese panel como funcional.

**Aceptación:** cada formulario persistente tiene una única fuente autoritativa de
validación en el servidor, errores de campo asociados a sus controles y pruebas que
comprueban tanto rechazos como éxito. El cliente no sustituye la validación del API.

## 3. Estados de UX y errores

- [x] Mostrar indicadores durante carga de rutas y envíos diferidos, y spinners en
      acciones de formulario.
- [x] Deshabilitar acciones mientras se envían formularios para evitar envíos repetidos.
- [x] Presentar errores de sesión y permitir reintentar la verificación.
- [x] Mostrar errores de API y conexión en formularios y acciones del panel.
- [ ] Comprobar estados vacíos, error, carga y éxito de cada recorrido con API
      disponible y no disponible.
- [ ] Verificar que el foco llega al primer campo inválido y que alertas y cambios
      de estado son perceptibles con tecnologías de asistencia.

**Aceptación:** ninguna operación asíncrona queda sin estado visible; el error ofrece
una acción de recuperación cuando sea razonable y nunca se presenta un fallo como éxito.

## 4. SEO y estructura semántica

- [x] Usar HTML en español, viewport móvil, landmarks (`main`, `nav`, `header`,
      `footer`) y enlace para saltar al contenido.
- [x] Definir título y descripción por página; la portada cambia el título según
      la sección visible.
- [x] Incluir metadatos base, favicon y `robots.txt`.
- [ ] Comprobar en navegador que cada ruta y sección conserva un título descriptivo
      y que la descripción corresponde a su contenido.
- [ ] Revisar encabezados en orden lógico, textos alternativos y enlaces sin contexto
      suficiente.

**Aceptación:** cada ruta tiene título no vacío y distinto de las otras rutas; las
imágenes informativas tienen texto alternativo y las decorativas no duplican contenido.

## 5. Imágenes y otros activos

- [x] Las tres imágenes de contenido auditadas usan WebP, declaran dimensiones y
      están por debajo del límite de 8 MB: `app-movil.webp` (748×1024),
      `flux-banner.webp` (576×1024) y `mapa-cobertura.webp` (1024×576).
- [x] Cargar de forma prioritaria la imagen principal y diferir las imágenes no críticas.
- [ ] Antes de agregar activos, comprobar tamaño, dimensiones de uso, compresión y
      texto alternativo; convertir fotografías a WebP/AVIF cuando la compatibilidad
      objetivo lo permita.
- [ ] Incluir una comprobación automatizada de tamaño máximo si se incorpora una
      canalización de activos o contenido cargado por usuarios.

**Aceptación:** ningún activo individual supera 8 MB; imágenes responsivas no se
descargan en dimensiones desproporcionadas para su contenedor y no producen layout shift.

## 6. Rendimiento y mantenimiento

- [x] Dividir páginas con carga diferida por ruta y no publicar source maps del build.
- [x] Mantener el stack sin dependencias de interfaz pesadas para funciones que el
      prototipo no necesita.
- [ ] Guardar el resultado del build como línea base y revisar el tamaño comprimido
      de JS/CSS al añadir dependencias o funcionalidades.
- [ ] Perfil de carga con caché fría y móvil; revisar LCP, CLS y errores de consola.
- [ ] Eliminar código o activos solo cuando una búsqueda de referencias confirme que
      no forman parte de una ruta o recorrido existente.

**Presupuesto inicial recomendado para la primera carga (comprimido):** JS ≤ 200 KB,
CSS ≤ 100 KB y LCP ≤ 2.5 s en móvil de referencia. Son objetivos de seguimiento, no
resultados medidos ni garantía de producción; registrar herramienta, dispositivo y
condiciones de red en cada medición.

**Línea base del build local:** el bundle JS inicial mide 86.67 KB gzip y el CSS
31.36 KB (6.99 KB gzip); los chunks de rutas diferidos miden entre 0.65 y 6.13 KB
gzip. Cumple los presupuestos iniciales de transferencia, pero todavía no se ha
medido LCP en un dispositivo móvil real.

## Plan de optimización priorizado

| Prioridad | Trabajo | Resultado / criterio de salida |
| --- | --- | --- |
| P0 | Alinear el panel `/menu` con un contrato de despacho existente o retirar el flujo obsoleto; validar en servidor todo campo aceptado. | Ningún formulario muestra éxito para una operación no implementada; GET/POST/PATCH y la UI comparten un contrato documentado. |
| P0 | Ejecutar pruebas de límites, datos inválidos, consentimiento, permisos y errores de red en contacto, login y registro. | Rechazos coherentes cliente/servidor y ningún dato inválido se persiste. |
| P1 | QA responsive y accesible en la matriz de viewports; corregir desbordes, foco y asociación de errores. | Todos los recorridos críticos pasan la aceptación de las secciones 1–3. |
| P1 | Revisar copy, metadatos y consentimiento; obtener revisión legal del tratamiento de datos. | Contenido público preciso, metadatos únicos y aviso aprobado antes de producción. |
| P2 | Medir build y carga móvil; comparar con presupuestos y perfilar los recursos dominantes. | Línea base reproducible y regresiones explicadas o corregidas. |
| P2 | Mantener activos comprimidos y verificar tamaños/dimensiones al introducir nuevas imágenes. | Todos los activos cumplen el máximo de 8 MB y corresponden al contenedor. |

## Validación local

```powershell
npm run build
git diff --check
```

El repositorio no declara actualmente un runner de pruebas. Hasta añadir pruebas
automatizadas, registrar por separado los resultados de validación manual y no
interpretar un build exitoso como aprobación de formularios, accesibilidad o UX.
Para evitar que Nodemon observe cambios del build en `dist`, validar con procesos
separados: `node src/server/index.js` y `npm run dev:client`; detenerlos antes de
ejecutar otra compilación si el watcher genera conflictos de archivos.
