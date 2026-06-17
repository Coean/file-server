const fs = require('fs');
const path = require('path');

/**
 * Returns an array of { name, url, size } objects for all files in filesDir
 * (including subdirectories), sorted alphabetically. `baseUrl` should have no
 * trailing slash.
 */
function listFiles(filesDir, baseUrl) {
  const results = [];

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const absPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(absPath);
        continue;
      }
      if (!entry.isFile() || entry.name === '.gitkeep') {
        continue;
      }

      const relativePath = path.relative(filesDir, absPath).split(path.sep).join('/');
      const encodedPath = relativePath.split('/').map(encodeURIComponent).join('/');
      const stat = fs.statSync(absPath);
      results.push({
        name: relativePath,
        url: `${baseUrl}/files/${encodedPath}`,
        size: stat.size,
      });
    }
  }

  walk(filesDir);

  return results
    .sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = { listFiles };
