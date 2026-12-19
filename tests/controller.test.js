const test = require('node:test');
const assert = require('node:assert/strict');
const { createController, estimate } = require('../demo/controller.js');

test('a hot room alone calls for cooling only in the baseline', () => {
  const c = createController();
  assert.equal(c.read().fan, false);
  assert.equal(c.read().baseline, true);
  assert.equal(c.motion().fan, true);
});

test('the timeout expires exactly 15 seconds after the last motion event', () => {
  const c = createController();
  c.motion();
  assert.equal(c.advance(14).fan, true);
  assert.equal(c.advance(1).fan, false);
  assert.equal(c.read().avoided, 0);
  assert.equal(c.advance(1).avoided, 1);
});

test('new motion restarts the timer, including after a vacancy', () => {
  const c = createController();
  c.motion();
  c.advance(10);
  c.motion();
  assert.equal(c.advance(14).occupied, true);
  assert.equal(c.advance(1).occupied, false);
  c.change({ delay: 60 });
  assert.equal(c.read().occupied, false);
  assert.equal(c.motion().fan, true);
});

test('a custom timeout applies independently of temperature', () => {
  const c = createController();
  c.change({ delay: 30, room: 68 });
  assert.equal(c.motion().fan, false);
  assert.equal(c.advance(29).occupied, true);
  assert.equal(c.advance(1).occupied, false);
  assert.equal(c.advance(60).avoided, 0);
});

test('the same temperature produces different outputs on the two sides of a cycle', () => {
  const c = createController();
  c.change({ room: 71.5 });
  assert.equal(c.motion().fan, false);
  assert.equal(c.change({ room: 72 }).fan, true);
  assert.equal(c.change({ room: 71.5 }).fan, true);
  assert.equal(c.change({ room: 71 }).fan, false);
  assert.equal(c.change({ room: 71.5 }).fan, false);
});

test('changing the target reevaluates cooling immediately', () => {
  const c = createController();
  c.motion();
  assert.equal(c.change({ target: 77 }).fan, false);
  assert.equal(c.change({ target: 76 }).fan, true);
});

test('both overrides take priority and leave the timer running', () => {
  const c = createController();
  c.motion();
  assert.equal(c.change({ mode: 'off' }).fan, false);
  assert.equal(c.advance(20).avoided, 0);
  assert.equal(c.change({ mode: 'on' }).fan, true);
  assert.equal(c.advance(20).avoided, 0);
  assert.equal(c.change({ mode: 'auto' }).fan, false);
  assert.equal(c.motion().fan, true);
});

test('the report example follows 15 seconds of cooling and 144 of vacancy', () => {
  const c = createController();
  c.motion();
  const { avoided } = c.advance(159);
  assert.equal(avoided, 144);
  assert.deepEqual(estimate(avoided), { kWh: 0.04, cost: 0.008 });
  assert.deepEqual(estimate(360 * 3600), { kWh: 360, cost: 72 });
});

test('reject invalid inputs without changing the controller', () => {
  const c = createController();
  const before = c.read();
  for (const settings of [{ room: NaN }, { mode: 'bad' }, { delay: 0 }, { fan: true }])
    assert.throws(() => c.change(settings), RangeError);
  assert.throws(() => c.advance(-1), RangeError);
  assert.throws(() => estimate(0, -1), RangeError);
  assert.deepEqual(c.read(), before);
});
