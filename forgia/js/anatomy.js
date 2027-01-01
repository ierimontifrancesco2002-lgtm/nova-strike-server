/* Forgia — mappa muscolare fronte/retro (vettoriale). */
(function () {
  // metà destra del corpo (x >= 0), specchiata per il lato sinistro
  const FRONT = {
    trap: 'M6 38Q16 40 26 46L8 47Z',
    delt: 'M26 46C37 46 41 57 38 71C33 68 28 62 24 52Z',
    pec: 'M3 48L24 50C29 58 28 67 22 73C14 77 6 75 3 71Z',
    bi: 'M29 71C38 73 40 87 36 97C31 97 28 86 29 71Z',
    fore: 'M33 101C41 105 42 121 38 135L32 135C30 121 30 109 33 101Z',
    abs: 'M3 77L14 77L14 124C10 130 6 132 3 132Z',
    obl: 'M16 77C22 79 24 91 24 105C22 115 18 122 16 124Z',
    quad: 'M6 138C14 133 24 135 26 147C28 171 24 196 20 205L10 205C6 187 4 161 6 138Z',
    calf: 'M11 217C18 215 22 223 21 241C20 253 18 262 16 266L12 266C10 251 9 233 11 217Z'
  };
  const BACK = {
    trap: 'M0 36L10 40L28 46L14 57L5 82L0 86Z',
    rdelt: 'M26 46C37 46 41 57 38 71C32 66 28 58 24 50Z',
    lat: 'M6 60L25 56C28 70 26 87 18 104C12 110 8 111 5 109Z',
    tri: 'M29 71C38 73 40 87 36 97C31 97 28 86 29 71Z',
    fore: 'M33 101C41 105 42 121 38 135L32 135C30 121 30 109 33 101Z',
    low: 'M2 97L14 101L13 124L2 127Z',
    glute: 'M2 129C14 125 26 129 26 143C26 157 14 161 3 157Z',
    ham: 'M6 161C14 159 24 161 24 171C24 187 22 198 19 205L10 205C6 191 5 175 6 161Z',
    calf: 'M10 215C20 213 24 227 22 241C20 251 16 255 13 255C10 245 9 229 10 215Z'
  };
  const NEUTRAL_F = '<ellipse cx="0" cy="20" rx="12" ry="15"/><rect x="-6" y="32" width="12" height="12" rx="3"/>' +
    '<path d="M2 126C8 128 16 124 23 121C26 129 26 137 24 141L2 143Z"/><path d="M-2 126C-8 128 -16 124 -23 121C-26 129 -26 137 -24 141L-2 143Z"/>';
  const NEUTRAL_B = '<ellipse cx="0" cy="20" rx="12" ry="15"/><rect x="-6" y="32" width="12" height="12" rx="3"/>';
  const EXTRA = s => `<circle cx="${s * 15.5}" cy="211" r="5.5"/><ellipse cx="${s * 36}" cy="143" rx="5" ry="8"/><ellipse cx="${s * 14}" cy="273" rx="6" ry="5"/><path d="M${s * 12} 254L${s * 17} 254L${s * 16} 267L${s * 13} 267Z"/>`;

  function body(map, neutral, pri, sec, label) {
    let s = `<g fill="var(--mm-n)">${neutral}${EXTRA(1)}${EXTRA(-1)}</g>`;
    for (const [k, d] of Object.entries(map)) {
      const c = pri.includes(k) ? 'var(--hot)' : sec.includes(k) ? 'var(--hot-2)' : 'var(--mm)';
      s += `<path d="${d}" fill="${c}"/><path d="${d}" fill="${c}" transform="scale(-1 1)"/>`;
    }
    if (map === FRONT && !pri.includes('abs')) s += '';
    s += `<g stroke="var(--mm-line)" stroke-width="1" fill="none" opacity=".6"><path d="M0 78V130M3 92H14M3 106H14M3 118H13M-3 92H-14M-3 106H-14M-3 118H-13"/></g>`.replace(map === BACK ? /.*/s : /$^/, '');
    return s + `<text x="0" y="292" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${label}</text>`;
  }

  function map(pri = [], sec = []) {
    return `<svg viewBox="0 0 260 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mappa dei muscoli coinvolti"><g transform="translate(68 4)">${body(FRONT, NEUTRAL_F, pri, sec, 'Fronte')}</g><g transform="translate(192 4)">${body(BACK, NEUTRAL_B, pri, sec, 'Retro')}</g></svg>`;
  }
  window.Anatomy = { map };
})();
