"""Record actual WebGL gameplay without the game's paper UI, using Chrome CDP."""

import base64
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen

import websocket

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

OUT = Path(__file__).resolve().parent / "gameplay_raw"
OUT.mkdir(exist_ok=True)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PORT = 9224


class Browser:
    def __init__(self, url="http://127.0.0.1:5173/?stage=briefing"):
        self.profile = tempfile.TemporaryDirectory(prefix="selene-gameplay-", ignore_cleanup_errors=True)
        self.proc = subprocess.Popen(
            [
                CHROME,
                "--headless=new",
                "--no-sandbox",
                "--enable-webgl",
                "--use-gl=angle",
                "--use-angle=d3d11",
                "--ignore-gpu-blocklist",
                "--remote-allow-origins=*",
                f"--remote-debugging-port={PORT}",
                f"--user-data-dir={self.profile.name}",
                "--hide-scrollbars",
                "--window-size=1280,720",
                url,
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
        )
        for _ in range(100):
            try:
                target = next(
                    t for t in json.load(urlopen(f"http://127.0.0.1:{PORT}/json")) if t["type"] == "page"
                )
                self.ws = websocket.create_connection(target["webSocketDebuggerUrl"], timeout=30)
                self.ident = 0
                self.call("Page.enable")
                self.call("Runtime.enable")
                self.call(
                    "Emulation.setDeviceMetricsOverride",
                    {"width": 1280, "height": 720, "deviceScaleFactor": 1, "mobile": False},
                )
                return
            except Exception:
                time.sleep(0.2)
        raise RuntimeError("Chrome CDP unavailable")

    def send(self, method, params=None):
        self.ident += 1
        self.ws.send(json.dumps({"id": self.ident, "method": method, "params": params or {}}))
        return self.ident

    def call(self, method, params=None):
        ident = self.send(method, params)
        while True:
            message = json.loads(self.ws.recv())
            if message.get("id") == ident:
                if "error" in message:
                    raise RuntimeError(message["error"])
                return message.get("result", {})

    def js(self, expression):
        result = self.call(
            "Runtime.evaluate",
            {"expression": expression, "returnByValue": True, "awaitPromise": True},
        )
        if "exceptionDetails" in result:
            raise RuntimeError(result["exceptionDetails"])
        return result.get("result", {}).get("value")

    def click(self, selector, label=""):
        value = self.js(
            "(() => { let a=[...document.querySelectorAll(" + json.dumps(selector) + ")];"
            "let e=a.find(x=>!x.disabled && x.textContent.includes(" + json.dumps(label) + "));"
            "if(!e)return 'MISSING';e.click();return e.textContent.trim().slice(0,70)})()"
        )
        print("click", value, flush=True)
        if value == "MISSING":
            raise RuntimeError(f"Missing {selector}: {label}")
        time.sleep(0.25)

    def key(self, code, key, down):
        self.call(
            "Input.dispatchKeyEvent",
            {"type": "keyDown" if down else "keyUp", "code": code, "key": key},
        )

    def drag(self, from_x, from_y, to_x, to_y, steps=18):
        self.call(
            "Input.dispatchMouseEvent",
            {"type": "mousePressed", "x": from_x, "y": from_y, "button": "left", "buttons": 1, "clickCount": 1},
        )
        for step in range(1, steps + 1):
            fraction = step / steps
            self.call(
                "Input.dispatchMouseEvent",
                {
                    "type": "mouseMoved",
                    "x": round(from_x + (to_x - from_x) * fraction),
                    "y": round(from_y + (to_y - from_y) * fraction),
                    "button": "left",
                    "buttons": 1,
                },
            )
            time.sleep(0.08)
        self.call(
            "Input.dispatchMouseEvent",
            {"type": "mouseReleased", "x": to_x, "y": to_y, "button": "left", "buttons": 0, "clickCount": 1},
        )

    def shot(self, name):
        data = self.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})["data"]
        path = OUT.parent / f"check-{name}.png"
        path.write_bytes(base64.b64decode(data))
        return path

    def start_media(self):
        self.js(
            "window.__recParts=[];window.__stream=document.querySelector('canvas').captureStream(0);"
            "window.__track=window.__stream.getVideoTracks()[0];"
            "window.__pump=setInterval(()=>window.__track.requestFrame(),33);"
            "window.__rec=new MediaRecorder(window.__stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:5000000});"
            "window.__rec.ondataavailable=e=>window.__recParts.push(e.data);window.__rec.start(500)"
        )
        self.media_start = time.monotonic()

    def stop_media(self, name):
        result = self.js(
            "new Promise(resolve=>{clearInterval(window.__pump);"
            "window.__rec.onstop=()=>{const blob=new Blob(window.__recParts,{type:'video/webm'});"
            "const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob)};"
            "window.__rec.stop()})"
        )
        path = OUT.parent / f"gameplay-{name}.webm"
        path.write_bytes(base64.b64decode(result.split(",", 1)[1]))
        print("media", name, round(time.monotonic() - self.media_start, 1), "s", path.stat().st_size, flush=True)
        return path

    def wait_for(self, expression, timeout=80):
        start = time.monotonic()
        while time.monotonic() - start < timeout:
            if self.js(expression):
                return
            time.sleep(0.5)
        raise TimeoutError(expression)

    def record(self, name, seconds, on_frame=None):
        folder = OUT / name
        folder.mkdir(exist_ok=True)
        self.call(
            "Page.startScreencast",
            {"format": "jpeg", "quality": 88, "maxWidth": 1280, "maxHeight": 720, "everyNthFrame": 1},
        )
        begin = time.monotonic()
        count = 0
        self.ws.settimeout(3)
        while time.monotonic() - begin < seconds:
            try:
                message = json.loads(self.ws.recv())
            except websocket.WebSocketTimeoutException:
                continue
            if message.get("method") != "Page.screencastFrame":
                continue
            params = message["params"]
            (folder / f"{count:04d}.jpg").write_bytes(base64.b64decode(params["data"]))
            self.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]})
            count += 1
            if on_frame:
                on_frame(count, time.monotonic() - begin)
        self.call("Page.stopScreencast")
        print("record", name, count, "frames", flush=True)
        return count

    def close(self):
        self.ws.close()
        self.proc.terminate()
        try:
            self.proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            self.proc.kill()
        self.profile.cleanup()


