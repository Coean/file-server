const path = require('path');
const fs = require('fs');

/**
 * Returns a non-conflicting absolute destination path.
 * If `basename` already exists in `filesDir`, appends -1, -2, … before the extension.
 */
function resolveDestPath(filesDir, originalName) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  let candidate = path.join(filesDir, originalName);
  let counter = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(filesDir, `${base}-${counter}${ext}`);
    counter++;
  }
  return candidate;
}

module.exports = { resolveDestPath };
