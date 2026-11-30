# 🦍 GorilApp v2.3.0 - Documento de Traspaso (Handoff)

**Última sesión**: 2026-11-30 — Mesociclo 2 + GIF consultable en sesión/descanso (v2.3.1).  
**Autor**: Jimmy80 & Antigravity  
**Versión**: `2.3.1` (desplegada en LXC 111)  
**Estado**: Producción activa. Catálogo con Rutina Septiembre + Mesociclo 2.  
**Acceso Remoto**: `https://jamesnas.tail7ea469.ts.net`

---

## 1. Resumen Ejecutivo
GorilApp es una aplicación web progresiva (PWA) de alto rendimiento para el seguimiento y registro de entrenamientos en el gimnasio. Funciona 100% offline, almacena todos los datos en el propio dispositivo del usuario mediante IndexedDB (Dexie.js), cuenta con prevención activa contra el apagado de pantalla en móvil y está desplegada en un contenedor LXC dedicado en el servidor Proxmox de la red doméstica con acceso seguro mundial vía Tailscale y certificado SSL oficial de Let's Encrypt.

---

## 2. Arquitectura del Sistema

### Frontend & Core
- **Framework**: React 19 + Vite 7 (SPA).
- **Estilos**: Vanilla CSS modular (`src/index.css`) con sistema de diseño en `src/tokens.css` (colores, tipografía, espaciado) y `src/base.css`; tema negro cálido con un único rojo de marca, superficies planas, sin degradados ni blur. Los componentes nuevos usan clases CSS; `SessionTracker.jsx` y `WorkoutDetail.jsx` aún tienen estilos en línea (con colores ya tokenizados).
- **Base de Datos Local**: Dexie.js (IndexedDB en el navegador).
  - Tablas: `workouts`, `exercises`, `sessions`, `sets`.
  - Transacciones robustas con timeout de seguridad (previene bloqueos de carga).
- **Anti-bloqueo de pantalla**: Sistema híbrido en `src/utils/wakeLock.js`:
  - `NoSleep.js`: Micro-stream multimedia en bucle para mantener despierto el sistema operativo en iOS y Android (incluso con pantalla atenuada).
  - `Wake Lock API`: Soporte nativo para contextos seguros.
- **Capacidades PWA**: `vite-plugin-pwa` con Service Worker (`sw.js`), pre-caché de assets estáticos y fuentes de Google Fonts, manifest web (`manifest.json` y `manifest.webmanifest`), e instalador guiado en la pestaña Perfil (`src/components/InstallPwaPrompt.jsx`).

### Backend & Servidor
- **Servidor Web**: `server.cjs` (Express 5 + Compression + HTTPS).
- **Puertos**:
  - `3000`: HTTP estándar.
  - `3443`: HTTPS con certificados SSL oficiales de Let's Encrypt generados vía Tailscale.
- **Enrutamiento**: Fallback SPA compatible con Express 5 (`app.use((req, res) => res.sendFile(...))`).
- **Caché**: `index.html`, `sw.js`, `workbox-*.js` y manifiestos con `no-cache`; assets con hash a 30 días `immutable`. (Antes `index.html` se cacheaba 1 día y el móvil se quedaba con la versión vieja.)

---

## 3. Infraestructura y Despliegue

### Host Proxmox VE (`192.168.1.58`)
- **Host Tailscale**: `jamesnas` (`100.110.22.108`).
- **Dominio MagicDNS**: `jamesnas.tail7ea469.ts.net`.
- **Certificados SSL**: Emitidos por Let's Encrypt para `jamesnas.tail7ea469.ts.net` y alojados en `/opt/gorilapp/.certs/`.
- **Reglas de Redirección (iptables DNAT)**:
  - `Puerto 443 (Host)` ➔ `192.168.1.71:3443 (LXC)`
  - `Puerto 80 (Host)` ➔ `192.168.1.71:3000 (LXC)`
  - `Puerto 3443 (Host)` ➔ `192.168.1.71:3443 (LXC)`
  - `Puerto 3000 (Host)` ➔ `192.168.1.71:3000 (LXC)`

### Contenedor LXC 111 (`gorilapp`)
- **OS**: Debian 12 Bookworm (minimal).
- **IP Estática**: `192.168.1.71/24` (Gateway: `192.168.1.1`).
- **Recursos**: 2 Cores, 1024 MB RAM, 8 GB SSD.
- **Ruta de Instalación**: `/opt/gorilapp`.
- **Servicio Systemd**: `gorilapp.service` (habilitado en arranque).
  ```bash
  pct exec 111 -- systemctl status gorilapp.service
  ```

---

## 4. Scripts y Comandos de Operación

