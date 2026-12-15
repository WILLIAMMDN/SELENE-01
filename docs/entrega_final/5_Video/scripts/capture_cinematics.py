"""Record SELENE's full-screen cinematics from the current repository."""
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

for shot, duration in [('earth', 10), ('mars', 10), ('moon', 11), ('launch', 38)]:
    b = cg.Browser(f'http://127.0.0.1:5173/?preview=launch&shot={shot}&autoplay=1')
    try:
        b.wait_for("!!document.querySelector('canvas')", timeout=60)
        time.sleep(.5)
        print('shot', shot, b.shot('cinema-'+shot), flush=True)
        b.start_media()
        time.sleep(duration)
        b.stop_media('cinema_'+shot)
    finally:
        b.close()
