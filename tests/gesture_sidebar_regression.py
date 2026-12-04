"""Legacy entrypoint: current sidebar navigation is thumb-only at 150 ms."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('thumb_sidebar_browser.py')), run_name='__main__')
