const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const compiled = ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '../src/common/utils/slug.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const context = { exports: {} };
vm.runInNewContext(compiled, context);
const slug = context.exports;

for (const [kind, find, get] of [
  ['branch', slug.findBranchBySlugOrId, slug.getBranchSlug],
  ['package', slug.findServicePackageBySlugOrId, slug.getServicePackageSlug],
  ['doctor', slug.findDoctorBySlugOrId, slug.getDoctorSlug],
]) {
  test(`${kind}: numeric API IDs resolve from booking URLs and produce string fallbacks`, () => {
    const item = { id: 12 };
    assert.equal(find([item], '12'), item);
    assert.equal(find([item], 'unknown'), null);
    assert.equal(get(item), '12');
    assert.equal(find(null, '12'), null);
    assert.equal(find([item], ''), null);
  });

  test(`${kind}: slug and legacy string ID links still resolve`, () => {
    const item = { id: 12, slug: 'co-so-trung-tam' };
    assert.equal(find([item], ' CO-SO-TRUNG-TAM '), item);
    const legacy = { id: 'Old-UUID' };
    assert.equal(find([legacy], 'old-uuid'), legacy);
  });
}