### Desarrollo Local
```powershell
# Arrancar servidor de desarrollo Vite
npm run dev

# Compilar para producción
npm run build

# Probar servidor Node localmente
npm start
```

### Despliegue en Proxmox LXC
- **Despliegue rápido en caliente**:
  ```powershell
  # Opcional: $env:GORILAPP_PVE_PASS, GORILAPP_PVE_HOST, GORILAPP_PVE_USER. Si no, pide la contraseña por consola
  npm run build
  python scripts/deploy_lxc.py
  ```
  *(Empaqueta `dist/`, `server.cjs` y archivos estáticos, los sube por SSH/SFTP al host PVE, los transfiere al LXC 111 y reinicia el servicio en ~3 segundos).*
- **Creación / Reinstalación completa del LXC**:
  ```powershell
  python scripts/create_and_deploy_lxc.py
  ```

---

## 5. Datos y Rutina de Entrenamiento
- **Bloques** (IDs fijos 1..8 en IndexedDB; historial de usuario no se borra al sync):
  - *Rutina Septiembre* (1–4, 30 ejercicios).
  - *Mesociclo 2* (5–8, 30 ejercicios; inicio 30/11/2026, Excel Curro López).
- Fuente seed: `src/data/workoutData.js`; GIFs vía `exerciseDbId` + `src/data/exerciseImages.js`.
- GIF en sesión: tocar miniatura, botón «Ver GIF / técnica», icono ampliar en cabecera, o desde el descanso (`ExercisePreviewModal` en `document.body`).
- **Respaldos**: viven en `backups/` (ignorado por git, nunca en `public/`, que se despliega y se sirve). Se restauran desde *Perfil → Importar datos*. La «sesión de ejemplo» está codificada en `importCompletedSessionSeed()` de `src/db/database.js`.
- **Editor de Series**: Modal compacto (`src/components/EditSetModal.jsx`) sin scroll para corregir peso, repeticiones o RIR sobre la marcha.

---

## 6. Novedades y Mejoras Implementadas (v2.1.0)
- **Navegación Libre No Secuencial**: Selector horizontal de ejercicios integrado en la cabecera fija de `src/components/SessionTracker.jsx`. Permite saltar entre ejercicios y máquinas ocupadas manteniendo el cómputo individual de series completadas (`✓ X/Y`) sin bloqueos.
- **Fin de Sesión Seguro**: Eliminada la finalización forzada al terminar el último ejercicio. Incorporado botón explícito "Finalizar Sesión" y modal de confirmación inteligente que detecta y enumera los ejercicios con series incompletas antes de permitir salir.
- **Persistencia Continua en Segundo Plano**: Auto-guardado en tiempo real en IndexedDB y `localStorage`. Sincronización precisa en `src/components/RestTimer.jsx` mediante timestamp absoluto (`targetEndTime`), impidiendo la detención del temporizador de descanso al cambiar de app en el móvil o bloquear la pantalla.
- **Intro Cinemática (`intro.mp4`)**: Integración del componente `src/components/IntroSplash.jsx` en arranque en frío con control de reproducción y salto directo. Detección automática para omitir la intro si se reanuda una sesión activa en segundo plano.
- **Optimización de Interfaz Móvil**:
  - Reestructuración de la botonera inferior de sesión en cuadrícula de dos niveles (`1fr 1fr` para Anterior/Siguiente y fila inferior `100%` para Finalizar Sesión) garantizando 0% de desbordamiento horizontal en pantallas estrechas.
  - Retirada del badge `ONLINE` en `src/components/Layout.jsx` para maximizar la visibilidad del fondo traslúcido y la silueta del gorila.
  - Pantalla Perfil (`src/components/Profile.jsx`) actualizada con la lista de novedades y numeración v2.1.0.

---

## 7. Novedades y Correcciones Críticas (v2.1.1 - 20 Octubre 2026)
- **Corrección Crítica de Persistencia de Sesiones**:
  - **Ubicación**: `src/db/database.js`.
  - **Causa**: Se eliminó la condición errónea `!isCleanSingle` en `initializeDatabase()`, la cual forzaba `db.sessions.clear()` y `db.sets.clear()` cada vez que el usuario completaba una sesión y recargaba la aplicación.
  - **Solución**: Sustituida por comprobación condicional segura (`sessionsCount === 0`) e inserción idempotente con `put()`. Las sesiones y series del usuario ya no se borran bajo ninguna circunstancia.
- **Blindaje en Registro y Finalización de Sesiones**:
  - En `src/components/SessionTracker.jsx`, se validó `sessionId`, se aseguró el casteo a `Number(sessionId)` para compatibilidad con Dexie, y se implementó la eliminación limpia de registros huérfanos solo cuando el usuario pulsa explícitamente el botón "X" de descartar.
