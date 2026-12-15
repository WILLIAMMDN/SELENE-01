"""Capture the current SELENE-01 WebGL canvas for the 3-minute film."""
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

def take(world, takes):
    b = cg.Browser(f'http://127.0.0.1:5173/?world={world}')
    try:
        time.sleep(2)
        b.click('.crew-start')
        time.sleep(13)
        b.js("document.querySelector('.story-close')?.click()")
        time.sleep(1)
        print('canvas', world, b.js("[document.querySelector('canvas')?.width, document.querySelector('canvas')?.height]"), flush=True)
        print('shot', b.shot(world), flush=True)
        for name, duration, movement in takes:
            b.start_media()
            if movement:
                b.key('ShiftLeft','Shift',True)
                b.key(movement[0],movement[1],True)
            time.sleep(duration)
            if movement:
                b.key(movement[0],movement[1],False)
                b.key('ShiftLeft','Shift',False)
            b.stop_media(name)
            time.sleep(1)
    finally:
        b.close()

if __name__ == '__main__':
    take('earth', [('earth_run_1', 14, ('KeyW','w')), ('earth_turn_1', 11, ('KeyD','d')), ('earth_run_2', 14, ('KeyW','w'))])
    take('moon', [('moon_run_1', 14, ('KeyW','w')), ('moon_turn_1', 11, ('KeyD','d')), ('moon_run_2', 14, ('KeyW','w'))])
    take('mars', [('mars_run_1', 14, ('KeyW','w')), ('mars_turn_1', 11, ('KeyD','d')), ('mars_run_2', 14, ('KeyW','w'))])
