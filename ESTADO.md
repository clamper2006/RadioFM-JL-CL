# ESTADO.md — Proyecto Z-FM

**Última actualización:** 2026-12-27  
**Fase actual:** Iteración 3 — Z-FM v1.2 (Refinamiento Mobile Editorial & Coreografía Creative Motion Architecture)

## 1. Qué está listo en esta entrega (v1.2)
- **Motion Blueprint (`creative-motion-architecture`):**
  - Tokens de movimiento (`--ease-out-expo`, `--ease-in-out-quart`, `--dur-instant`, `--dur-micro`, `--dur-considered`, `--dur-reveal`, `--stagger-step`).
  - **Lane A (Editorial Motion & Masking):** Titulares enmascarados en `.mask-wrap` (`translate3d` + `1.2deg`), *fade pairing* diferenciando contenido primario vs. metadatos, revelación única por `IntersectionObserver` (`once: true`) con *stagger* acotado (`< 450ms`) y flechas direccionales (`→` / `↗`).
  - **Lane B (Tactile Cursor & Micro-Interactions):** Cursor amortiguado (`7.7 * dt`) con escala `0.55` sobre objetivos interactivos solo en desktop (`pointer: fine`), zoom sutil en tarjetas multimedia y feedback táctil inmediato.
- **Refinamiento Mobile-First (inspirado en Rinse FM mobile):**
  - Hero visual primero en `< 768px` con titular corto de alto impacto y un CTA principal limpio + enlace editorial.
  - Barra horizontal deslizable de píldoras táctiles (`CH.01 En Vivo`, `Cabina DJ`, `Programación`, `Archivo`, `Comercial`).
  - Tarjetas multimedia tipo *Must Watch* (`16:10`) con degradado inferior, título superpuesto y píldoras de género/etiqueta debajo.
  - Carrusel horizontal con `scroll-snap-type: x mandatory` (`82%` por tarjeta) en móvil para *Archivo & Destacados*, manteniendo grilla de 3 columnas en escritorio.
- **Vista Oyente & Cabina DJ:** Reproductor con vinilo animado, dial + espectro Canvas 2D (DPR ≤ `1.5`, pausa en `visibilitychange`), volumen táctil moderno, chat local y cabina DJ en modo preview sin backend.
- **Créditos y Marca:** Z-FM, acento naranja (`#FF551A`), **Jesús López (`@jesusdavidyz7`)** y **César Lamper (`@c.lamperr`)**.

## 2. Estado de Verificación
- **Rendimiento en máquina de referencia (Compaq Ryzen 3 3200U / Vega 3 / 8 GB RAM):** `NO VERIFICADO` (medir en Chrome con `?fps=1`, objetivo 60 FPS y `< 5%` cuadros `> 18ms`).
- **Backend / Audio Real:** Desactivado intencionalmente en esta iteración de frontend.

## 3. Próximos Pasos (Fase 2)
1. Validar v1.2 en vivo vía GitHub Pages en móvil y escritorio (incluyendo `?fps=1`).
2. Evaluar hosting para ~100 oyentes concurrentes, base de datos y configuración de audio/buffer.
3. Integrar con el servidor de Jesús López.
