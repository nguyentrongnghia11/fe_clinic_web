const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.join(__dirname, '../src/modules/client/booking');
const stub = new Proxy({}, { get: () => () => null });
function load(file, dependencies = {}, globals = {}) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const context = { exports: {}, ...globals, require(name) {
    if (Object.hasOwn(dependencies, name)) return dependencies[name];
    if (name === 'react/jsx-runtime') return require(name);
    return stub;
  } };
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, context);
  return context.exports;
}
function hooks() {
  const values = [], deps = [], effects = [], cleanups = [], pending = [];
  let cursor = 0;
  const react = {
    useRef(initial) { const index = cursor++; if (!(index in values)) values[index] = { current: initial }; return values[index]; },
    useState(initial) { const index = cursor++; if (!(index in values)) values[index] = typeof initial === 'function' ? initial() : initial; return [values[index], value => { values[index] = typeof value === 'function' ? value(values[index]) : value; }]; },
    useMemo(fn) { return fn(); },
    useEffect(fn, next) { const index = cursor++; if (!deps[index] || next.some((value, i) => !Object.is(value, deps[index][i]))) { deps[index] = next; effects.push(() => { cleanups[index]?.(); cleanups[index] = fn(); }); } },
    useTransition() { return [false, fn => { pending.push(Promise.resolve(fn())); }]; },
  };
  return { react, pending, render(component, props, commit) { cursor = 0; const result = component(props); commit?.(result); while (effects.length) effects.shift()(); return result; } };
}
function elements(tree, predicate) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(child => elements(child, predicate));
  return [...(predicate(tree) ? [tree] : []), ...elements(tree.props?.children, predicate)];
}

for (const sent of [true, false]) test(`chat composer isolates typing and ${sent ? 'clears a sent draft' : 'restores a failed draft'}`, async () => {
  const h = hooks();
  h.react.useLayoutEffect = h.react.useEffect;
  const Component = load('../ai-assistant/components/AiChatComposer.tsx', { react: h.react }, {
    window: {}, requestAnimationFrame: callback => callback(),
  }).default;
  let finish;
  const calls = [], errors = [];
  const props = { disabled: false, expanded: false, onError: text => errors.push(text),
    onSend: text => { calls.push(text); return new Promise(resolve => { finish = resolve; }); } };
  let tree = h.render(Component, props);
  for (const value of ['kh', 'khám sáng mai']) {
    elements(tree, node => node.type === 'textarea')[0].props.onChange({ target: { value } });
    tree = h.render(Component, props);
  }
  assert.equal(calls.length, 0);
  assert.equal(errors.length, 0);
  tree.props.onSubmit({ preventDefault() {} });
  tree.props.onSubmit({ preventDefault() {} });
  assert.deepEqual(calls, ['khám sáng mai']);
  assert.equal(elements(h.render(Component, { ...props, disabled: true }), node => node.type === 'textarea')[0].props.disabled, true);
  finish(sent);
  await new Promise(setImmediate);
  assert.equal(elements(h.render(Component, props), node => node.type === 'textarea')[0].props.value, sent ? '' : 'khám sáng mai');
  tree = h.render(Component, props);
  tree.props.onReset();
  assert.equal(elements(h.render(Component, props), node => node.type === 'textarea')[0].props.value, '');
  assert.equal(calls.length, 1);
});

