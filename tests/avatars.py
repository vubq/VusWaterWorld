"""Exercise the game rig in WebGL2. --export writes the bases, sample outfits and contact sheets."""
import base64
from os import environ
from pathlib import Path
from subprocess import run
from sys import argv
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    bundle = Path(tmp) / 'avatar.js'
    run([ROOT / 'node_modules/.bin/rolldown', 'tests/avatars.ts', '--format', 'iife',
         '--file', bundle], cwd=ROOT, check=True)
    flags = environ.get('CHROME_FLAGS', '--enable-unsafe-swiftshader --use-angle=swiftshader')
    browser = pw.chromium.launch(executable_path=environ.get('CHROME_PATH'), args=flags.split())
    page = browser.new_page()
    page.on('console', lambda msg: print(msg.text[:200]))
    page.add_script_tag(path=bundle)
    results = page.evaluate('window.verifyAvatars()')
    if '--export' in argv:
        assets = ROOT / 'assets/characters'
        assets.mkdir(parents=True, exist_ok=True)
        (assets / 'outfits').mkdir(exist_ok=True)
        for name, data in results.items():
            (assets / name).write_bytes(base64.b64decode(data))
    browser.close()
    print('Avatar poses, weights, outfits and male/female GLB round trips passed')
