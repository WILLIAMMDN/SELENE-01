# Rendimiento y condiciones de medición

**Condiciones:** Windows, Node/npm y versiones fijadas por `package-lock.json`; compilación `npm run build` sobre `main` (`502a6ff`) y sobre la rama de ampliación, en la misma máquina. Vite informa tamaño de archivos minificados y gzip. Estos tamaños son artefactos de compilación, no tiempos de descarga ni uso de memoria.

| Medida | Antes | Después de la ampliación |
|---|---:|---:|
| Compilación | correcta | correcta |
| Chunk JS principal, minificado | 2 876,69 kB | 1 166,86 kB |
| Chunk del atlas | inexistente | 16,81 kB |
| Chunk del visor 3D | inexistente | 9,84 kB |
| Chunk de experimentos 2D | inexistente | 5,75 kB |
| Chunk de galería de cinemáticas | inexistente | 4,64 kB |
| Chunk del reproductor de destinos | inexistente | 0,81 kB |

Vite reorganizó módulos compartidos en otros chunks (`SkeletonUtils`, `LaunchCloudLayers`, `language`), por lo que la reducción del chunk principal **no** significa una reducción equivalente del total descargado. Los laboratorios solo se importan al abrir la ficha. El mundo pasa a render bajo demanda mientras se ve el atlas, y el visor aislado solo renderiza continuamente durante un clip reproducido. La modalidad de calidad ligera fija DPR 1 y evita el mapa de sombras del visor.

No se obtuvo una medición reproducible de FPS, memoria GPU o tiempo de carga antes y después bajo el mismo recorrido y dispositivo. No se declara una mejora ni ausencia cuantificada de regresión. Queda pendiente una sesión de perfilado con WebGL en hardware objetivo, incluyendo apertura y cierre repetidos de fichas y navegación entre mundos. La compilación sigue mostrando el aviso preexistente de chunks mayores a 500 kB.