for (const validAccount of [true, false]) test(`cancel confirmation checks the bank once and ${validAccount ? 'then cancels' : 'stops on lookup failure'}`, async () => {
  const h = hooks(), calls = [], completed = [];
  const Component = load('../users/components/ProfileAppointments.tsx', {
    react: h.react,
    '@/modules/client/booking/actions/booking.actions': {
      getBanksAction: async () => ({ success: true, data: [{ bin: '970422', code: 'MB', shortName: 'MBBank', name: 'MB' }] }),
      lookupBankAccountAction: async (bin, number) => {
        calls.push(['lookup', bin, number]);
        return validAccount ? { success: true, data: { accountName: ' NGUYEN VAN A ' } } : { success: false, error: 'Không tìm thấy tài khoản' };
      },
      cancelMyAppointmentAction: async (id, reason, bank) => { calls.push(['cancel', id, bank.accountName, bank.accountNumber]); return { success: true, data: { message: 'Đã hủy' } }; },
    },
  }).CancelAppointmentModal;
  const props = { item: { id: 'appointment', bookingCode: 'BK1', invoiceStatus: 'PAID', appointmentDate: '2026-11-13', patient: { fullName: 'Nguyễn Văn A' } }, onClose() {}, onSuccess: text => completed.push(text), embedded: true };
  h.render(Component, props);
  await new Promise(setImmediate);
  let tree = h.render(Component, props);
  elements(tree, node => node.type === 'input' && node.props.placeholder === 'Nhập số tài khoản...')[0].props.onChange({ target: { value: '12345678' } });
  tree = h.render(Component, props);
  assert.equal(calls.length, 0, 'typing must not call the lookup service');
  const confirm = elements(tree, node => node.type === 'button' && node.props.children === 'Xác nhận hủy lịch')[0];
  assert.equal(confirm.props.disabled, false);
  await Promise.all([confirm.props.onClick(), confirm.props.onClick()]);
  assert.equal(calls.filter(call => call[0] === 'lookup').length, 1);
  assert.equal(calls.filter(call => call[0] === 'cancel').length, validAccount ? 1 : 0);
  assert.equal(completed.length, validAccount ? 1 : 0);
  if (validAccount) assert.deepEqual(calls[1], ['cancel', 'appointment', 'NGUYEN VAN A', '12345678']);
});

test('AI handoff preserves online consultation when opening the booking form', () => {
  const helpers = load('utils/bookingHelpers.ts', {}, { URLSearchParams });
  const online = new URL(helpers.doctorBookingHref('doctor', 'branch', 'ONLINE_CONSULTATION'), 'https://clinic.example');
  assert.equal(online.searchParams.get('type'), 'online-consultation');
  assert.equal(online.searchParams.get('doctor'), 'doctor');
  assert.equal(online.searchParams.get('branch'), 'branch');
  assert.equal(new URL(helpers.doctorBookingHref('doctor'), 'https://clinic.example').searchParams.get('type'), 'doctor');
});

test('AI handoff carries date and period without inventing a specific time', () => {
  const helpers = load('utils/bookingHelpers.ts', {}, { URLSearchParams });
  const preferences = { date: '2026-11-13', period: 'MORNING', startTime: null };
  const url = new URL(helpers.packageBookingHref('SPECIALTY_EXAM', 'package', 'branch', '1', preferences), 'https://clinic.example');
  assert.equal(url.searchParams.get('date'), '2026-11-13');
  assert.equal(url.searchParams.get('period'), 'MORNING');
  assert.equal(url.searchParams.has('time'), false);
  const exact = new URL(helpers.packageBookingHref('SPECIALTY_EXAM', 'package', 'branch', '1', { ...preferences, startTime: '09:00' }), 'https://clinic.example');
  assert.equal(exact.searchParams.get('time'), '09:00');
});

