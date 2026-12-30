/* Repeatable checks of the browser models. Each run starts with a fresh state. */
(() => {
  'use strict';
  const updates = [
    [['B vorbereiten', 'Stage B'], [['fault', true], 'stage'], 'staged', 0, true],
    [['Fehlstart auslösen', 'Simulate failure'], ['boot'], 'failed', 0, false],
    [['Ohne Fehler neu starten', 'Retry without fault'], ['stage', 'boot'], 'applied', 1, false],
    [['Zurückrollen', 'Roll back'], ['rollback'], 'rolled', 0, false]
  ];
  const access = [
    [['Galerie öffnet Fotos', 'Gallery opens photos'], ['open'], 'ask', 0, 0, false],
    [['Einmal erlauben', 'Allow once'], ['once'], 'visible', 0, 0, false],
    [['Fotos erneut öffnen', 'Reopen photos'], ['open'], 'ask', 0, 0, false],
    [['Für diesen Tab erlauben', 'Allow for this tab'], ['grant', 'open'], 'visible', 0, 0, true],
    [['Fotos in Karten öffnen', 'Open photos in Maps'], [['app', 1], 'open'], 'ask', 1, 0, true],
    [['Galerie öffnet Kontakte', 'Gallery opens contacts'], [['app', 0], ['item', 1], 'open'], 'ask', 0, 1, true],
    [['Galerie öffnet Fotos', 'Gallery opens photos'], [['item', 0], 'open'], 'visible', 0, 0, true],
    [['Freigabe entziehen', 'Revoke access'], ['revoke'], 'idle', 0, 0, false],
    [['Fotos erneut öffnen', 'Reopen photos'], ['open'], 'ask', 0, 0, false]
  ];
  const phases = {
    initial: ['Anfang', 'Initial'], staged: ['Bereit', 'Staged'], failed: ['Fehler', 'Failed'],
    applied: ['Start gelungen', 'Boot passed'], rolled: ['Wiederhergestellt', 'Restored']
  };
  const views = {
    ask: ['Rückfrage', 'Prompt'], visible: ['Daten sichtbar', 'Data visible'],
    idle: ['Daten verborgen', 'Data hidden'], denied: ['Abgelehnt', 'Denied']
  };
  function slot(phase, active) {
    if (!Object.hasOwn(phases, phase) || ![0, 1].includes(active)) return ['Unbekannter Stand', 'Unknown state'];
    const name = active ? 'B' : 'A';
    return [phases[phase][0] + ' · ' + name + ' aktiv', phases[phase][1] + ' · ' + name + ' active'];
  }
  function checkUpdate(s, phase, active, fault) {
    const expected = slot(phase, active);
    if (s.phase !== phase || s.active !== active) return [expected, slot(s.phase, s.active), false];
    if (!Array.isArray(s.images) || s.images.length !== 2 || s.images[0] !== 0 || s.images[1] !== 1) {
      const version = n => Number.isSafeInteger(n) ? 'v1.' + n : '—';
      const seen = 'A ' + version(s.images?.[0]) + ' · B ' + version(s.images?.[1]);
      return [['A v1.0 · B v1.1', 'A v1.0 · B v1.1'], s.images?.length === 2 ? [seen, seen] :
        ['Ungültige Systemstände', 'Invalid slots'], false];
    }
    if (s.fault !== fault) {
      const armed = ['Fehler aktiv', 'Fault armed'], cleared = ['Fehler aus', 'Fault cleared'];
      return [fault ? armed : cleared, s.fault === true ? armed : s.fault === false ? cleared :
        ['Fehlerstatus unbekannt', 'Unknown fault state'], false];
    }
    return [expected, slot(s.phase, s.active), true];
  }
  function checkAccess(s, view, app, item, grant) {
    const expected = views[view];
    if (s.app !== app || s.item !== item)
      return [['Gewählte App und Daten', 'Selected app and data'], ['Falsche Auswahl', 'Wrong selection'], false];
    if (s.view !== view)
      return [expected, Object.hasOwn(views, s.view) ? views[s.view] : ['Unbekannt', 'Unknown'], false];
    if (!Array.isArray(s.grants) || s.grants.length !== Number(grant) || (grant && s.grants[0] !== '0/0')) {
      const none = ['Keine Freigabe', 'No grant'], photos = ['Nur Galerie für Fotos', 'Only Gallery for photos'];
      const seen = s.grants?.length === 0 ? none : s.grants?.length === 1 && s.grants[0] === '0/0' ? photos :
        ['Abweichende Freigaben', 'Unexpected grants'];
      return [grant ? photos : none, seen, false];
    }
    return [expected, views[s.view], true];
  }
  function run(id, engine = globalThis.SingularityLab) {
    if (id !== 'access' && id !== 'updates') throw new RangeError('Unknown trial');
    const [script, method, check] = id === 'updates'
      ? [updates, 'update', checkUpdate] : [access, 'access', checkAccess];
    const steps = [];
    let state;
    for (const [action, commands, ...target] of script) {
      try {
        if (!steps.length) state = engine.restore(id);
        for (const command of commands) {
          const [name, value] = Array.isArray(command) ? command : [command];
          state = engine[method](state, name, value);
        }
        const [expected, actual, passed] = check(state, ...target);
        steps.push({ action: [...action], expected: [...expected], actual: [...actual], passed });
        if (!passed) break;
      } catch {
        steps.push({ action: [...action], expected: ['Prüfbarer Zustand', 'Valid model state'],
          actual: ['Modellfehler', 'Model error'], passed: false });
        break;
      }
    }
    return { id, passed: steps.length > 0 && steps.every(step => step.passed), steps };
  }
  globalThis.Trials = Object.freeze({ run });
  if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.Trials;
})();
