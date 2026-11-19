const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function bookingHarness(query, props) {
  const cells = [], pending = [], modules = new Map();
  let cursor = 0, changed = true;
  const params = new URLSearchParams(query);
  const same = (before, after) => before && before.length === after.length && after.every((value, i) => Object.is(value, before[i]));
  const react = {
    useState(initial) {
      const index = cursor++;
      if (!cells[index]) cells[index] = { value: initial };
      return [cells[index].value, value => {
        const next = typeof value === 'function' ? value(cells[index].value) : value;
        if (!Object.is(next, cells[index].value)) { cells[index].value = next; changed = true; }
      }];
    },
    useMemo(fn, deps) {
      const index = cursor++;
      if (!same(cells[index]?.deps, deps)) cells[index] = { deps, value: fn() };
      return cells[index].value;
    },
    useEffect(fn, deps) {
      const index = cursor++;
      if (!same(cells[index]?.deps, deps)) { cells[index] = { deps }; pending.push(fn); }
    },
  };
  function load(filename) {
    if (modules.has(filename)) return modules.get(filename);
    const exports = {};
    modules.set(filename, exports);
    const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    vm.runInNewContext(compiled, { exports, URLSearchParams, require(name) {
      if (name === 'react') return react;
      if (name === 'next/navigation') return { useSearchParams: () => params };
      if (name === 'lucide-react') return {};
      const resolved = name.startsWith('@/')
        ? path.join(__dirname, '../src', name.slice(2) + '.ts')
        : path.resolve(path.dirname(filename), name + '.ts');
      return load(resolved);
    } }, { filename });
    return exports;
  }
  const { useBookingSelection } = load(path.join(__dirname, '../src/modules/client/booking/hooks/useBookingSelection.ts'));
  return { load, render() {
    changed = true;
    let result;
    for (let i = 0; changed && i < 30; i++) {
      changed = false; cursor = 0;
      result = useBookingSelection(props);
      while (pending.length) pending.shift()();
    }
    assert.equal(changed, false, 'prefill should settle without an effect loop');
    return result;
  } };
}

function catalog(id = value => value) {
  return {
    directory: { branches: [{ id: id(3), name: 'Cơ sở Đông' }], specialties: [{ id: 2, name: 'Nội tổng quát' }] },
    doctors: [],
    services: [{ id: id(12), code: 'NOI', slug: 'kham-noi', specialtyId: 2, branches: [{ id: id(3) }] }],
    healthPackages: [{ id: id(21), code: 'HEALTH', slug: 'tong-quat', branches: [{ id: id(3) }] }],
    setError() {},
  };
}

for (const [kind, id] of [['numeric API IDs', value => value], ['legacy string IDs', String]]) {
  test(`chatbot specialty link prefills branch, specialty and service with ${kind}`, () => {
    const result = bookingHarness('type=specialty&branch=3&specialty=2&service=12', catalog(id)).render();
    assert.equal(result.selectedBranchId, '3');
    assert.equal(result.selectedSpecialtyId, '2');
    assert.equal(String(result.specialtyService?.id), '12');
    assert.equal(result.specialtyServices.length, 1);
  });
  test(`chatbot health package link prefills package and inferred branch with ${kind}`, () => {
    const result = bookingHarness('type=health-package&package=21', catalog(id)).render();
    assert.equal(String(result.healthPackage?.id), '21');
    assert.equal(result.healthPackageBranchId, '3');
    assert.equal(result.selectedBranchId, '3');
    assert.equal(result.facilityPackages.length, 1);
  });
}

test('slug links still prefill and a package from a different branch is not selected', () => {
  const props = catalog();
  assert.equal(bookingHarness('type=specialty&branch=3&specialty=2&service=kham-noi', props).render().specialtyService?.id, 12);
  props.directory.branches.push({ id: 4, name: 'Cơ sở khác' });
  const result = bookingHarness('type=specialty&branch=4&specialty=2&service=12', props).render();
  assert.equal(result.selectedBranchId, '4');
  assert.equal(result.specialtyService, null);
});

test('prefill waits for the catalog to load and retains the numeric branch selection', () => {
  const props = { directory: { branches: [], specialties: [] }, doctors: [], services: [], healthPackages: [], setError() {} };
  const harness = bookingHarness('type=specialty&branch=3&specialty=2&service=12', props);
  assert.equal(harness.render().specialtyService, null);
  Object.assign(props, catalog());
  const result = harness.render();
  assert.equal(result.selectedBranchId, '3');
  assert.equal(result.specialtyService?.id, 12);
});

test('chatbot proposed appointment slot matches a numeric API slot ID', () => {
  const harness = bookingHarness('', catalog());
  const { bookingSelectionHref, findAvailableBookingSlot } = harness.load(path.join(__dirname, '../src/modules/client/booking/utils/bookingHelpers.ts'));
  const query = new URL(bookingSelectionHref({ bookingMethodCode: 'SPECIALTY_EXAM', branchId: 3, specialtyId: 2,
    servicePackageId: 12, doctorId: 'doctor-uuid', slotId: 42, date: '2026-11-20', startTime: '08:00' }), 'https://clinic.test').searchParams;
  const slot = { startTime: '08:00', isAvailable: true, availableDoctors: [{ id: 'doctor-uuid', slotId: 42, remainingSlots: 1 }] };
  assert.equal(findAvailableBookingSlot([slot], query.get('time'), query.get('doctor'), query.get('slotId'))?.slot, slot);
  slot.availableDoctors[0].remainingSlots = 0;
  assert.equal(findAvailableBookingSlot([slot], '08:00', 'doctor-uuid', '42'), null);
});
