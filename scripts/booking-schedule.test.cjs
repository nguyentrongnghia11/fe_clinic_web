const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const compiled = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/modules/client/booking/hooks/useBookingSchedule.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const helperContext = { exports: {}, URLSearchParams, require: () => ({}) };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/modules/client/booking/utils/bookingHelpers.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, helperContext);
const doctor = (id, slotId, remainingSlots) => ({ doctorId: id, doctorName: id, slotId, remainingSlots, consultationFee: 200000 });
const group = (startTime, doctors) => ({
  startTime, endTime: startTime.slice(0, 3) + '30', period: 'MORNING',
  representativeSlotId: doctors[0].slotId, totalCapacity: 10, occupiedCount: 5,
  remainingSlots: doctors.reduce((sum, d) => sum + d.remainingSlots, 0),
  isFull: doctors.every(d => d.remainingSlots <= 0), doctors,
});
const groups = [
  group('08:00', [doctor('full', 'full-08', 0), doctor('a', 'a-08', 2), doctor('b', 'b-08', 3)]),
  group('09:00', [doctor('c', 'c-09', 1), doctor('b', 'b-09', 4), doctor('a', 'a-09', 0)]),
  group('10:00', [doctor('full', 'full-10', 0)]),
];
const settle = () => new Promise(setImmediate);
function harness(overrides = {}) {
  const values = [], dependencies = [], cleanups = [], effects = [], requests = [];
  let cursor = 0;
  const props = {
    bookingMethodCode: 'SPECIALTY_EXAM', isHealthPackage: false, isDoctorShiftBooking: false, choosesDoctor: false,
    doctor: null, specialtyService: { id: 'package' }, healthPackage: null,
    selectedBranchId: 'east', healthPackageBranchId: '', selectedSpecialtyId: '1',
    setError() {}, handleActionError() {},
    setDoctor(value) { props.doctor = value; }, ...overrides,
  };
  const react = {
    useState(initial) { const index = cursor++; if (!(index in values)) values[index] = initial; return [values[index], value => { values[index] = typeof value === 'function' ? value(values[index]) : value; }]; },
    useRef(initial) { const index = cursor++; return values[index] ||= { current: initial }; },
    useMemo(fn) { return fn(); },
    useEffect(fn, deps) {
      const index = cursor++;
      if (!dependencies[index] || deps.some((value, i) => !Object.is(value, dependencies[index][i]))) {
        dependencies[index] = deps;
        effects.push(() => { cleanups[index]?.(); cleanups[index] = fn(); });
      }
    },
  };
  const context = { exports: {}, require(name) {
    if (name === 'react') return react;
    if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams() };
    if (name === '../utils/bookingHelpers') return helperContext.exports;
    if (name === '../actions/booking.actions') return { getBookingSlotsAction: async args => {
      requests.push(args);
      return { success: true, data: { availableDates: ['2026-10-24', '2026-10-25'], slots: groups } };
    } };
    throw Error(name);
  } };
  vm.runInNewContext(compiled, context);
  return { props, requests, render() { cursor = 0; const result = context.exports.useBookingSchedule(props); while (effects.length) effects.shift()(); return result; } };
}
async function loaded(props) { const h = harness(props); h.render(); await settle(); h.render(); return h; }

test('only doctors with capacity are offered while group totals remain unchanged', async () => {
  const h = await loaded();
  const slot = h.render().slots[0];
  assert.deepEqual(Array.from(slot.availableDoctors, d => d.id), ['a', 'b']);
  assert.equal(slot.remainingCapacity, 5);
  assert.equal(slot.capacity, 10);
  assert.equal(slot.doctorSlotId, 'a-08');
  assert.equal(slot.doctor.id, 'a');
});

test('retaining the current doctor across times also switches to that doctors new slot', async () => {
  const h = await loaded({ doctor: { id: 'b', displayName: 'b' } });
  h.render().selectTimeSlot('08:00');
  assert.equal(h.render().selectedDoctorSlotId, 'b-08');
  h.render().selectTimeSlot('09:00');
  assert.equal(h.props.doctor.id, 'b');
  assert.equal(h.render().selectedDoctorSlotId, 'b-09');
  assert.equal(h.render().time, '09:00');
});

test('a doctor without places at the new time is replaced by an available doctor', async () => {
  const h = await loaded({ doctor: { id: 'a', displayName: 'a' } });
  h.render().selectTimeSlot('08:00');
  h.render().selectTimeSlot('09:00');
  assert.equal(h.props.doctor.id, 'c');
  assert.equal(h.render().selectedDoctorSlotId, 'c-09');
});

test('full or unknown times clear the selected slot instead of retaining an old reservation target', async () => {
  const h = await loaded();
  for (const time of ['10:00', '11:00']) {
    h.render().selectTimeSlot('08:00');
    h.render().selectTimeSlot(time);
    assert.equal(h.render().selectedDoctorSlotId, '');
    assert.equal(h.render().time, '');
    assert.equal(h.render().availableDoctors.length, 0);
  }
});

test('doctor and online flows retain the explicitly selected doctor', async () => {
  for (const code of ['CONSULTATION', 'ONLINE_CONSULTATION']) {
    const h = await loaded({ bookingMethodCode: code, choosesDoctor: true, isDoctorShiftBooking: true, doctor: { id: 'b', displayName: 'b' } });
    h.render().selectTimeSlot('09:00');
    assert.equal(h.props.doctor.id, 'b');
    assert.equal(h.render().selectedDoctorSlotId, 'b-09');
    assert.equal(h.requests[0].doctorId, 'b');
  }
});

test('changing date clears the prior slot and doctor choices', async () => {
  const h = await loaded();
  h.render().selectTimeSlot('08:00');
  h.render().chooseDate('2026-10-25');
  assert.equal(h.render().selectedDoctorSlotId, '');
  assert.equal(h.render().availableDoctors.length, 0);
  assert.equal(h.render().time, '');
  await settle();
});

test('availability is not fetched until both method and branch are known', () => {
  for (const props of [{ bookingMethodCode: undefined }, { selectedBranchId: '' }]) {
    const h = harness(props); h.render();
    assert.equal(h.requests.length, 0);
  }
});
