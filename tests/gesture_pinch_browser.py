"""Legacy entrypoint: timed pinch was removed. Test current UI and migration."""
from pathlib import Path
import runpy
print('Timed pinch retired: checking current settings and removed commands.', flush=True)
runpy.run_path(str(Path(__file__).with_name('pointing_settings_browser.py')), run_name='__main__')
