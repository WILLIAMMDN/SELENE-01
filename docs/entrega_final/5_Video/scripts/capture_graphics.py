"""Capture smooth 30fps WebGL canvases of SELENE's 3D Graphics Atlas (no UI)."""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(1, r'C:\Users\MEDINA\Documents\Codex\2026-11-15\re\outputs\selene-video-30s')
import capture_gameplay as cg

base = Path(__file__).resolve().parent / 'capture'
base.mkdir(exist_ok=True)
cg.OUT = base / 'gameplay_raw'
cg.OUT.mkdir(exist_ok=True)


def open_view(mode):
    b = cg.Browser(f'http://127.0.0.1:5173/?graphics=1&technique={mode}')
    b.wait_for("!!document.querySelector('.graphics-canvas canvas')", timeout=75)
    b.js(
        "document.head.insertAdjacentHTML('beforeend',"
        "`<style>.graphics-canvas{position:fixed!important;inset:0!important;"
        "width:100vw!important;height:100vh!important;z-index:9999!important}"
        ".graphics-lab{padding:0!important}</style>`)"
    )
    time.sleep(2.2)
    print('view', mode, b.js("[document.querySelector('canvas')?.width,document.querySelector('canvas')?.height]"), flush=True)
    return b


def start_slider_anim(b, js_step_body):
    b.js(
        "(() => {"
        "clearInterval(window.__animTimer);"
        "window.__setRange = (idx, val) => {"
        "  const el = document.querySelectorAll('.graphics-controls input[type=range]')[idx];"
        "  if (!el) return;"
        "  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;"
        "  setter.call(el, String(val));"
        "  el.dispatchEvent(new Event('input', {bubbles: true}));"
        "  el.dispatchEvent(new Event('change', {bubbles: true}));"
        "};"
        "const t0 = performance.now();"
        "window.__animTimer = setInterval(() => {"
        "  const t = (performance.now() - t0) / 1000;"
        + js_step_body +
        "}, 33);"
        "})()"
    )


def stop_slider_anim(b):
    b.js("clearInterval(window.__animTimer);")


def capture_mesh():
    b = open_view('mesh')
    try:
        modes = [
            ('mesh_solid', 0, -45, 45, 5.0),
            ('mesh_edges', 1, 45, 135, 5.0),
            ('mesh_vertices', 2, -135, -45, 5.0),
            ('mesh_normals', 3, -60, 60, 5.5),
        ]
        for name, btn_idx, a0, a1, dur in modes:
            b.js(f"document.querySelectorAll('.graphics-controls button')[{btn_idx}]?.click()")
            time.sleep(0.4)
            start_slider_anim(b, f"const p = Math.min(1, t / {dur}); window.__setRange(0, Math.round({a0} + ({a1} - ({a0})) * p));")
            b.start_media()
            time.sleep(dur)
            b.stop_media(name)
            stop_slider_anim(b)
            b.shot(name)
            time.sleep(0.3)
    finally:
        b.close()


def capture_transform():
    b = open_view('transform')
    try:
        dur = 9.0
        # 0: X (-1.5..1.5), 1: Y (-1.5..1.5), 2: Z (-1.5..1.5), 3: Y rot (-180..180), 4: Scale (0.4..1.8)
        start_slider_anim(
            b,
            "const x = Math.sin(t * 1.1) * 1.05;"
            "const y = Math.sin(t * 1.6) * 0.35;"
            "const rot = Math.round(((t * 48) % 360) - 180);"
            "const sc = 1.0 + 0.38 * Math.sin(t * 1.4);"
            "window.__setRange(0, x.toFixed(1));"
            "window.__setRange(1, y.toFixed(1));"
            "window.__setRange(3, rot);"
            "window.__setRange(4, sc.toFixed(1));"
        )
        b.start_media()
        time.sleep(dur)
        b.stop_media('graphics_transform')
        stop_slider_anim(b)
        b.shot('graphics-transform')
    finally:
        b.close()


def capture_camera():
    b = open_view('camera')
    try:
        # 0: distance (3..10), 1: FOV (25..95), 2: yaw (-60..60), checkbox[0]: orthographic
        start_slider_anim(
            b,
            "const dist = 4.2 + 2.6 * (0.5 - 0.5 * Math.cos(t * 0.9));"
            "const fov = Math.round(35 + 48 * (0.5 - 0.5 * Math.cos(t * 1.1)));"
            "const yaw = Math.round(45 * Math.sin(t * 0.85));"
            "window.__setRange(0, dist.toFixed(1));"
            "window.__setRange(1, fov);"
            "window.__setRange(2, yaw);"
        )
        b.start_media()
        time.sleep(6.0)
        b.js("document.querySelector('.graphics-controls input[type=checkbox]')?.click()")
        time.sleep(3.0)
        b.stop_media('graphics_camera')
        stop_slider_anim(b)
        b.shot('graphics-camera-ortho')
    finally:
        b.close()


def capture_light():
    b = open_view('light')
    try:
        # 0: direction (-150..150), 1: intensity (0..5), 2: ambient (0..2)
        start_slider_anim(
            b,
            "const ang = Math.round(-135 + 270 * Math.min(1, t / 7.0));"
            "window.__setRange(0, ang);"
        )
        b.start_media()
        time.sleep(7.0)
        b.stop_media('graphics_light')
        stop_slider_anim(b)
        b.shot('graphics-light')
    finally:
        b.close()


def capture_animation():
    b = open_view('animation')
    try:
        clips = b.js("[...document.querySelectorAll('.graphics-controls select option')].map(o => o.value)")
        print('tars clips:', clips, flush=True)
        walk_clip = next((c for c in (clips or []) if 'walk' in c.lower() or 'run' in c.lower() or 'idle' not in c.lower()), None)
        if walk_clip:
            b.js(
                "(() => {"
                "const sel = document.querySelector('.graphics-controls select');"
                f"sel.value = {walk_clip!r};"
                "sel.dispatchEvent(new Event('change', {bubbles: true}));"
                "})()"
            )
            time.sleep(0.4)
        # Button index 1 is Show skeleton / Ver esqueleto
        b.js("document.querySelectorAll('.graphics-controls button')[1]?.click()")
        time.sleep(0.4)
        b.start_media()
        time.sleep(8.0)
        b.stop_media('graphics_tars_walk')
        b.shot('graphics-tars-walk')
    finally:
        b.close()


if __name__ == '__main__':
    capture_mesh()
    capture_transform()
    capture_camera()
    capture_light()
    capture_animation()
