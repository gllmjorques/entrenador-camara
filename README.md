# Repscope

Entrenador con cámara

App web que usa la cámara del móvil para seguir tu postura (MediaPipe Pose Landmarker, todo en el dispositivo), contar repeticiones, puntuar cada una, decirte qué corregir y recomendarte subir o bajar peso al final de la serie.

## Usar
Abre el enlace de GitHub Pages en el móvil, elige un ejercicio, pulsa **Abrir cámara** y coloca el móvil como indica la ficha (perfil o frente, cuerpo entero). También puedes **Analizar un vídeo** grabado.

## Añadir ejercicios
Todo está en `exercises.js`. Cada ejercicio define:
- `metrics(P)`: ángulos/distancias a partir de los 33 puntos del cuerpo.
- `sig`, `start`, `end`: la señal que marca el recorrido y sus valores en la posición inicial y final (una rep = inicio → final → inicio).
- `concentricFirst`: si la primera mitad del recorrido es la fase de esfuerzo.
- `checks`: comprobaciones por rep (`f(R)` devuelve 0–1 con `lin(valor, bueno, malo)`), su peso `w` y la corrección `cue`.
- `step`: incremento de peso en kg para las recomendaciones.

## Archivos
- `mp/` y `models/`: MediaPipe Tasks Vision 1.3.0 y el modelo `pose_landmarker_full` (Apache 2.0), incluidos para que funcione sin depender de CDNs.
