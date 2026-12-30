const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../public/experiments.js');
require('../public/trials.js');
const engine = globalThis.SingularityLab;
const { run } = globalThis.Trials;

test('both trials report bilingual observations and repeat without sharing state', () => {
  for (const id of ['updates', 'access']) {
    const report = run(id);
    assert.equal(report.id, id);
    assert.equal(report.passed, true);
    assert.equal(report.steps.length, id === 'updates' ? 4 : 9);
    for (const step of report.steps) {
      assert.equal(step.passed, true);
      assert.deepEqual(step.actual, step.expected);
      for (const pair of [step.action, step.expected, step.actual]) {
        assert.equal(pair.length, 2);
        assert.ok(pair.every(s => typeof s === 'string' && s.trim()));
      }
    }
    const previous = structuredClone(report);
    report.steps[0].action[0] = report.steps[0].actual[1] = 'changed';
    assert.deepEqual(run(id), previous);
  }
});

test('premature activation after a failed boot identifies the wrong active slot', () => {
  const report = run('updates', { ...engine, update(state, cmd, value) {
    const s = engine.update(state, cmd, value);
    if (s.phase === 'failed') s.active = 1;
    return s;
  } });
  assert.equal(report.passed, false);
  assert.equal(report.steps.length, 2);
  const failure = report.steps.at(-1);
  assert.match(failure.expected[0], /A aktiv/);
  assert.match(failure.actual[0], /B aktiv/);
  assert.match(failure.actual[1], /B active/);
});

test('a permission crossing app or data boundaries is caught on the offending action', () => {
  for (const [app, item] of [[1, 0], [0, 1]]) {
    const report = run('access', { ...engine, access(state, cmd, value) {
      const s = engine.access(state, cmd, value);
      if (cmd === 'open' && s.app === app && s.item === item) s.view = 'visible';
      return s;
    } });
    assert.equal(report.passed, false);
    const failure = report.steps.at(-1);
    assert.equal(failure.expected[1], 'Prompt');
    assert.equal(failure.actual[1], 'Data visible');
    assert.match(failure.action[1], app ? /Maps/ : /contacts/);
  }
});

test('a hidden permanent grant is detected even if the visible outcome looks correct', () => {
  for (const action of ['once', 'revoke']) {
    const report = run('access', { ...engine, access(state, cmd, value) {
      const s = engine.access(state, cmd, value);
      if (cmd === action) s.grants.push('0/0');
      return s;
    } });
    assert.equal(report.passed, false);
    assert.equal(report.steps.at(-1).expected[1], 'No grant');
  }
});

test('unknown scenarios and unavailable models cannot silently pass', () => {
  assert.throws(() => run('other'), RangeError);
  const report = run('updates', { restore() { throw new Error('test'); } });
  assert.equal(report.passed, false);
  assert.equal(report.steps[0].actual[1], 'Model error');
});
