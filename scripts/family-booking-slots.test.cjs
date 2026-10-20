const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/modules/client/booking/components/FamilyBookingView.tsx'), 'utf8');
const compiled = ts.transpileModule(source + '\nexport { MemberRow };', {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText;
const doctor = (id, remainingSlots) => ({ doctorId: id, doctorName: id, slotId: `slot-${id}`, remainingSlots, roomName: `room-${id}` });
const groups = [
  { startTime: '08:00', endTime: '08:30', remainingSlots: 15, isFull: false, doctors: [doctor('a', 10), doctor('b', 5), doctor('full', 0)] },
  { startTime: '09:00', endTime: '09:30', remainingSlots: 3, isFull: false, doctors: [doctor('c', 3)] },
];
const settle = () => new Promise(setImmediate);

function harness({ services = [{ id: 'package', price: 200000, bookingMethod: { code: 'SPECIALTY_EXAM' } }], fetchSlots } = {}) {
  const state = [], dependencies = [], cleanups = [], effects = [], requests = [];
  let cursor = 0;
  const props = {
    index: 1, specialties: [{ id: 1, name: 'Tim mạch' }], selectedBranchId: 'east', selectedDate: '2026-10-24',
    member: { profileId: 'patient', specialtyId: '1', serviceId: 'package', bookingMethodCode: 'SPECIALTY_EXAM', timeSlotId: '', timeSlotString: '', doctorId: '' },
    onUpdate(updates) { props.member = { ...props.member, ...updates }; },
  };
  const react = {
    useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value; }]; },
    useEffect(fn, deps) {
      const index = cursor++;
      if (!dependencies[index] || deps.some((value, i) => !Object.is(value, dependencies[index][i]))) {
        dependencies[index] = deps;
        effects.push(() => { cleanups[index]?.(); cleanups[index] = fn(); });
      }
    },
  };
  const actions = {
    getBookingInitAction: async () => ({ success: true, data: { services } }),
    getBookingSlotsAction: args => { requests.push(args); return fetchSlots ? fetchSlots(args) : Promise.resolve({ success: true, data: { slots: groups } }); },
  };
  const stub = new Proxy({}, { get: () => () => null });
  const context = { exports: {}, require(name) {
    if (name === 'react') return react;
    if (name === 'react/jsx-runtime') return require(name);
    if (name === '../actions/booking.actions') return actions;
    return stub;
  } };
  vm.runInNewContext(compiled, context);
  return { props, requests, state, render() { cursor = 0; const tree = context.exports.MemberRow(props); while (effects.length) effects.shift()(); return tree; } };
}
function elements(tree, type) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(child => elements(child, type));
  return [...(tree.type === type ? [tree] : []), ...elements(tree.props?.children, type)];
}

test('uses package-scoped DB groups, sums remaining places and counts distinct times', async () => {
  const h = harness(); h.render(); await settle();
  const selects = elements(h.render(), 'select');
  assert.equal(h.requests[0].servicePackageId, 'package');
  assert.equal(h.requests[0].branchId, 'east');
  assert.equal(h.requests[0].specialtyId, '1');
  assert.equal(h.requests[0].date, '2026-10-24');
  assert.equal(h.requests[0].bookingMethodCode, 'SPECIALTY_EXAM');
  const options = elements(selects[2], 'option').filter(option => option.props.value);
  assert.deepEqual(options.map(option => option.props.value), ['08:00–08:30', '09:00–09:30']);
  assert.ok(JSON.stringify(options[0].props.children).includes('15 chỗ'));
  assert.equal(h.props.member.timeSlotId, 'slot-a');
  assert.deepEqual(elements(selects[3], 'option').map(option => option.props.value), ['', 'a', 'b']);
});

test('selecting an after-hours service propagates its method into availability requests', async () => {
  const h = harness({ services: [{ id: 'weekend', price: 250000, bookingMethod: { code: 'AFTER_HOURS' } }] });
  h.props.member.serviceId = '';
  h.render(); await settle(); h.render(); await settle();
  assert.equal(h.props.member.bookingMethodCode, 'AFTER_HOURS');
  assert.equal(h.requests[0].servicePackageId, 'weekend');
  assert.equal(h.requests[0].bookingMethodCode, 'AFTER_HOURS');
});

test('doctor changes keep the selected time and use the matching real slot', async () => {
  const h = harness(); h.render(); await settle();
  elements(h.render(), 'select')[3].props.onChange({ target: { value: 'b' } });
  assert.equal(h.props.member.timeSlotId, 'slot-b');
  assert.equal(h.props.member.timeSlotString, '08:00–08:30');
  elements(h.render(), 'select')[2].props.onChange({ target: { value: '09:00–09:30' } });
  assert.equal(h.props.member.timeSlotId, 'slot-c');
  assert.equal(h.props.member.doctorId, '');
  assert.equal(h.props.member.roomName, 'room-c');
  assert.equal(h.requests.length, 1);
});

test('missing method metadata never becomes an invented specialty booking', async () => {
  const h = harness({ services: [{ id: 'package', price: 200000 }] });
  h.props.member.bookingMethodCode = undefined;
  h.render(); await settle(); h.render(); await settle();
  assert.equal(h.requests.length, 0);
  assert.equal(h.props.member.bookingMethodCode, undefined);
});

test('an empty service catalog clears the service without inventing a fallback package', async () => {
  const h = harness({ services: [] });
  h.props.member.serviceId = '';
  h.render(); await settle(); h.render();
  assert.equal(h.props.member.serviceId, '');
  assert.equal(h.props.member.servicePrice, 0);
  assert.equal(h.requests.length, 0);
  assert.equal(h.state[0].length, 0);
});

test('a late response for the old date cannot replace the newly selected date slots', async () => {
  const pending = [];
  const h = harness({ fetchSlots: args => new Promise(resolve => pending.push({ args, resolve })) });
  h.render(); await settle();
  h.props.selectedDate = '2026-10-25'; h.render();
  pending[1].resolve({ success: true, data: { slots: [groups[1]] } }); await settle();
  pending[0].resolve({ success: true, data: { slots: [groups[0]] } }); await settle();
  assert.equal(h.props.member.timeSlotString, '09:00–09:30');
  assert.equal(h.props.member.timeSlotId, 'slot-c');
});

test('failed availability clears the old slot and reports the API error', async () => {
  const h = harness({ fetchSlots: async () => ({ success: false, error: 'Gói khám không khả dụng' }) });
  h.props.member.timeSlotId = 'old-slot'; h.render(); await settle();
  assert.equal(h.props.member.timeSlotId, '');
  assert.ok(JSON.stringify(h.render()).includes('Gói khám không khả dụng'));
});
