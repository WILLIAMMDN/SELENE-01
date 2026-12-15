# Reproducción del Video de Presentación (3 minutos) — SELENE-01

Este paquete contiene todo el material, los guiones, los audios, las capturas WebGL (sin interfaz de navegador) y los scripts necesarios para reproducir o re-editar el video final `SELENE-01-Presentacion-3min.mp4` (`1920x1080`, `30 fps`, `180 s`, voz en español `es-PE-AlexNeural`, música original y subtítulos en inglés).

## Archivos incluidos
- `SELENE-01-Presentacion-3min.mp4`: Video final listo para presentar.
- `SELENE-01-Presentacion-3min-English.srt`: Subtítulos en inglés con marcas de tiempo.
- `SELENE-01-Presentacion-3min-Guion-Espanol.txt`: Guion completo de la locución en español.
- `captions_en.ass`: Estilo cinematográfico de subtítulos y tarjetas de título `SELENE — 01`.
- `make_voice.py` + `voice/`: Generación de los 18 fragmentos de locución con `edge-tts` (`es-PE-AlexNeural`).
- `make_score.py` + `score.wav`: Generación procedural de la banda sonora estéreo de 180 s.
- `capture_gameplay.py`, `capture_selene.py`, `capture_cinematics.py`, `capture_graphics.py`, `capture_mission.py`: Scripts de captura automática en Chrome CDP directamente desde `<canvas>` WebGL (sin paneles ni HUD).
- `render_3min.py`: Script de montaje, mezcla con *sidechain ducking*, normalización (`-16 LUFS`) y renderizado final en `ffmpeg`.

## Requisitos de entorno (Python 3.11+)
```powershell
pip install edge-tts imageio-ffmpeg numpy websocket-client pillow
```

## 1. Re-renderizar el video final usando las capturas y audios ya incluidos
```powershell
python render_3min.py
```
Si quieres regenerar también la banda sonora o la voz en español antes de renderizar:
```powershell
python make_voice.py
python make_score.py
python render_3min.py
```

## 2. Re-capturar las escenas 3D desde el repositorio (commit `3d18905`)
1. Clonar e iniciar el servidor local en `selene-source`:
   ```powershell
   git clone https://github.com/WILLIAMMDN/SELENE-01.git selene-source
   cd selene-source
   npm ci
   npm run dev -- --host 127.0.0.1
   ```
2. En otra terminal (con el servidor activo en `http://127.0.0.1:5173`):
   ```powershell
   python capture_selene.py
   python capture_cinematics.py
   python capture_graphics.py
   python capture_mission.py
   python render_3min.py
   ```
