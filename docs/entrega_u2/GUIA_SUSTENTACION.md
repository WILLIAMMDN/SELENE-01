# Guía breve de sustentación

Duración sugerida: 8 a 10 minutos.

1. **Contexto (1 min).** Abrir `?graphics=1`. Explicar que SELENE-01 es un juego existente y que el atlas es opcional, aislado de la campaña. Mostrar el menú de fichas y la ruta directa.
2. **Modelo (1 min).** Abrir cabina ODYSSEY; alternar sólido, aristas y vértices. Señalar que el conteo se calcula del GLB real. Mostrar ejes y giro.
3. **Matemáticas (2 min).** Pasar a transformaciones; mover X, girar Y y escalar. Abrir la matriz `T·R·S`. Explicar cuaternión para representar la rotación y el orden de multiplicación. En cámara, duplicar la distancia y observar menor tamaño aparente; comparar ortográfica.
4. **Luz y tiempo (2 min).** Cambiar dirección/intensidad de luz sin modificar geometría. En TARS, elegir `TARS_Idle` y `TARS_Walk`, pausar y mostrar el esqueleto. En cinemática, arrastrar el tiempo y distinguir visualización de trayectoria física.
5. **Mundos y rendimiento (2 min).** Mostrar perfil de `groundHeight`, caja rotada en XZ y comparación de resolución. Abrir Profundiza para enseñar las rutas reales de implementación y las referencias oficiales.
6. **Cinemáticas y cierre (1 min).** Abrir `?preview=launch`, mostrar las opciones directas y reproducir unos segundos de la llegada lunar o Marte sin HUD. Mostrar que al finalizar se continúa jugando cerca del lugar de llegada. Explicar que el despegue verificado enlaza con la llegada lunar. Volver al juego, abrir bitácora o estación contextual y cerrar el atlas. Indicar pruebas: 161 correctas y compilación satisfactoria. Precisar que no se midieron FPS comparables y que las cifras de la cinemática no son telemetría.

## Preguntas probables

**¿Qué hizo Blender?** Los GLB existentes contienen mallas y clips exportados. El atlas carga esos activos; no crea un modelo nuevo ni atribuye autoría a Blender automáticamente.

**¿Qué hace Three.js?** Carga glTF, compone matrices, proyecta cámaras, calcula luces/sombras y reproduce AnimationMixer. El código del proyecto configura y combina esas herramientas.

**¿Cómo se protege la partida?** El atlas usa estado local de React y no despacha acciones a almacenes de misión. La ruta directa ni siquiera monta el mundo principal.

**¿Qué falta verificar?** Perfilado en hardware de exposición y recorrido manual completo de los tres mundos. No se presentan resultados inventados.
