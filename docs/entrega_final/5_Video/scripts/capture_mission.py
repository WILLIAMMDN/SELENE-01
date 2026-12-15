"""Record clean WebGL-only gameplay clips of Hangar, Pad, Orbit, Moon Base & Rover from 3d18905."""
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


def smooth_orbit(b, x0, y0, x1, y1, total_sec, steps=45):
    b.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x0, "y": y0, "button": "left", "buttons": 1, "clickCount": 1})
    dt = total_sec / steps
    for i in range(1, steps + 1):
        f = i / steps
        b.call("Input.dispatchMouseEvent", {
            "type": "mouseMoved",
            "x": round(x0 + (x1 - x0) * f),
            "y": round(y0 + (y1 - y0) * f),
            "button": "left",
            "buttons": 1,
        })
        time.sleep(dt)
    b.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x1, "y": y1, "button": "left", "buttons": 0, "clickCount": 1})


def capture_campaign_flow():
    b = cg.Browser('http://127.0.0.1:5173/?stage=briefing')
    try:
        b.wait_for("!!document.querySelector('.crew-start')", timeout=40)
        time.sleep(1.5)
        b.click('.crew-start')
        b.wait_for("!!document.querySelector('.briefing-objectives button')", timeout=40)
        time.sleep(2.0)
        b.js(
            "document.head.insertAdjacentHTML('beforeend',"
            + repr("<style id='gameplay-capture'>" + cg.FULL_SCREEN_CSS + "</style>")
            + ")"
        )
        time.sleep(1.0)
        b.js("document.querySelectorAll('.briefing-objectives button')[0]?.click()")
        time.sleep(0.3)
        b.js("document.querySelector('.campaign-panel .action-primary')?.click()")
        b.wait_for("document.querySelectorAll('.assembly-parts button').length >= 12", timeout=30)
        time.sleep(1.5)
        print('hangar canvas:', b.js("[document.querySelector('canvas')?.width, document.querySelector('canvas')?.height]"), flush=True)

        # 1. Hangar piece-by-piece build (12 s)
        b.start_media()
        # 1:connectors, 4:cabin, 5:engine, 7:fuelSmall, 8:energy, 10:rcs, 11:solar, 3:habitat, 9:oxygen, 12:antenna
        order = [1, 4, 5, 7, 8, 10, 11, 3, 9, 12]
        b.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": 860, "y": 420, "button": "left", "buttons": 1, "clickCount": 1})
        for idx_step, part_idx in enumerate(order):
            b.js(f"document.querySelectorAll('.assembly-parts button')[{part_idx}]?.click()")
            for sub in range(6):
                prog = (idx_step * 6 + sub + 1) / (len(order) * 6)
                b.call("Input.dispatchMouseEvent", {
                    "type": "mouseMoved",
                    "x": round(860 - 460 * prog),
                    "y": round(420 - 30 * (0.5 - abs(prog - 0.5))),
                    "button": "left",
                    "buttons": 1,
                })
                time.sleep(0.18)
        b.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": 400, "y": 405, "button": "left", "buttons": 0, "clickCount": 1})
        b.stop_media('hangar_build')
        b.shot('hangar-build')

        # 2. Hangar exploded & re-coupled view (8 s)
        b.start_media()
        b.js("document.querySelector('.odyssey-assembly input[type=checkbox]')?.click()")
        smooth_orbit(b, 820, 410, 560, 390, 4.0, steps=30)
        b.js("document.querySelector('.odyssey-assembly input[type=checkbox]')?.click()")
        smooth_orbit(b, 560, 390, 340, 410, 4.0, steps=30)
        b.stop_media('hangar_exploded')
        b.shot('hangar-exploded')

        # 3. Launch pad inspection (6 s)
        b.js("document.querySelectorAll('.stage-nav button')[2]?.click()")
        b.wait_for("!!document.querySelector('.app-shell.stage-launch')", timeout=20)
        time.sleep(1.5)
        b.start_media()
        smooth_orbit(b, 850, 400, 550, 380, 6.0, steps=45)
        b.stop_media('hangar_orbit_pad')
        b.shot('hangar-pad')

        # 4. Enter Lunar Orbit Operations cleanly (12 s)
        b.js("document.querySelector('.campaign-panel .action-primary')?.click()")
        time.sleep(2.0)
        # Skip Launch cinematic -> Lunar arrival film -> Operations
        b.key('Escape', 'Escape', True)
        b.key('Escape', 'Escape', False)
        time.sleep(1.5)
        b.key('Escape', 'Escape', True)
        b.key('Escape', 'Escape', False)
        b.wait_for("!!document.querySelector('.app-shell.stage-operations')", timeout=25)
        time.sleep(2.0)
        b.start_media()
        smooth_orbit(b, 880, 410, 400, 370, 12.0, steps=90)
        b.stop_media('orbit_ops')
        b.shot('orbit-ops')
    finally:
        b.close()


def capture_moon_rover_and_base():
    # Drive Lunar Rover across Moon surface
    b = cg.Browser('http://127.0.0.1:5173/?world=moon')
    try:
        b.wait_for("!!document.querySelector('.crew-start')", timeout=40)
        time.sleep(1.5)
        b.click('.crew-start')
        time.sleep(13.0)
        b.js("document.querySelector('.story-close')?.click()")
        time.sleep(1.0)
        # Walk slightly toward rover at [53, 63] from [57, 66]
        b.key('KeyA', 'a', True)
        b.key('KeyW', 'w', True)
        time.sleep(1.1)
        b.key('KeyA', 'a', False)
        b.key('KeyW', 'w', False)
        time.sleep(0.4)
        # Board rover with KeyE
        b.key('KeyE', 'e', True)
        b.key('KeyE', 'e', False)
        time.sleep(0.8)
        b.shot('moon-rover-boarded')
        b.start_media()
        b.key('KeyW', 'w', True)
        time.sleep(4.5)
        b.key('KeyD', 'd', True)
        time.sleep(2.5)
        b.key('KeyD', 'd', False)
        time.sleep(2.5)
        b.key('KeyA', 'a', True)
        time.sleep(2.5)
        b.key('KeyA', 'a', False)
        b.key('KeyW', 'w', False)
        b.stop_media('moon_rover')
        b.shot('moon-rover-end')
    finally:
        b.close()

    # Lunar Base (ODYSSEY HAB-L01 / LAB-L01) walkaround
    b = cg.Browser('http://127.0.0.1:5173/?world=moon&graphicsVisit=hangar')
    try:
        b.wait_for("!!document.querySelector('.crew-start')", timeout=40)
        time.sleep(1.5)
        b.click('.crew-start')
        time.sleep(13.0)
        b.js("document.querySelector('.story-close')?.click()")
        time.sleep(1.0)
        b.shot('moon-base-start')
        b.start_media()
        b.key('KeyA', 'a', True)
        time.sleep(3.0)
        b.key('KeyA', 'a', False)
        b.key('KeyW', 'w', True)
        time.sleep(5.0)
        b.key('KeyW', 'w', False)
        b.key('KeyD', 'd', True)
        time.sleep(3.0)
        b.key('KeyD', 'd', False)
        b.stop_media('moon_base')
        b.shot('moon-base-end')
    finally:
        b.close()


if __name__ == '__main__':
    capture_campaign_flow()
    capture_moon_rover_and_base()
