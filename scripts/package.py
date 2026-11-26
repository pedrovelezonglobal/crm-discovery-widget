"""Validate and package only production assets with Zoho's official CLI."""
from pathlib import Path
import os
import shutil
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parent.parent
zet = shutil.which('zet')
if not zet:
    raise SystemExit('Install the official CLI first: npm install -g zoho-extension-toolkit')
(root / '.packaging').mkdir(exist_ok=True)
(root / 'dist').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(prefix='onglobal-discovery-', dir=root / '.packaging') as temporary:
    build = Path(temporary)
    shutil.copytree(root / 'app', build / 'app', ignore=shutil.ignore_patterns('demo.html', 'demo.js', 'index.html', 'local.js', 'local-ui.js'))
    shutil.copy2(root / 'plugin-manifest.json', build / 'plugin-manifest.json')
    env = dict(os.environ, NO_UPDATE_NOTIFIER='1')
    subprocess.run([zet, 'validate'], cwd=build, env=env, check=True)
    subprocess.run([zet, 'pack'], cwd=build, env=env, check=True)
    archives = list((build / 'dist').glob('*.zip'))
    if len(archives) != 1:
        raise SystemExit('Expected one Zoho widget archive.')
    with zipfile.ZipFile(archives[0]) as archive:
        names = archive.namelist()
        if archive.testzip() is not None:
            raise SystemExit('Corrupt package.')
        if 'app/widget.html' not in names or any('demo' in name or 'local' in name or name.endswith('index.html') for name in names):
            raise SystemExit('Unexpected package structure or demo included.')
    target = root / 'dist' / 'onglobal-discovery-widget.zip'
    shutil.copy2(archives[0], target)
    print('Validated widget:', target)
    print('Index URL: /app/widget.html')
