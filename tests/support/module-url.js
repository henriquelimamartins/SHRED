// The address a module is loaded with inside the app, "?v=" included, read from a file that imports it. A test that imports
// a module under another "?v=" gets a second copy of it, and the number changes in every slice that touches the module.
const fs = require('fs');
const path = require('path');

function moduleUrl(file, importer) {
  const name = path.basename(file).replace('.', '\\.');
  const m = fs.readFileSync(path.join(__dirname, '..', '..', importer), 'utf8').match(new RegExp('/' + name + '(\\?v=\\d+)'));
  if (!m) throw new Error(importer + ' does not import ' + file);
  return '/' + file + m[1];
}
module.exports = {
  MUSIC: moduleUrl('js/logic/music.js', 'js/logic/spell.js'),
  SPELL: moduleUrl('js/logic/spell.js', 'js/views/improv.js'),
  EXPLORER: moduleUrl('js/views/explorer.js', 'js/render.js'),
  PIECES: moduleUrl('js/views/pieces.js', 'js/views/daily-side.js'),
};
