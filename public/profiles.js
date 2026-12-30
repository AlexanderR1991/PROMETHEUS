// Contributions are data. Only these enumerated desktop preferences travel with a link.
(() => {
  const values = {
    layout: ['dock', 'bar', 'tile'],
    wall: ['ember', 'iris', 'orbit'],
    accent: ['ember', 'amber', 'leaf', 'ice', 'iris', 'rose'],
    contrast: [false, true], motion: [true, false]
  };
  const presets = [
    { de: 'Sonnenfinsternis', en: 'Eclipse', layout: 'dock', wall: 'ember', accent: 'ember', contrast: false, motion: true },
    { de: 'Fokus', en: 'Focus', layout: 'tile', wall: 'iris', accent: 'ice', contrast: true, motion: false },
    { de: 'Sternwarte', en: 'Observatory', layout: 'bar', wall: 'orbit', accent: 'leaf', contrast: false, motion: true }
  ];
  function check(input) {
    if (!input || input.format !== 'prometheus/1' ||
        Object.keys(input).some(k => k !== 'format' && !Object.hasOwn(values, k))) return null;
    const out = {format:'prometheus/1'};
    for (const [k, list] of Object.entries(values)) {
      if (!Object.hasOwn(input,k) || !list.includes(input[k])) return null;
      out[k] = input[k];
    }
    return out;
  }
  function parse(text) {
    if (typeof text !== 'string' || text.length > 1024) return null;
    try { return check(JSON.parse(text)); } catch { return null; }
  }
  const profile = ({de, en, ...data}) => check({format:'prometheus/1', ...data});
  globalThis.Profiles = {values, presets, profile, check, parse};
})();
