# Panel para gimnasios (aparcado)

Aparcado a petición de Guillem hasta que la app del móvil esté terminada.

Hecho (prototipo en `panel/`, modo demo con datos en el navegador):
- Resumen, socios, ficha de socio con asignación de programa y nota, editor de programas
  (mismo formato que `programs.js`), copiar programas de la biblioteca y entrenadores.

Pendiente:
- Elegir backend (recomendado Supabase: login por email, roles gimnasio/entrenador/socio con RLS).
- Implementar `store.js` contra el backend (misma interfaz asíncrona).
- En la app: iniciar sesión y mostrar «Programa de tu entrenador» + enviar sesiones hechas.
