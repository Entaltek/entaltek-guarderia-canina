# Implementación y verificación

Rol: `entaltek_ui_designer` / `entaltek_frontend_engineer` · 2026-12-18 · Rama `rediseno/perromies-hub`

## Cambios

| Hallazgo | Cambio | Archivos |
| --- | --- | --- |
| 1 · "Salida" oculta en móvil | En móvil la tabla se vuelve tarjetas, cada una con "Registrar salida" de ancho completo (44 px de alto). En escritorio sigue la tabla. | `src/pages/Attendance.tsx` |
| 2 · "Salida" sin efecto | La salida mueve al perro al historial con su hora y ofrece "Deshacer" en el aviso. Los contadores salen de los datos, no son fijos. | `src/pages/Attendance.tsx`, `src/data/attendanceStore.ts` |
| 3 · Solo menú hamburguesa | Navegación inferior en móvil: Inicio, Asistencia, Agenda, Perrihijos y Más (abre el menú completo). El menú se cierra con ✕, el fondo o Escape, y ya no recibe foco cuando está cerrado. | `src/components/layout/BottomNav.tsx`, `MainLayout.tsx`, `Sidebar.tsx` |
| 4 · Agenda ilegible en móvil | Abre en vista de día bajo 768 px; los controles se acomodan en varias líneas y la altura descuenta la navegación inferior. | `src/pages/Agenda.tsx` |
| 5 · Textos en inglés | "Quick Check-in" → "Entrada rápida"; "Dashboard" → "Inicio"; "Check-ins Recientes" → "Entradas recientes". | Varios |
| 6 · Nada se guarda | Almacén local de asistencia con `localStorage` (con respaldo en memoria si no está disponible). La entrada rápida evita registrar dos veces al mismo perro. El inicio y la ocupación usan los mismos datos. | `src/data/attendanceStore.ts`, `QuickCheckInModal.tsx`, `Dashboard.tsx` |

Identidad visual sin cambios: los mismos tokens de `src/index.css` y los componentes existentes.

## Verificado (Chrome sin interfaz, 390 × 844 y 1280 × 800)

- "Registrar salida" visible en la primera tarjeta, dentro de la pantalla (x + ancho = 357 de 390).
- La salida baja los activos de 3 a 2, el perro aparece primero en Historial y el cambio se conserva al recargar.
- "Más" abre el menú; Escape lo cierra.
- La Agenda abre en Día en móvil y "Nueva reservación" queda dentro de la pantalla.
- Sin desbordamiento horizontal en Inicio; en escritorio la tabla se ve y la barra inferior se oculta.
- Sin errores de JavaScript; `tsc` sin errores; compilación correcta.

Capturas en `capturas/` (antes y después).

## Pendiente

- Persistencia del resto de módulos (Perrihijos, Padres, Cuidadores, Servicios, Agenda) y conexión al backend de Firebase.
- Lector de pantalla y teléfono real.
- Las fotos de los perros vienen de Unsplash; para un cliente real deben ser propias.

## Correcciones tras la revisión 1 (REQUIERE CAMBIOS)

| Hallazgo | Corrección | Comprobado en Chrome |
| --- | --- | --- |
| 1 · Agenda del día sin nombres visibles | El calendario abre a la hora del primer evento del día | "Lencha" visible en y = 266 de 844 |
| 2 · El menú "Más" no manejaba el foco | Al abrir, foco en "Cerrar menú"; página y barra inferior inertes; Escape devuelve el foco a "Más"; el panel se anuncia como diálogo | Foco al abrir: "Cerrar menú"; 14 Tab sin salir a elementos de la página; foco tras Escape: "Más secciones" |
| 3 · "Salida est." sin fecha | Fecha y hora cuando no es hoy ("hoy 10:30" si es hoy) | Max: "Salida est. 20/12 02:27" |
| 4 · Disponibilidad de la Agenda distinta a Asistencia | "Activos ahora" sale de la asistencia real | Escritorio: "3 activos ahora" |
| 5 · Datos de ejemplo congelados | Botón "Reiniciar datos de demostración" en Historial, con confirmación | — |
| 6 · Menores | "Deshacer" ya no crea un segundo registro activo del mismo perro; etiqueta del perro fuera del botón; "Activos ahora" y "Cerrar sesión" en minúsculas; "Más" anuncia cuando estás en una de sus secciones | — |
