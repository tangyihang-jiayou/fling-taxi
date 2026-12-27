// Run with node --test tests/simulation.cjs. No build step or dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Taxi = vm.runInNewContext(fs.readFileSync(require.resolve('../shift.js'), 'utf8') + ';Taxi');

function fling(g, power, tap) {
  assert.ok(Taxi.charge(g));
  assert.ok(Taxi.release(g, power));
  if (tap !== null) Taxi.trick(g, tap);
  assert.equal(Taxi.trick(g, 1), '');
  Taxi.update(g, 2);
  assert.equal(g.mode, 'land');
  Taxi.advance(g, () => {});
}

test('six perfect flips give all coins, streak rewards and no more rides', () => {
  const g = Taxi.newShift(22);
  for (let i = 0; i < 6; ++i) fling(g, g.s.goal, .49);
  assert.equal(g.score, 6 * (88 + 18 + 15) + 150);
  assert.equal(g.bestStreak, 6);
  assert.equal(g.mode, 'end');
  assert.ok(!Taxi.charge(g));
});

test('a short flight and an overshoot are both correctable once', () => {
  const g = Taxi.newShift(83);
  for (const [sign, action] of [[-1, 'gas'], [1, 'chute']]) {
    const index = g.s.id;
    fling(g, g.s.goal + sign * .2, .50);
    assert.equal(g.rides[index].action, action);
    assert.equal(g.rides[index].grade, 5);
  }
  fling(g, 0, null);
  assert.equal(g.streak, 0);
});

test('invalid challenges fall back to a fresh shift', () => {
  for (const input of ['', 'evil', '0' + '.0'.repeat(12), '000.0..0', 'fff' + '.rs.rr'.repeat(6)])
    assert.equal(Taxi.decode(input), null);
});

test('re-simulation preserves every grade, trick and coin over 1000 routes', () => {
  let x = 317;
  const random = () => (x = x * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 1000; ++i) {
    const g = Taxi.newShift(i * 9);
    for (let n = 0; n < 6; ++n) fling(g, random(), n % 2 ? random() : null);
    const other = Taxi.decode(Taxi.code(g));
    assert.equal(other.score, g.score);
    assert.deepEqual(other.rides, g.rides);
  }
});
