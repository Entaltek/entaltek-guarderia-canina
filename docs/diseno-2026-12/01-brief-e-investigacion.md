# Perromies Hub · rediseño de usabilidad (diciembre 2026)

Roles: `entaltek_requirements` y `entaltek_ux_researcher` · 2026-12-18 · Estado: PROPUESTO

## Problema

La interfaz tiene identidad propia y cuidada (ocre, chocolate, crema), pero en el celular, que es donde se registra la entrada y la salida de los perros, la tarea principal no se puede completar con comodidad. Además, nada se guarda: al recargar todo vuelve a los datos de ejemplo.

## Auditoría (OBSERVADO en Chrome, 390 × 844 y 1280 × 800)

| # | Pantalla | Hallazgo | Impacto |
| --- | --- | --- | --- |
| 1 | Asistencia, móvil | La tabla corta las columnas; el botón "Salida" no se ve sin desplazar a un lado | La tarea más frecuente del día queda oculta |
| 2 | Asistencia | "Salida" solo muestra un aviso; el perro sigue en Activos | La pantalla no refleja lo que pasó |
| 3 | Toda la app, móvil | Solo hay menú hamburguesa arriba a la izquierda | Navegar requiere dos toques y estirar el pulgar |
| 4 | Agenda, móvil | La vista semanal deja los nombres en vertical, letra por letra | Ilegible |
| 5 | Inicio | Textos mezclados en inglés ("Quick Check-in", "Dashboard") | Inconsistencia para el negocio |
| 6 | Toda la app | Las entradas y salidas se pierden al recargar | El demo no aguanta una prueba real |

## Usuario y tareas

Personal de recepción o cuidador, con el celular en una mano y un perro en la otra.

1. Registrar entrada.
2. Registrar salida.
3. Ver quién está hoy y con qué cuidador.
4. Consultar la agenda del día.

## Criterios de aceptación

- En móvil, "Registrar salida" visible en cada perro activo sin desplazamiento horizontal.
- Al registrar la salida, el perro pasa al historial con la hora de salida.
- Las entradas y salidas se conservan al recargar (en este navegador; no hay servidor todavía).
- Navegación inferior en móvil con los destinos frecuentes; el resto en "Más".
- La Agenda abre en vista de día en móvil.
- Todo en español.
- Se conserva la identidad visual existente; no se cambian colores ni tipografías.

## Referencias consultadas (biblioteca `design/referencias-visuales/`)

| Referencia | Principio | Aplicación | Límite |
| --- | --- | --- | --- |
| RV-07 | En pantalla angosta se reorganiza, no se encoge | Tabla de asistencia → tarjetas en móvil | Esquema sin interacción |
| RV-84 | Acciones frecuentes al alcance del pulgar | Navegación inferior con 4 destinos + Más | No es regla universal |
| RV-61 | Acción principal clara por elemento de lista | Botón "Registrar salida" de ancho completo en cada tarjeta | Es comercio, no operación |

## Fuera de alcance

Conexión al backend (Firebase), autenticación real y rediseño visual de la identidad.
