const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { contributes } = require('../package.json');

const root = path.resolve(__dirname, '..');

test('the .xgo extension and the published export use the same XGo grammar', () => {
  const language = contributes.languages.find(entry => entry.extensions?.includes('.xgo'));
  assert.equal(language?.id, 'xgo');
  const entry = contributes.grammars.find(grammar => grammar.language === language.id);
  assert.equal(entry?.path, './syntaxes/xgo.tmLanguage.json');
  assert.equal(entry.scopeName, 'source.xgo');
  const canonical = fs.readFileSync(path.join(root, entry.path));
  const exported = fs.readFileSync(path.join(root, 'export/generated.tmLanguage.json'));
  assert.equal(JSON.parse(canonical).scopeName, entry.scopeName);
  assert.ok(exported.equals(canonical), 'Run npm run build to refresh the export');
});

test('XGo accepts hash folding markers alongside the Go comment markers', () => {
  for (const id of ['go', 'xgo']) {
    const language = contributes.languages.find(entry => entry.id === id);
    const config = require(path.join(root, language.configuration));
    const start = new RegExp(config.folding.markers.start);
    const end = new RegExp(config.folding.markers.end);
    assert.match('// region', start);
    assert.match('// #endregion', end);
    assert.equal(start.test('  #region name'), id === 'xgo');
    assert.equal(end.test('# endregion'), id === 'xgo');
    assert.doesNotMatch('#regional', start);
  }
});