FULL_SCREEN_CSS = r"""
body { margin: 0 !important; overflow: hidden !important; }
.app-shell { max-width: none !important; }
.app-shell .topbar, .app-shell .stage-nav, .app-shell .campaign-panel,
.app-shell .engineering-panel, .app-shell .exploration-story, .app-shell footer,
.app-shell .world-overlay, .app-shell .world-help, .app-shell .orbi, .character-actions,
.app-shell .selene-cutscene { display: none !important; }
.app-shell .game-layout { display: block !important; min-height: 100vh !important; }
.app-shell .world-column, .app-shell .world-frame { width: 100vw !important;
  height: 100vh !important; min-height: 100vh !important; }
.app-shell canvas { width: 100vw !important; height: 100vh !important; }
"""


def main():
    browser = Browser()
    try:
        time.sleep(2)
        browser.click(".crew-start")
        time.sleep(10)
        browser.js(
            "document.head.insertAdjacentHTML('beforeend',"
            + json.dumps("<style id='gameplay-capture'>" + FULL_SCREEN_CSS + "</style>")
            + ")"
        )
        time.sleep(2)
        print(browser.shot("campus"), flush=True)
        browser.start_media()
        browser.key("KeyW", "w", True)
        browser.key("ShiftLeft", "Shift", True)
        time.sleep(5)
        browser.key("KeyW", "w", False)
        browser.key("ShiftLeft", "Shift", False)
        browser.stop_media("01_campus")

        browser.click(".briefing-objectives button", "Cartografía del polo")
        browser.click(".campaign-panel .action-primary", "Diseñar la nave")
        time.sleep(2)
        browser.start_media()
        for part in (
            "Conectores modulares",
            "Cabina de mando",
            "Motor principal",
            "Dos depósitos pequeños",
            "Módulo de energía",
            "Cuatro propulsores RCS",
            "Dos paneles solares",
        ):
            browser.click(".assembly-parts button", part)
        browser.drag(820, 410, 520, 420, 25)
        time.sleep(max(0, 6 - (time.monotonic() - browser.media_start)))
        browser.stop_media("02_construccion")

        browser.click(".stage-nav button", "Revisa y lanza")
        time.sleep(2)
        browser.start_media()
        browser.drag(810, 410, 650, 420, 20)
        time.sleep(max(0, 3 - (time.monotonic() - browser.media_start)))
        browser.stop_media("03_plataforma")

        browser.click(".campaign-panel .action-primary", "Simular lanzamiento")
        browser.wait_for("Number(document.querySelector('.selene-cutscene-progress')?.getAttribute('aria-valuenow') ?? 0) >= 40")
        browser.start_media()
        time.sleep(6)
        browser.stop_media("04_despegue")
        browser.wait_for("Number(document.querySelector('.selene-cutscene-progress')?.getAttribute('aria-valuenow') ?? 0) >= 73")
        browser.start_media()
        time.sleep(5)
        browser.stop_media("05_separacion")

        browser.wait_for("!!document.querySelector('.app-shell.stage-operations')")
        time.sleep(2)
        browser.start_media()
        browser.drag(820, 410, 550, 400, 25)
        time.sleep(max(0, 5 - (time.monotonic() - browser.media_start)))
        browser.stop_media("06_orbita")
    finally:
        browser.close()


if __name__ == "__main__":
    main()