test('AI handoff only consumes a success for its explicitly bound appointment', () => {
  const storage = new Map();
  const sessionStorage = { getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const handoff = load('../ai-assistant/utils/aiBookingHandoff.ts', {}, { sessionStorage });
  handoff.markAiPendingBooking({ serviceId: 'service' });
  assert.equal(handoff.consumeAiPendingBookingForResult('unrelated-appointment'), null);
  handoff.attachAppointmentToAiPendingBooking('new-appointment');
  assert.equal(handoff.consumeAiPendingBookingForResult('unrelated-appointment'), null);
  assert.equal(handoff.consumeAiPendingBookingForResult('new-appointment').appointmentId, 'new-appointment');
  assert.equal(handoff.consumeAiPendingBookingForResult('new-appointment'), null);
  handoff.markAiPendingBooking({ serviceId: 'service' });
  handoff.attachAppointmentToAiPendingBooking('old-appointment');
  handoff.syncAiPendingBookingOnWizard(['different-service']);
  assert.equal(handoff.consumeAiPendingBookingForResult('old-appointment'), null);
});

test('AI handoff filters the requested period and lets the user explicitly change it', () => {
  const h = hooks();
  const Component = load('components/steps/step1/Step1TimeSlots.tsx', {
    react: h.react, 'next/navigation': { useSearchParams: () => new URLSearchParams('period=MORNING') },
  }).default;
  const props = { isStage3Complete: true, isStage4Complete: false, isHealthPackage: false,
    isDoctorFlow: false, slots: [
      { id: 'morning', startTime: '09:00', endTime: '09:30', period: 'MORNING', capacity: 5, remainingCapacity: 2 },
      { id: 'afternoon', startTime: '14:00', endTime: '14:30', period: 'AFTERNOON', capacity: 5, remainingCapacity: 2 },
    ], time: '', currentSlotDoctors: [], doctor: null, selectTimeSlot() {} };
  let tree = h.render(Component, props);
  const slotButtons = value => elements(value, node => node.type === 'button' && node.props['aria-pressed'] !== undefined);
  assert.equal(slotButtons(tree).length, 1);
  assert.equal(slotButtons(tree)[0].key, 'morning');
  elements(tree, node => node.type === 'select')[0].props.onChange({ target: { value: '' } });
  tree = h.render(Component, props);
  assert.equal(slotButtons(tree).length, 2);
  const empty = h.render(Component, { ...props, slots: [props.slots[1]] });
  elements(empty, node => node.type === 'select')[0].props.onChange({ target: { value: 'MORNING' } });
  assert.equal(elements(h.render(Component, { ...props, slots: [props.slots[1]] }), node => node.props?.role === 'status').length, 1);
});

test('family booking waits for auth, redirects guests with the return URL, and mounts only for signed-in users', () => {
  for (const query of ['type=family&branch=east', 'flow=family']) {
    for (const state of [
      { isInitializing: true, isAuthenticated: false },
      { isInitializing: false, isAuthenticated: false },
      { isInitializing: false, isAuthenticated: true },
    ]) {
      const h = hooks();
      const redirects = [];
      const Provider = () => null;
      const { default: Page } = load('index.tsx', {
        react: h.react,
        'next/navigation': { useRouter: () => ({ replace: url => redirects.push(url) }), useSearchParams: () => new URLSearchParams(query) },
        '@/context/AuthContext': { useAuth: () => state },
        './context/BookingWizardContext': { BookingWizardProvider: Provider },
      });
      const tree = h.render(Page);
      assert.equal(tree.type === Provider, state.isAuthenticated);
      assert.deepEqual(redirects, !state.isInitializing && !state.isAuthenticated
        ? ['/login?redirect=' + encodeURIComponent('/dat-lich?' + query)] : []);
    }
  }
});

test('other booking flows remain accessible to guests', () => {
  const h = hooks();
  const Provider = () => null;
  const { default: Page } = load('index.tsx', {
    react: h.react,
    'next/navigation': { useRouter: () => ({ replace: () => assert.fail('unexpected login redirect') }), useSearchParams: () => new URLSearchParams('type=specialty') },
    '@/context/AuthContext': { useAuth: () => ({ isInitializing: false, isAuthenticated: false }) },
    './context/BookingWizardContext': { BookingWizardProvider: Provider },
  });
  assert.equal(h.render(Page).type, Provider);
});
const settle = () => new Promise(setImmediate);
const helpers = load('utils/bookingHelpers.ts', {}, { URLSearchParams });

test('recommendation impressions count only visible cards and clicks carry the signed backend receipt', async () => {
  const h = hooks(), events = [], observers = [];
  const cards = ['first', 'second'].map((id, index) => ({ dataset: { packageId: id, position: String(index + 1) } }));
  const visibility = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
  class Observer {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  const Component = load('../home/components/ClinicalRecommendationsSection.tsx', {
    react: h.react,
    '@/context/AuthContext': { useAuth: () => ({ isAuthenticated: false }) },
    '@/common/utils/searchAnalytics': { searchAnalytics: { recommendation: async (...args) => events.push(args) } },
    '../services/recommendation.service': { recommendationService: { getHomeRecommendations: async () => ({
      trackingToken: 'signed-backend-receipt', packages: cards.map(card => ({ packageId: card.dataset.packageId, slug: card.dataset.packageId,
        name: 'Gói khám', price: 100000, specialtyName: 'Chuyên khoa', sourceType: 'POPULAR' })),
    }) } },
  }, { document: visibility, window: { addEventListener() {}, removeEventListener() {} }, IntersectionObserver: Observer }).default;
  h.render(Component); await settle();
  const tree = h.render(Component, undefined, tree => {
    const container = elements(tree, node => !!node.props?.ref && node.type === 'div')[0];
    container.props.ref.current = { querySelectorAll: () => cards, addEventListener() {}, removeEventListener() {} };
  });
  assert.equal(observers.length, 1);
  const observe = entries => observers[0].callback(entries);
  observe([{ target: cards[1], isIntersecting: true, intersectionRatio: 0.2 }]);
  visibility.visibilityState = 'hidden';
  observe([{ target: cards[0], isIntersecting: true, intersectionRatio: 1 }]);
  assert.equal(events.length, 0);
  visibility.visibilityState = 'visible';
  observe([{ target: cards[0], isIntersecting: true, intersectionRatio: 0.8 }]);
  observe([{ target: cards[0], isIntersecting: true, intersectionRatio: 1 }]);
  assert.deepEqual(events, [['RECOMMEND_IMPRESSION', 'signed-backend-receipt', 'first', 1]]);
  const article = elements(tree, node => node.type === 'article')[0];
  article.props.onClickCapture({ target: { closest: () => null } });
  assert.equal(events.length, 1);
  article.props.onClickCapture({ target: { closest: () => ({}) } });
  await settle();
  assert.deepEqual(events[1], ['RECOMMEND_CLICK', 'signed-backend-receipt', 'first', 1]);
});

test('refreshing profile recommendations reloads the merged list and preserves behavior cards', async () => {
  const h = hooks(), calls = [];
  let authenticated = true;
  const packages = [{ packageId: 'shared', slug: 'shared', name: 'Gói chung', price: 100000, specialtyName: 'Chuyên khoa', badge: 'Phù hợp cả hai', sourceType: 'BOTH', clinicalReason: 'Lý do theo hai nguồn' },
    { packageId: 'behavior', slug: 'behavior', name: 'Gói theo quan tâm', price: 150000, specialtyName: 'Chuyên khoa', sourceType: 'SEARCH_INTENT', clinicalReason: 'Theo tìm kiếm' }];
  const Component = load('../home/components/ClinicalRecommendationsSection.tsx', {
    react: h.react,
    '@/context/AuthContext': { useAuth: () => ({ isAuthenticated: authenticated }) },
    '@/modules/client/booking/actions/booking.actions': { getPatientProfilesAction: async () => ({ success: true, data: [{ id: 'adult', fullName: 'Người khám', isMainProfile: true }] }) },
    '../services/recommendation.service': { recommendationService: {
      getHomeRecommendations: async params => { calls.push(['home', params.profileId]); return { packages: params.profileId ? packages : [packages[1]] }; },
      refreshProfileRecommendations: async id => { calls.push(['refresh', id]); return { packages: [{ packageId: 'profile-only', name: 'Không được thay thế danh sách gộp' }] }; },
    } },
  }, { document: { addEventListener() {}, removeEventListener() {} }, window: {} }).default;
  const render = () => h.render(Component, {});
  render(); await settle(); render(); await settle();
  const tree = render();
  assert.equal(elements(tree, node => node.type === 'article').length, 2);
  const refresh = elements(tree, node => node.type === 'button' && node.props.onClick?.name === 'handleRefresh')[0];
  await refresh.props.onClick();
  render(); await settle();
  const refreshed = render();
  assert.ok(calls.some(call => call[0] === 'refresh' && call[1] === 'adult'));
  assert.equal(calls[calls.length - 1][0], 'home');
  assert.equal(elements(refreshed, node => node.type === 'article').length, 2);
  assert.equal(elements(refreshed, node => node.type === 'h3' && node.props.children === 'Gói theo quan tâm').length, 1);
  assert.equal(elements(refreshed, node => node.props?.children === 'Phù hợp cả hai').length, 1);
  authenticated = false;
  render(); await settle(); render(); await settle();
  assert.equal(calls[calls.length - 1][1], undefined);
  assert.equal(elements(render(), node => node.type === 'h3' && node.props.children === 'Gói chung').length, 0);
});

test('selecting a package records a view but never fabricates an abandoned checkout', async () => {
  const h = hooks(), events = [];
  const { default: Component } = load('components/steps/Step1ServiceSelection.tsx', {
    react: h.react,
    '@/common/hooks/useBehaviorTracker': { useBehaviorTracker: () => ({
      trackViewPackage: id => events.push(['view', id]), trackDropOff: id => events.push(['dropoff', id]),
    }) },
    '@/common/utils/searchAnalytics': { searchAnalytics: { ensureView: async () => {} } },
    '../../utils/locationDistanceHelper': { calculateBranchDistances: () => ({ distancesMap: {} }) },
  });
  const props = { specialtyService: { id: 'package', specialtyId: 7 }, dates: [], slots: [], appointmentBranches: [],
    visibleSpecialtyServices: [], specialtyList: [], directory: {}, chooseDate() {} };
  h.render(Component, props);
  h.render(Component, props);
  await settle();
  assert.deepEqual(events, [['view', 'package']]);
});

async function paymentResult(initial) {
  const h = hooks(), timers = [], calls = { sync: 0, status: 0, passes: 0 };
  let data = initial;
  const Button = () => null;
  const componentFile = path.relative(root, path.join(__dirname, '../app/(client)/thanh-toan/ket-qua/PaymentResultClient.tsx'));
  const component = load(componentFile, {
    react: h.react,
    'next/navigation': { useSearchParams: () => new URLSearchParams('appointmentId=appointment&orderCode=123') },
    '@/modules/client/common/components/ui/Button': { Button },
    '@/modules/client/booking/actions/booking.actions': {
      getPaymentStatusAction: async () => { calls.status++; return { success: true, data }; },
      getCheckInPassAction: async () => { calls.passes++; return { success: true, data: { appointmentId: 'appointment' } }; },
      syncPaymentAction: async () => { calls.sync++; return { success: true }; },
    },
  }, {
    URLSearchParams,
    setTimeout: callback => { const timer = { callback }; timers.push(timer); return timer; },
    clearTimeout: timer => { timer.cancelled = true; },
  }).default;
  const render = () => h.render(component);
  render(); await settle();
  return { calls, render, Button, setData(next) { data = next; }, async tick() {
    const timer = timers.shift();
    if (timer && !timer.cancelled) await timer.callback();
    await settle();
  } };
}

test('payment result reads confirmed status from DB without contacting PayOS', async () => {
  const f = await paymentResult({ status: 'CONFIRMED', paymentStatus: 'SUCCESS' });
  assert.deepEqual(f.calls, { sync: 0, status: 1, passes: 1 });
  const tree = f.render();
  assert.equal(elements(tree, node => node.type === f.Button && node.props.onClick?.name === 'handleOpenPayos').length, 0);
});

test('pending result reads DB and makes only one delayed PayOS sync instead of continuous polling', async () => {
  const f = await paymentResult({ status: 'HOLD', paymentStatus: 'PENDING' });
  assert.equal(f.calls.sync, 0);
  for (let i = 0; i < 14; i++) await f.tick();
  assert.equal(f.calls.status, 15);
  assert.equal(f.calls.sync, 1);
  const button = elements(f.render(), node => node.type === f.Button && node.props.onClick?.name === 'handleCheckPayment')[0];
  assert.ok(button);
  f.setData({ status: 'CONFIRMED', paymentStatus: 'SUCCESS' });
  await button.props.onClick();
  f.render(); await settle();
  assert.equal(f.calls.sync, 2);
  assert.equal(f.calls.passes, 1);
});

test('refund states stop polling, hide payment retry and never issue a check-in pass', async () => {
  for (const paymentStatus of ['REFUND_REQUIRED', 'REFUNDED']) {
    const f = await paymentResult({ status: 'CANCELLED', paymentStatus });
    await f.tick();
    assert.deepEqual(f.calls, { sync: 0, status: 1, passes: 0 });
    const tree = f.render();
    const headings = elements(tree, node => node.type === 'h1');
    assert.match(String(headings[0].props.children), paymentStatus === 'REFUND_REQUIRED' ? /chờ hoàn tiền/ : /Đã hoàn tiền/);
    assert.equal(elements(tree, node => node.type === f.Button && node.props.onClick?.name === 'handleOpenPayos').length, 0);
  }
});

test('package booking links use the actual method and incomplete data opens its detail', () => {
  for (const [code, type, key] of [['SPECIALTY_EXAM', 'specialty', 'service'], ['AFTER_HOURS', 'after-hours', 'service'], ['HEALTH_PACKAGE', 'health-package', 'package']]) {
    const url = new URL(helpers.packageBookingHref(code, 'gói khám', 'east', '1'), 'http://localhost');
    assert.equal(url.searchParams.get('type'), type);
    assert.equal(url.searchParams.get(key), 'gói khám');
    assert.equal(url.searchParams.get('branch'), 'east');
    assert.equal(url.searchParams.has('specialty'), code !== 'HEALTH_PACKAGE');
  }
  assert.equal(helpers.packageBookingHref(undefined, 'actual-code'), '/dich-vu/actual-code');
  assert.equal(helpers.packageBookingHref('UNKNOWN', 'actual-code'), '/dich-vu/actual-code');
});

test('quotes use package prices for specialty/after-hours/packages and doctor fees for doctor/online flows', () => {
  const doctor = { consultationFee: 150000, onlineConsultationFee: 120000 };
  for (const [code, expected] of [['SPECIALTY_EXAM', 200000], ['AFTER_HOURS', 200000], ['HEALTH_PACKAGE', 200000], ['CONSULTATION', 150000], ['ONLINE_CONSULTATION', 120000]]) {
    assert.equal(helpers.bookingSubtotal(code, doctor, { price: 200000 }), expected);
  }
  assert.equal(helpers.bookingSubtotal('ONLINE_CONSULTATION', { ...doctor, onlineConsultationFee: 0 }, null), 0);
  assert.equal(helpers.bookingSubtotal('SPECIALTY_EXAM', doctor, { price: 0 }), 0);
});

test('specialty checkout sends the selected service and doctor slot, then uses the server invoice total for PayOS', async () => {
  const h = hooks(), bookings = [], payments = [], redirects = [];
  const actions = {
    createBookingAction: async item => { bookings.push(item); return { success: true, data: { appointmentId: 'appointment', paymentId: 'payment', totalAmount: 218000 } }; },
    createPayosPaymentAction: async (...args) => { payments.push(args); return { success: true, data: { checkoutUrl: 'https://payment.example/checkout' } }; },
  };
  const { useBookingPayment } = load('hooks/useBookingPayment.ts', {
    react: h.react, '../utils/bookingHelpers': helpers, '../actions/booking.actions': actions,
    '@/common/utils/searchAnalytics': { searchAnalytics: { checkoutSource: async () => ({}) } },
  }, { window: { location: { assign: url => redirects.push(url) } } });
  const props = {
    bookingMethodCode: 'SPECIALTY_EXAM', isHealthPackage: false, healthPackage: null, healthPackageSlot: null,
    selectedDoctorSlotId: 'doctor-b-slot', slots: [{ id: 'doctor-a-slot', startTime: '08:00' }], time: '08:00', selectedProfileId: 'patient',
    doctor: { consultationFee: 150000 }, isDoctorShiftBooking: false, specialtyService: { id: 'package', price: 200000 },
    setError() {}, handleActionError(error) { throw Error(error); },
  };
  let payment = h.render(useBookingPayment, props);
  assert.equal(payment.totalAmount, 210000);
  payment.setPaymentMethod('PAYOS'); payment = h.render(useBookingPayment, props); payment.submit();
  await Promise.all(h.pending);
  assert.equal(bookings[0].servicePackageId, 'package');
  assert.equal(bookings[0].scheduleSlotId, 'doctor-b-slot');
  assert.equal(bookings[0].bookingMethodCode, 'SPECIALTY_EXAM');
  assert.equal(payments[0][1], 218000);
  assert.deepEqual(redirects, ['https://payment.example/checkout']);
});

test('followup enables doctor-slot booking and passes the wizard first step without selecting a package', () => {
  const searchParams = new URLSearchParams('flow=followup');
  const h = hooks();
  const { useBookingFlowConfig } = load('hooks/useBookingFlowConfig.ts', {
    react: h.react, 'next/navigation': { useSearchParams: () => searchParams }, '../utils/bookingHelpers': helpers,
    '@/common/utils/slug': { findBranchBySlugOrId: () => null, findSpecialtyBySlugOrId: () => null },
  });
  const flow = h.render(useBookingFlowConfig, { directory: {}, doctors: [] });
  assert.equal(flow.choosesDoctor, true);
  assert.equal(flow.isDoctorShiftBooking, true);
  const wizardHooks = hooks();
  const selection = { ...flow, doctor: { id: 'doctor' }, specialtyService: null, selectedBranchId: 'east' };
  const { useBookingWizard } = load('hooks/useBookingWizard.ts', {
    react: wizardHooks.react,
    'next/navigation': { useSearchParams: () => searchParams, useRouter: () => ({}) },
    '@/context/AuthContext': { useAuth: () => ({ isAuthenticated: true }) },
    './useBookingQueries': {
      useBookingInitQuery: () => ({ data: { bookingMethodCode: 'CONSULTATION' } }),
      useBookingSelection: () => selection,
      useBookingSchedule: () => ({ date: '2026-10-24', time: '08:00' }),
    },
    './usePatientProfiles': { usePatientProfiles: () => ({}) },
    './useBookingPayment': { useBookingPayment: () => ({}) },
    '../utils/bookingHelpers': helpers,
  });
  wizardHooks.render(useBookingWizard).next();
  assert.equal(wizardHooks.render(useBookingWizard).step, 3);
});

async function familyCheckout({ missingUrl = false, demo = false, retry = false } = {}) {
  const h = hooks(), bookings = [], payments = [], simulations = [], redirects = [];
  function Button() {}
  function Timeline() {}
  const user = { fullName: 'Người đặt', phoneNumber: '0900000000' };
  const directory = { branches: [{ id: 'east', name: 'East' }], specialties: [{ id: 1, name: 'Tim mạch' }] };
  const profile = { id: 'patient', fullName: 'Người khám', dateOfBirth: '1990-01-01', relationshipToAccount: 'SELF' };
  const location = { href: '', assign: url => redirects.push(url) };
  const actions = {
    getPatientProfilesAction: async () => ({ success: true, data: [profile] }),
    getMyAppointmentsAction: async () => ({ success: true, data: [] }),
    getBookingSlotsAction: async () => ({ success: true, data: { availableDates: ['2026-10-24'] } }),
    batchCheckoutBookingAction: async input => { bookings.push(input); return { success: true, data: { bookingOrderId: 'order', paymentId: 'payment', totalAmount: 218000 } }; },
    createPayosPaymentAction: async (...args) => { payments.push(args); return { success: true, data: missingUrl ? {} : { checkoutUrl: 'https://payment.example/family' } }; },
    simulatePaymentAction: async id => { simulations.push(id); return { success: true, data: {} }; },
  };
  const { default: Family } = load('components/FamilyBookingView.tsx', {
    react: h.react, 'next/navigation': { useRouter: () => ({ push: url => redirects.push(url) }) },
    '@/context/AuthContext': { useAuth: () => ({ isAuthenticated: true, user }) },
    '@/modules/client/directory/hooks/useDirectory': { useHomepageQuery: () => ({ data: directory }) },
    '@/modules/client/common/components/ui': { Button }, './BookingStepper': { BookingTimeline: Timeline },
    '@/common/utils/searchAnalytics': { searchAnalytics: { checkoutSource: async () => ({}) } },
    '../actions/booking.actions': actions,
  }, { window: { scrollTo() {}, location } });
  h.render(Family); await settle(); h.render(Family); await settle();
  const row = elements(h.render(Family), node => node.type?.name === 'MemberRow')[0];
  row.props.onUpdate({ serviceId: 'package', servicePrice: 200000, bookingMethodCode: 'SPECIALTY_EXAM', timeSlotId: 'uuid-slot', timeSlotString: '08:00–08:30' });
  h.render(Family); await settle();
  elements(h.render(Family), node => node.type === Timeline)[0].props.onStepClick(1);
  elements(h.render(Family), node => node.type === Timeline)[0].props.onStepClick(2);
  const tree = h.render(Family);
  const target = demo
    ? elements(tree, node => node.type === 'button' && node.props.onClick?.name === 'handleSimulatePayment')[0]
    : elements(tree, node => node.type === Button && node.props.onClick?.name === 'handleSubmitBooking')[0];
  assert.ok(target, 'payment action should be reachable');
  await target.props.onClick();
  if (retry) await target.props.onClick();
  return { bookings, payments, simulations, redirects, location, tree: h.render(Family) };
}

test('family checkout preserves the service and selected real slot and uses server total', async () => {
  const result = await familyCheckout();
  assert.equal(result.bookings[0].groupType, 'FAMILY');
  const item = result.bookings[0].items[0];
  assert.equal(item.servicePackageId, 'package');
  assert.equal(item.bookingMethodCode, 'SPECIALTY_EXAM');
  assert.equal(item.scheduleSlotId, 'uuid-slot');
  assert.equal(result.payments[0][1], 218000);
  assert.equal(result.location.href, 'https://payment.example/family');
});

test('missing PayOS URL reports an error without marking the family payment successful', async () => {
  const result = await familyCheckout({ missingUrl: true });
  assert.equal(result.simulations.length, 0);
  assert.equal(result.redirects.length, 0);
  assert.equal(result.location.href, '');
  assert.ok(JSON.stringify(result.tree).includes('PayOS chưa trả về liên kết thanh toán'));
});

test('family PayOS retry reuses the held order and server total without creating a second checkout', async () => {
  const result = await familyCheckout({ missingUrl: true, retry: true });
  assert.equal(result.bookings.length, 1);
  assert.equal(result.payments.length, 2);
  assert.equal(result.payments[0][0], result.payments[1][0]);
  assert.equal(result.payments[1][1], 218000);
});

test('time conflicts allow adjacent or separate visits and catch partial overlaps', () => {
  assert.equal(helpers.timeRangesOverlap('08:00', '08:30', '08:30', '09:00'), false);
  assert.equal(helpers.timeRangesOverlap('08:00', '08:30', '14:00', '14:30'), false);
  assert.equal(helpers.timeRangesOverlap('08:00', '08:30', '08:15', '08:45'), true);
  assert.equal(helpers.timeRangesOverlap('1970-01-01T08:00:00.000Z', '1970-01-01T08:30:00.000Z', '08:00', '08:30'), true);
  assert.equal(helpers.timeRangesOverlap(null, null, '08:00', '08:30'), false);
});

test('single PayOS retry and double click reuse the existing booking and its server amount', async () => {
  const h = hooks(), bookings = [], payments = [], errors = [], redirects = [];
  const { useBookingPayment } = load('hooks/useBookingPayment.ts', {
    react: h.react, '../utils/bookingHelpers': helpers,
    '@/common/utils/searchAnalytics': { searchAnalytics: { checkoutSource: async () => ({}) } },
    '../actions/booking.actions': {
      createBookingAction: async item => { bookings.push(item); return { success: true, data: { appointmentId: 'held', paymentId: 'payment', totalAmount: 218000 } }; },
      createPayosPaymentAction: async (...args) => { payments.push(args); return payments.length === 1 ? { success: false, error: 'PayOS tạm lỗi' } : { success: true, data: { checkoutUrl: 'https://payment.example/retry' } }; },
    },
  }, { window: { location: { assign: url => redirects.push(url) } } });
  const props = { bookingMethodCode: 'SPECIALTY_EXAM', isHealthPackage: false, healthPackage: null, healthPackageSlot: null,
    selectedDoctorSlotId: 'slot', slots: [{ id: 'slot', startTime: '08:00' }], time: '08:00', selectedProfileId: 'patient', doctor: null,
    isDoctorShiftBooking: false, specialtyService: { id: 'package', price: 200000 }, setError: value => errors.push(value), handleActionError: value => errors.push(value) };
  let payment = h.render(useBookingPayment, props);
  payment.setPaymentMethod('PAYOS'); payment = h.render(useBookingPayment, props);
  payment.submit(); payment.submit(); await Promise.all(h.pending);
  assert.equal(bookings.length, 1); assert.equal(payments.length, 1);
  payment = h.render(useBookingPayment, props); payment.submit(); await Promise.all(h.pending);
  assert.equal(bookings.length, 1); assert.equal(payments.length, 2);
  assert.equal(payments[1][0], 'held'); assert.equal(payments[1][1], 218000);
  assert.deepEqual(redirects, ['https://payment.example/retry']);
  h.render(useBookingPayment, { ...props, selectedProfileId: 'other-patient' }).submit(); await Promise.all(h.pending);
  assert.equal(bookings.length, 1); assert.equal(payments.length, 2);
  assert.ok(errors.some(error => error.includes('lịch giữ chỗ')));
});

test('payment simulation still requires the explicit demo action', async () => {
  const result = await familyCheckout({ demo: true });
  assert.deepEqual(result.simulations, ['payment']);
  assert.equal(result.payments.length, 0);
  assert.equal(result.redirects.length, 1);
});
