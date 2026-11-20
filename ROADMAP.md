# 🗺️ GorilApp - Roadmap de Desarrollo

Plan de evolución técnica y funcional para futuras versiones de GorilApp.

---

## 📌 Fase 1: Estabilización, PWA y Acceso Remoto *(COMPLETADA)*
- [x] Corrección de carga y eliminación de bucles de inicialización Dexie DB.
- [x] Configuración de 4 sesiones fijas "Rutina Septiembre" sin duplicación.
- [x] Prevención universal de apagado de pantalla en móvil (`NoSleep.js` + `WakeLock API`).
- [x] Ajuste visual de layout y controles de repetición/peso para pantallas móviles estrechas.
- [x] Diseño deportivo Glassmorphism Pro con silueta de gorila y acento LED carmesí.
- [x] Soporte e instalación PWA con manifest y Service Worker offline.
- [x] Despliegue en contenedor LXC 111 de Proxmox con acceso seguro Tailscale y certificado Let's Encrypt.
- [x] Editor modal compacto para corregir series en caliente.

---

## 🚀 Fase 2: Analítica Deportiva y Métricas de Rendimiento *(PARCIAL, v2.2.0)*
- [x] **Estimación de 1RM Automática**: media de Epley y Brzycki (Epley por encima de 12 reps) en `src/utils/analytics.js`.
- [x] **Gráficas de Progresión por Ejercicio**: peso máximo, 1RM y volumen por sesión, con rangos de 30/90/180 días y todo.
- [ ] **Volumen Semanal Efectivo**: Conteo de series efectivas (RIR ≤ 3) por grupo muscular acumuladas en la semana.
- [x] **Récords Personales (PRs)**: marcados en la gráfica y resumidos en un aviso en Progreso. *(Pendiente: avisar en el momento de registrar la serie en `SessionTracker`.)*

---

## ⏱️ Fase 3: Temporizadores y Sonidos de Entrenamiento
- [ ] **Temporizador de Descanso Inteligente**: Inicio automático al registrar una serie con tiempo sugerido según el ejercicio (ej. 2' en multiarticulares, 90" en aislamiento).
- [ ] **Vibración Háptica en Móvil**: Patrón de vibración al finalizar el descanso para entrenar con auriculares o móvil en el bolsillo.
- [ ] **Sonidos Personalizados**: Selector de pitidos (beeps de CrossFit, gong o campana de boxeo).

---

## 🔄 Fase 4: Exportación y Gestión de Mesociclos
- [ ] **Exportación a CSV / Excel**: Descarga de registros históricos para análisis externo.
- [ ] **Gestor de Rutinas Personalizadas**: Interfaz para crear nuevos bloques (ej. "Rutina Octubre / Hipertrofia") y alternar entre ellos sin perder los anteriores.
- [ ] **Sincronización P2P o Nube Opcional**: Copia de seguridad automática cifrada hacia un bucket S3 o carpeta compartida de Proxmox/Synology.

---

## 🎨 Fase 5: Pulido de UI y deuda técnica
- [x] Sistema de diseño con tokens (`tokens.css`, `base.css`) y avisos propios sin `alert()`/`confirm()` (v2.2.0).
- [ ] Migrar estilos en línea de `SessionTracker.jsx` y `WorkoutDetail.jsx` a clases CSS.
- [ ] Corregir errores de ESLint (`RestTimer.jsx`, `NotesModal.jsx`) y añadir `poster` al vídeo de la intro.
- [ ] Atrapar el foco también en `EditSetModal` y el resto de modales antiguos.
