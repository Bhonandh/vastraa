const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');

function loadTypescript(file, imports = {}) {
  const source = fs.readFileSync(`${__dirname}/${file}`, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(`(function(require,module,exports){${compiled}\n})`)(name => imports[name], module, module.exports);
  return module.exports;
}

const matching = loadTypescript('matching.ts');

test('only confident unambiguous supported clothing labels produce a category', () => {
  assert.equal(matching.matchCategory([{ text: 'T-shirt', confidence: 0.9 }]), 'T-shirts');
  assert.equal(matching.matchCategory([{ text: 'jeans, trousers', confidence: 0.9 }]), 'Pants');
  assert.equal(matching.matchCategory([{ text: 'shirt', confidence: 0.59 }]), null);
  assert.equal(matching.matchCategory([{ text: 'clothing', confidence: 0.99 }]), null);
  assert.equal(matching.matchCategory([{ text: 'shirt', confidence: 0.9 }, { text: 'shoe', confidence: 0.9 }]), null);
});

test('brand must be a whole curated name and preserves OCR spelling and case', () => {
  assert.equal(matching.matchBrand(['MADE IN INDIA', 'New Balance 574']), 'New Balance');
  assert.equal(matching.matchBrand(['LEVI’S 501']), 'LEVI’S');
  assert.equal(matching.matchBrand(['notnike', 'nice clothing', 'SIZE XL']), null);
  assert.equal(matching.matchBrand(['耐nike克']), null);
});

function loadApi(platform, native) {
  return loadTypescript('index.ts', {
    expo: { requireOptionalNativeModule: () => native },
    'react-native': { Platform: { OS: platform } },
    './matching': matching,
  });
}

test('unsupported platforms and missing native modules return explicit warnings', async () => {
  for (const [platform, native] of [['web', null], ['ios', null]]) {
    const result = await loadApi(platform, native).analyzeClothingAsync('file:///image.jpg');
    assert.equal(result.cutoutUri, null);
    assert.equal(result.primaryColor, null);
    assert.equal(result.category, null);
    assert.equal(result.brand, null);
    assert.ok(result.warnings.length);
  }
});

test('independent native results survive another feature failure', async () => {
  const native = { analyzeAsync: async () => ({
    cutoutUri: null, primaryColor: null, labels: [{ text: 'shoe', confidence: 0.9 }],
    text: ['NIKE'], warnings: ['Segmentation unavailable'],
  }) };
  const result = await loadApi('android', native).analyzeClothingAsync('content://image');
  assert.equal(result.category, 'Shoes');
  assert.equal(result.brand, 'NIKE');
  assert.equal(result.cutoutUri, null);
  assert.equal(result.warnings[0], 'Segmentation unavailable');
});

test('native rejection degrades gracefully', async () => {
  const native = { analyzeAsync: async () => { throw Error('unavailable'); } };
  const result = await loadApi('ios', native).analyzeClothingAsync('file:///image');
  assert.equal(result.brand, null);
  assert.ok(result.warnings.length);
});
