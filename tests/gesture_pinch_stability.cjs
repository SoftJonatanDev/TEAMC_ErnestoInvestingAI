/* Legacy entrypoint: timed pinch was removed. Test absence of commands + stability. */
console.log('Timed pinch retired: running pointer stability and removal regressions.');
require('./pointing_thumb_only.cjs');
