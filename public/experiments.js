/* Singularity · isolated demonstrations. No system or browser permission APIs. */
(() => {
  'use strict';
  const apps = [['Galerie', 'Gallery'], ['Karten', 'Maps'], ['Notizen', 'Notes']];
  const data = [
    ['Fotos', 'Photos', 'Düne.jpg · Fjord.jpg', 'Dune.jpg · Fjord.jpg'],
    ['Kontakte', 'Contacts', 'Ari · Sam', 'Ari · Sam'],
    ['Standort', 'Location', 'Mondbasis 03', 'Lunar base 03']
  ];
  const pairs = apps.flatMap((_, a) => data.map((_, d) => a + '/' + d));
  const outcomes = {
    once: ['Einmal erlaubt', 'Allowed once'], grant: ['Freigegeben', 'Granted'],
    deny: ['Abgelehnt', 'Denied'], revoke: ['Entzogen', 'Revoked'], read: ['Geöffnet', 'Opened']
  };
  const cleanSystem = () => ({ active: 0, images: [0, null], phase: 'initial', fault: false });
  const cleanAccess = () => ({ app: 0, item: 0, grants: [], log: [], view: 'idle' });

  function restore(lab, saved) {
    if (lab === 'updates') {
      if (!saved || ![0, 1].includes(saved.active) || !Array.isArray(saved.images) ||
          saved.images.length !== 2 || typeof saved.fault !== 'boolean') return cleanSystem();
      const version = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9;
      const live = saved.images[saved.active], other = saved.images[1 - saved.active];
      const valid = version(live) && version(other) &&
        ((['staged', 'failed', 'rolled'].includes(saved.phase) && other === live + 1) ||
          (saved.phase === 'applied' && live === other + 1));
      return valid ? { ...saved, images: saved.images.slice() } : cleanSystem();
    }
    const s = cleanAccess();
    if (Array.isArray(saved?.grants)) s.grants = pairs.filter(k => saved.grants.includes(k));
    if (Array.isArray(saved?.log)) {
      s.log = saved.log.slice(0, 5).filter(e => Array.isArray(e) && pairs.includes(e[0]) &&
        typeof e[1] === 'string' && Object.hasOwn(outcomes, e[1]));
    }
    return s; // Never restore a one-off disclosure or pending prompt.
  }

  // Write only the spare slot. A successful health check commits one pointer change.
  function update(s, action, value) {
    const spare = 1 - s.active;
    if (action === 'reset') return cleanSystem();
    if (action === 'fault' && s.phase !== 'staged') s.fault = Boolean(value);
    if (action === 'stage' && s.phase !== 'staged') {
      s.images[spare] = s.images[s.active] + 1;
      s.phase = 'staged';
    } else if (action === 'boot' && s.phase === 'staged') {
      if (s.fault) s.phase = 'failed';
      else {
        s.active = spare;
        s.phase = 'applied';
      }
      s.fault = false;
    } else if (action === 'rollback' && s.phase === 'applied') {
      s.active = spare;
      s.phase = 'rolled';
    }
    return s;
  }

  function access(s, action, value) {
    const key = s.app + '/' + s.item;
    const allowed = s.grants.includes(key);
    function record(result) {
      s.log.unshift([key, result]);
      s.log.length = Math.min(5, s.log.length);
    }
    if (action === 'reset') return cleanAccess();
    if (action === 'clear') s.log = [];
    if ((action === 'app' || action === 'item') && Number.isInteger(value) &&
        (action === 'app' ? apps : data)[value]) {
      s[action] = value;
      s.view = 'idle';
    }
    if (action === 'open') {
      s.view = allowed ? 'visible' : 'ask';
      if (allowed) record('read');
    } else if (action === 'revoke' && allowed) {
      s.grants = s.grants.filter(k => k !== key);
      s.view = 'idle';
      record(action);
    } else if (s.view === 'ask' && ['once', 'grant', 'deny'].includes(action)) {
      if (action === 'grant') s.grants.push(key);
      s.view = action === 'deny' ? 'denied' : 'visible';
      record(action);
    }
    return s;
  }

  // The fallback also works in local previews with disabled sessionStorage.
  const memory = new Map();
  function mount(root, { lang = 'de', lab, onChange = () => {} }) {
    if (lab !== 'updates' && lab !== 'access') throw new Error('Unknown experiment');
    const storageKey = 'singularity.lab.v1.' + lab;
    let saved = memory.get(storageKey);
    if (!saved) {
      try { saved = JSON.parse(sessionStorage.getItem(storageKey)); } catch {}
    }
    let s = restore(lab, saved);
    const i = lang === 'en' ? 1 : 0;
    const t = (de, en) => i ? en : de;
    const node = (tag, cls, ...children) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      el.append(...children);
      return el;
    };
    const panel = node('section', 'pl-panel');
    panel.lang = i ? 'en' : 'de';
    panel.setAttribute('aria-label', 'Simulation');
    const stack = node('div', 'pl-stack');
    const status = node('p', 'pl-status');
    status.setAttribute('role', 'status');
    panel.append(stack);
    root.replaceChildren(panel);

    function act(action, value) {
      s = (lab === 'updates' ? update : access)(s, action, value);
      const snapshot = lab === 'updates' ? s : { grants: s.grants, log: s.log };
      memory.set(storageKey, snapshot);
      try { sessionStorage.setItem(storageKey, JSON.stringify(snapshot)); } catch {}
      const y = panel.scrollTop;
      render();
      const focus = name => stack.querySelector('[data-control="' + name + '"]');
      const next = lab === 'updates' ? (s.phase === 'staged' ? 'boot' : 'stage') : (s.view === 'ask' ? 'once' : 'open');
      const target = focus(action) || focus(next);
      panel.scrollTop = y;
      target?.focus({ preventScroll: true });
      if (['open', 'stage', 'boot'].includes(action)) status.scrollIntoView({ block: 'nearest' });
      onChange();
    }
    function button(action, label, cls = '') {
      const b = node('button', cls, label);
      b.type = 'button';
      b.dataset.control = action;
      b.addEventListener('click', () => act(action));
      return b;
    }
    const row = (...children) => node('div', 'pl-row', ...children);
    const note = text => node('p', 'pl-note', text);
    const primary = (action, label) => button(action, label, 'pl-primary');
    const quiet = (action, label) => button(action, label, 'pl-quiet');

    function drawUpdates() {
      const staged = s.phase === 'staged';
      const slotName = n => (n ? 'B' : 'A');
      const badges = {
        initial: t('Leer', 'Empty'), staged: t('Bereit', 'Staged'), failed: t('Fehler', 'Fault'),
        applied: t('Sicherung', 'Backup'), rolled: t('Inaktiv', 'Inactive')
      };
      const slots = s.images.map((image, idx) => {
        const live = idx === s.active;
        const cls = live ? 'live' : s.phase;
        return node('div', 'pl-slot pl-' + cls,
          node('div', 'pl-slot-title', node('strong', '', slotName(idx)),
            node('span', 'pl-badge', live ? t('Aktiv', 'Live') : badges[s.phase])),
          node('div', 'pl-version', image === null ? '—' : 'v1.' + image));
      });
      const spare = slotName(1 - s.active);
      const messages = {
        initial: t('Installiere ein Update auf B. A läuft währenddessen weiter.',
          'Install an update on B. A keeps running.'),
        staged: s.fault ? t('Ein Startfehler ist vorbereitet. Teste den Neustart.',
          'A startup fault is armed. Try restarting.') :
          t('Das Update liegt auf ' + spare + '. Beim Neustart entscheidet der Starttest.',
            'The update is on ' + spare + '. Restart to run the health check.'),
        applied: t('Starttest bestanden. Du kannst zur Sicherung zurückkehren oder sie mit dem nächsten Update überschreiben.',
          'Health check passed. Roll back or overwrite the backup with the next update.'),
        failed: t('Starttest fehlgeschlagen. Die bisherige Version bleibt aktiv. Versuche es ohne Fehler erneut.',
          'Health check failed. The previous version stays live. Try again without the fault.'),
        rolled: t('Die vorherige Version läuft wieder. Das nächste Update ersetzt den inaktiven Stand.',
          'The previous version is running again. The next update replaces the inactive image.')
      };
      stack.append(node('div', 'pl-grid', ...slots));
      const controls = row();
      if (staged) {
        controls.append(primary('boot', t('Neustart testen', 'Test restart')));
      } else {
        const box = node('input');
        box.type = 'checkbox';
        box.checked = s.fault;
        box.dataset.control = 'fault';
        box.addEventListener('change', () => act('fault', box.checked));
        stack.append(node('label', 'pl-check', box, t('Startfehler simulieren', 'Simulate startup failure')));
        controls.append(primary('stage', t('Update auf ', 'Update slot ') + spare));
        if (s.phase === 'applied') controls.append(button('rollback', t('Zurück zu ', 'Roll back to ') + spare));
      }
      status.textContent = messages[s.phase];
      stack.append(controls, status);
    }

    function drawAccess() {
      function select(field, label, choices) {
        const el = node('select');
        el.dataset.control = field;
        choices.forEach((choice, idx) => {
          const option = node('option', '', choice[i]);
          option.value = String(idx);
          el.append(option);
        });
        el.value = String(s[field]);
        el.addEventListener('change', () => act(field, Number(el.value)));
        return node('label', 'pl-field', label, el);
      }
      const allowed = s.grants.includes(s.app + '/' + s.item);
      stack.append(node('div', 'pl-grid', select('app', 'App', apps),
        select('item', t('Daten', 'Data'), data)));
      const controls = row();
      if (s.view === 'ask') {
        status.textContent = apps[s.app][i] + ' → ' + data[s.item][i] + t(' freigeben?', ' · Allow access?');
        controls.append(primary('once', t('Einmal', 'Once')), button('grant', t('Für diesen Tab', 'For this tab')),
          quiet('deny', t('Ablehnen', 'Deny')));
      } else {
        controls.append(primary('open', t('Zugriff testen', 'Test access')));
        if (allowed) controls.append(button('revoke', t('Entziehen', 'Revoke')));
        const permission = allowed ? t('Für diesen Tab erlaubt', 'Allowed for this tab') :
          t('Fragt bei jedem Zugriff', 'Asks every time');
        status.textContent = s.view === 'visible' ?
          data[s.item][i + 2] + ' · ' + (allowed ? permission : t('Einmalig', 'Once only')) :
          s.view === 'denied' ? t('Zugriff abgelehnt.', 'Access denied.') : permission;
      }
      stack.append(status, controls);
      const head = row(node('strong', '', t('Protokoll', 'Activity')));
      head.classList.add('pl-heading');
      if (s.log.length) head.append(quiet('clear', t('Leeren', 'Clear')));
      stack.append(head);
      if (!s.log.length) stack.append(note(t('Hier erscheinen die letzten fünf Entscheidungen.',
        'The last five decisions appear here.')));
      else {
        const log = node('ol', 'pl-log');
        for (const [k, result] of s.log) {
          const [a, d] = k.split('/');
          log.append(node('li', '', node('span', '', apps[a][i] + ' · ' + data[d][i]),
            node('span', '', outcomes[result][i])));
        }
        stack.append(log);
      }
    }

    function render() {
      const caption = lab === 'updates' ? t('Simulation · Zwei Systemstände', 'Simulation · Two system slots') :
        t('Simulation · Beispieldaten', 'Simulation · Sample data');
      stack.replaceChildren(node('div', 'pl-heading', note(caption), quiet('reset', t('Von vorn', 'Reset lab'))));
      if (lab === 'updates') drawUpdates();
      else drawAccess();
    }
    render();
    return () => panel.remove();
  }
  globalThis.SingularityLab = Object.freeze({ mount, restore, update, access });
  if (typeof module !== 'undefined' && module.exports) module.exports = { restore, update, access, mount };
})();
