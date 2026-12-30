const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../public/experiments.js');
const { restore, update, access, mount } = globalThis.SingularityLab;

test('staging and restarting are separate, reversible steps', () => {
  const s = restore('updates');
  update(s, 'stage');
  assert.equal(s.active, 0);
  assert.deepEqual(s.images, [0, 1]);
  const resumed = restore('updates', JSON.parse(JSON.stringify(s)));
  update(resumed, 'boot');
  assert.equal(resumed.active, 1);
  update(resumed, 'rollback');
  assert.equal(resumed.active, 0);
  assert.equal(resumed.phase, 'rolled');
  update(resumed, 'rollback');
  assert.equal(resumed.active, 0);
});

test('failed boot never commits a faulty slot, even after reload', () => {
  let s = restore('updates');
  for (let n = 0; n < 8; n++) {
    update(s, 'fault', true);
    update(s, 'stage');
    update(s, 'fault', false);
    update(s, 'boot');
    assert.equal(s.phase, 'failed');
    s = restore('updates', s);
    update(s, 'rollback');
    assert.equal(s.active, n % 2);
    assert.equal(s.images[s.active], n);
    update(s, 'stage');
    update(s, 'boot');
    assert.equal(s.phase, 'applied');
    assert.equal(s.images[s.active], n + 1);
  }
  assert.deepEqual(update(s, 'reset'), restore('updates'));
});

test('one-off permission is consumed by a single read and denial hides the sample', () => {
  const s = restore('access');
  access(s, 'once');
  assert.equal(s.view, 'idle');
  access(s, 'open');
  access(s, 'once');
  assert.equal(s.view, 'visible');
  assert.deepEqual(s.grants, []);
  assert.equal(restore('access', s).view, 'idle');
  access(s, 'open');
  assert.equal(s.view, 'ask');
  access(s, 'deny');
  assert.equal(s.view, 'denied');
  assert.deepEqual(s.log, [['0/0', 'deny'], ['0/0', 'once']]);
});

test('grants are scoped to one pair and can be revoked independently of the log', () => {
  let s = restore('access');
  access(s, 'open');
  access(s, 'grant');
  access(s, 'app', 1);
  access(s, 'open');
  assert.equal(s.view, 'ask');
  access(s, 'item', 2);
  access(s, 'grant'); // Changing the resource cancels any pending request.
  assert.deepEqual(s.grants, ['0/0']);
  access(s, 'open');
  access(s, 'grant');
  s = restore('access', JSON.parse(JSON.stringify(s)));
  for (let n = 0; n < 8; n++) access(s, 'open');
  assert.equal(s.view, 'visible');
  assert.equal(s.log.length, 5);
  access(s, 'clear');
  assert.deepEqual(s.log, []);
  assert.deepEqual(s.grants, ['0/0', '1/2']);
  access(s, 'revoke');
  assert.equal(s.view, 'idle');
  assert.deepEqual(s.grants, ['1/2']);
  access(s, 'open');
  assert.equal(s.view, 'ask');
  assert.deepEqual(access(s, 'reset'), restore('access'));
});

test('damaged session snapshots cannot inject choices or activate invalid images', () => {
  assert.deepEqual(restore('updates', { phase: 'staged', active: 0, images: [2, null], fault: false }), restore('updates'));
  assert.deepEqual(restore('access', { grants: ['3/2'], log: [['0/1', '__proto__'], null, ['3/1', 'read']] }), restore('access'));
  assert.throws(() => mount({}, { lab: 'bogus' }), /Unknown experiment/);
});

// A small DOM double exercises the actual handlers without external test dependencies.
test('offline mount and controls work for both languages with storage unavailable', t => {
  class Element {
    children = [];
    dataset = {};
    classList = { add() {} };
    append(...args) { this.children.push(...args); }
    replaceChildren(...args) { this.children = args; }
    setAttribute() {}
    addEventListener(type, cb) { this[type] = cb; }
    focus() {}
    scrollIntoView() {}
    *walk() {
      yield this;
      for (const child of this.children) if (child instanceof Element) yield* child.walk();
    }
    querySelector(selector) {
      return [...this.walk()].find(n => n.dataset.control === selector.split('"')[1]);
    }
  }
  const doc = globalThis.document;
  globalThis.document = { createElement: () => new Element() };
  t.after(() => { if (doc) globalThis.document = doc; else delete globalThis.document; });
  const root = new Element();
  const by = name => root.querySelector('[data-control="' + name + '"]');
  const message = () => [...root.walk()].find(n => n.className === 'pl-status').textContent;
  let changes = 0;
  const onChange = () => changes++;
  mount(root, { lab: 'updates', lang: 'de', onChange });
  by('stage').click();
  by('boot').click();
  assert.match(message(), /Starttest bestanden/);
  by('rollback').click();
  assert.match(message(), /vorherige Version/);
  mount(root, { lab: 'access', lang: 'en', onChange });
  by('open').click();
  by('grant').click();
  assert.match(message(), /Dune.jpg/);
  by('revoke').click();
  assert.doesNotMatch(message(), /Dune.jpg/);
  assert.equal(changes, 6);
});