- **Recuperación e Integración de Datos Reales**:
  - Rescatadas las 16 series completadas de la **Sesión 2** (Empuje / Deltoides / Pectoral) entrenadas el 20/10/2026 (Multipower 45 kg, laterales 10 kg, press plano 40 kg, poleas 12.7 kg, cruces 14.7 kg, crucifix 7.5 kg, press francés 10 kg).
  - Vinculadas a la cabecera `id: 16` (`workoutId: 2`) y recuperadas las 3 notas personales de ejercicios (*"Paseo marítimo"*, *"Crusaito"*, *"Lesión manguito"*).
  - Generados los respaldos actualizados en `BACKUP_GORILAPP_MOVIL.json`, `public/backup_sesion_8_ejercicios.json` y `gorilapp-backup-2026-10-20.json`.
- **Despliegue y Sincronización en Proxmox LXC 111**:
  - Clave de despliegue actualizada en `scripts/deploy_lxc.py` (ya sin credenciales en el repo: se lee de `GORILAPP_PVE_PASS` o se pide por consola).
  - Bundle `dist/` recompilado y transferido al contenedor `111` (`192.168.1.71`), reiniciando el servicio `gorilapp.service` con estado `active` bajo SSL en `https://jamesnas.tail7ea469.ts.net`.
- **Validación Final en Producción**:
  - PWA instalada en móvil validada con éxito por el usuario.
  - Persistencia de sesiones verificada tras recargas y cierres de la app. Cierre de sesión y entrega completada.

---

## 8. Hecho reciente (2026-11-20 — v2.2.0)
- **Seguridad**: contraseña de Proxmox fuera del código (`scripts/deploy_lxc.py` y `create_and_deploy_lxc.py` leen `GORILAPP_PVE_PASS` o la piden). Una contraseña anterior sigue en el historial de git (commits previos a `c4e6d77`): cámbiala si el repo es o será público. `.gitignore` excluye `.env*`, `backups/`, `.hallmark/` y los JSON de backup.
- **Backups**: se movieron a `backups/` porque `public/` los publicaba en HTTPS. `deploy_lxc.py` borra los `*backup*.json` del LXC en cada despliegue.
- **Rediseño (Hallmark, full, app screen)**: `src/tokens.css`, `src/base.css`, `src/index.css` reescritos; `Layout`, `WorkoutList`, `History`, `Profile` y `ProgressCharts` rehechos con clases. sloplint: 108 FAIL → 0. Alias heredados (`--primary`, `--bg-card`…) siguen definidos en `tokens.css`.
- **Analítica**: `src/utils/analytics.js` (1RM Epley/Brzycki, volumen, récords, tendencia sin `NaN`), `getExerciseSets()` en `database.js`, gráfica en `ProgressChart.jsx` cargada con `React.lazy` (JS inicial 820 kB → 479 kB).
- **Avisos propios**: `src/components/Feedback.jsx` (`FeedbackProvider`, `useFeedback()` con `toast` y `confirm`) sustituye todos los `alert()` y `confirm()`.
- **Bug corregido**: `SessionTracker.jsx` usaba `deleteSession` sin importarla (la X de salir fallaba tras confirmar).
- **Caché PWA**: ver sección 2.
- **Commits**: `c4e6d77`, `bf1d3f9`, `86a416b`, `e602f32` y los de esta tanda de docs. Push a GitHub solicitado al cerrar la sesión.

## 9. Pendiente / próximos pasos
- Migrar a clases CSS los estilos en línea de `SessionTracker.jsx` (~89) y `WorkoutDetail.jsx` (~71); `EditSetModal` y los timers también tienen.
- ESLint: `Date.now()` impuro en `RestTimer.jsx` (`react-hooks/purity`) y dependencia en `NotesModal.jsx`; `useFeedback` exportado junto al componente en `Feedback.jsx`.
- `IntroSplash.jsx`: vídeo sin `poster`.
- Fase 3 del ROADMAP (descanso automático) y Fase 4 (CSV, rutinas propias).
- Renovar el certificado de Let's Encrypt de Tailscale antes del **2026-12-20** (en `/opt/gorilapp/.certs/`).

## 10. Trucos y problemas conocidos
- **Acceso por Tailscale falla en el móvil**: probar a desactivar el DNS privado de Android o reiniciar la VPN de Tailscale. El servidor, el DNAT y el certificado estaban correctos.
- **Móvil con versión antigua**: cerrar la pestaña/PWA y reabrir (a veces dos veces). Borrar los datos del sitio elimina IndexedDB: exportar backup antes.
- Deploy: lee `GORILAPP_PVE_PASS`, o `proxmox.txt` en la raíz (ignorado por git), o pide la pass por consola.
- Sin `puppeteer-core` no funciona el tier de render de sloplint (`--render`).
