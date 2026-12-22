# Natación Flaunder · cómo publicarla

La app vive en **GitHub Pages**. Los datos se guardan en un **Google Sheets** y un script de **Apps Script** funciona como servidor. Se instala en la compu, el iPad y el celular, y sigue funcionando sin internet.

## 1. Google Sheets y Apps Script (10 min)

1. En Google Drive crea una hoja de cálculo nueva y ponle de nombre **Flaunder datos**.
2. Abre el menú **Extensiones → Apps Script**.
3. Borra lo que trae el editor, pega todo el contenido de `apps-script/Code.gs` y guarda con el ícono del disquete.
4. Arriba, en el selector de funciones, elige **instalarRespaldo** y dale **Ejecutar**. Google te va a pedir permisos: dale **Revisar permisos**, elige tu cuenta y luego **Configuración avanzada → Ir a Flaunder (no seguro) → Permitir**. Esto deja programado el respaldo diario en la carpeta "Flaunder respaldos" de tu Drive.
5. Dale **Implementar → Nueva implementación**. En el engrane elige **Aplicación web** y llena así:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
6. Dale **Implementar** y copia la **URL de la aplicación web** (la que termina en `/exec`).

## 2. Conectar la app con el servidor

Abre `js/config.js` y pega la URL entre las comillas:

```js
window.FLAUNDER_API = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```

Si la dejas vacía, la app te pide la URL la primera vez que se abre en cada dispositivo.

## 3. Subirla a GitHub Pages

1. En GitHub Desktop crea un repositorio nuevo llamado **flaunder** en tu cuenta MatoSwim.
2. Copia en esa carpeta todo el contenido de este folder (`index.html`, `css`, `js`, `vendor`, `icons`, `sw.js`, `manifest.webmanifest`, etc.).
3. Haz **Commit** y luego **Publish repository**. Debe quedar público para que Pages funcione. Ahí solo va el código: los datos de la escuela nunca se suben a GitHub.
4. En github.com, abre el repo y ve a **Settings → Pages → Branch: main / (root) → Save**.
5. En un par de minutos la app queda en `https://matoswim.github.io/flaunder/`.

## 4. Primer uso

- La primera vez la app pide crear la **cuenta del administrador**, con nombre, usuario y contraseña.
- Para practicar o enseñarla, ve a **Configuración → Datos y respaldo → Cargar ejemplo para practicar**.
- Las cuentas de recepción se dan de alta en **Configuración → Usuarios**, cada quien con su usuario y contraseña.
- En **Configuración → Negocio** pon el **WhatsApp del dueño**. A ese número le llegan el corte del día y el informe del mes.

## 5. Instalarla como app

- **iPhone o iPad (Safari):** botón Compartir → **Agregar a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar app**.
- **Compu (Chrome o Edge):** ícono de instalar a la derecha de la barra de direcciones.

## Cómo funciona

- **Caja:** solo puede haber **una caja abierta a la vez**. Si otro dispositivo intenta abrir otra, la app no lo deja y le dice quién la abrió. Mientras esté abierta, todos los dispositivos pueden cobrar y vender en ella. Inscripciones y tiendita usan la misma caja y salen en el mismo corte.
- **WhatsApp:** el botón abre la ventana de **Compartir** del dispositivo con el PDF ya adjunto; eliges el chat y envías.
  - En celular y iPad funciona directo.
  - En una compu con Windows hace falta tener instalada la app de WhatsApp de escritorio.
  - Si el dispositivo no puede compartir archivos, el PDF se descarga y se abre el chat para adjuntarlo.
- **Sin internet:** todo se guarda en el dispositivo y se sube solo cuando regresa la conexión. Lo único que pide internet es abrir caja, para revisar que no haya otra abierta (aun así deja abrirla si confirmas), y dar de alta usuarios.
- **Folios:** cada dispositivo aparta folios al servidor, así nunca se repiten entre dispositivos.
- **Respaldo:** cada noche se guarda una copia del Sheets en "Flaunder respaldos". Las copias de más de 30 días se borran solas.

## Cuando hagas cambios

- **En el código de la app:** antes de subir, cambia `VERSION` en `sw.js` (por ejemplo, `flaunder-v2`) y el `?v=1` de `index.html`. Así los dispositivos bajan la versión nueva.
- **En `Code.gs`:** usa **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva versión → Implementar**. Así la URL no cambia.

## Pasarla a la cuenta de tu tío

Repite el paso 1 con su cuenta de Google, cambia la URL en `js/config.js` y sube el cambio. Empieza desde cero: se crea otra vez su cuenta de administrador. Si quieren conservar lo que ya capturaron, usa **Configuración → Datos y respaldo → Descargar copia en Excel** en la cuenta vieja e **Importar Excel** en la nueva.
