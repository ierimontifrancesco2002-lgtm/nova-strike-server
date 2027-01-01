/* Forgia — applicazione. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const clone = o => JSON.parse(JSON.stringify(o));
  const { X, byId, M, GROUPS, EQ } = window.LIB;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- date e numeri ----------
  const p2 = n => String(n).padStart(2, '0');
  const dstr = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const today = () => dstr(new Date());
  const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
  const weekKey = s => dstr(monday(parseD(s)));
  const fmtD = s => parseD(s).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtShort = d => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  const fmtDur = sec => { const m = Math.max(1, Math.round(sec / 60)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  const mmss = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600); return (h ? h + ':' + p2(Math.floor(sec / 60) % 60) : p2(Math.floor(sec / 60))) + ':' + p2(sec % 60); };
  const num = n => Math.round(n || 0).toLocaleString('it-IT');
  const e1rm = (kg, r) => (kg > 0 && r > 0) ? kg * (1 + Math.min(r, 15) / 30) : 0;
  const val = x => x.sec ? +x.sec : (+x.kg > 0 ? e1rm(+x.kg, +x.reps) : (+x.reps || 0));
  const firstInt = s => { const m = String(s || '').match(/\d+/); return m ? +m[0] : 0; };

  // ---------- testi ----------
  const GOALS = { massa: 'aumentare la massa muscolare', forza: 'diventare più forte', dimagrire: 'perdere grasso', tonificare: 'tonificare e definire', salute: 'salute e benessere' };
  const EQUIP = { palestra: 'palestra completa', manubri: 'manubri e panca', corpo: 'corpo libero' };
  const EQ_OK = { palestra: null, manubri: ['manubri', 'corpo', 'kettlebell'], corpo: ['corpo'] };
  const DEF = { name: '', goal: 'massa', level: 'principiante', days: 3, minutes: 60, equip: 'palestra', age: '', height: '', weight: '', sex: '', injuries: '', voice: true, beep: true };

  // ---------- programmi pronti ----------
  const E = (id, sets, reps, rest, note) => ({ id, sets, reps, rest, note: note || '' });
  const PRESETS = {
    fullbody: {
      name: 'Full body 3 giorni', notes: 'Tre sedute complete a settimana con un giorno di riposo in mezzo. Aumenta il carico quando completi tutte le ripetizioni con buona tecnica.', days: [
        { name: 'Giorno A · Forza', focus: 'Squat, panca, rematore', ex: [E('squat', 4, '6-8', 150), E('panca', 4, '6-8', 150), E('rematore', 3, '8-10', 120), E('military', 3, '8', 120), E('plank', 3, '40 s', 45)] },
        { name: 'Giorno B · Catena posteriore', focus: 'Stacco, lat, spinta inclinata', ex: [E('stacco', 3, '5', 180), E('inclinata', 3, '8-10', 120), E('latmachine', 3, '10-12', 90), E('splitsquat', 3, '10 per gamba', 75), E('curl', 3, '10-12', 60), E('legraise', 3, '12', 60)] },
        { name: 'Giorno C · Volume', focus: 'Gambe, petto, spalle', ex: [E('legpress', 3, '10-12', 120), E('hipthrust', 3, '10', 90), E('pushup', 3, 'max', 60), E('pulley', 3, '10-12', 90), E('facepull', 3, '15', 60), E('pushdown', 3, '12-15', 60)] }
      ]
    },
    upperlower: {
      name: 'Upper / Lower 4 giorni', notes: 'Due sedute per la parte alta e due per le gambe: lunedì, martedì, giovedì e venerdì funzionano bene.', days: [
        { name: 'Upper A · Forza', focus: 'Petto e schiena pesanti', ex: [E('panca', 4, '5-6', 150), E('rematore', 4, '6-8', 120), E('military', 3, '6-8', 120), E('trazioni', 3, '6-8', 150), E('french', 3, '10', 75), E('curl', 3, '10', 60)] },
        { name: 'Lower A · Forza', focus: 'Squat e catena posteriore', ex: [E('squat', 4, '5-6', 180), E('rdl', 3, '8', 120), E('legpress', 3, '10', 120), E('calf', 4, '12-15', 60), E('plank', 3, '45 s', 45)] },
        { name: 'Upper B · Volume', focus: 'Inclinata, lat, spalle', ex: [E('inclinata', 4, '8-10', 120), E('latmachine', 4, '10-12', 90), E('rematoremanubrio', 3, '10', 75), E('frontali', 3, '12', 60), E('facepull', 3, '15', 60), E('hammer', 3, '12', 60), E('pushdown', 3, '12-15', 60)] },
        { name: 'Lower B · Volume', focus: 'Glutei e quadricipiti', ex: [E('stacco', 3, '5', 180), E('bulgaro', 3, '8-10', 90), E('hipthrust', 4, '10-12', 90), E('legext', 3, '12-15', 60), E('legcurl', 3, '12', 60), E('legraise', 3, '12', 60)] }
      ]
    },
    ppl: {
      name: 'Push / Pull / Legs', notes: 'Spinta, tirata e gambe: ripeti il ciclo due volte a settimana per 6 sedute, oppure una volta per 3.', days: [
        { name: 'Push · Spinta', focus: 'Petto, spalle, tricipiti', ex: [E('panca', 4, '6-8', 150), E('inclinata', 3, '8-10', 120), E('military', 3, '8', 120), E('dip', 3, '8-10', 120), E('frontali', 3, '12', 60), E('pushdown', 3, '12-15', 60)] },
        { name: 'Pull · Tirata', focus: 'Dorsali, trapezi, bicipiti', ex: [E('trazioni', 4, '6-10', 150), E('rematore', 3, '8-10', 120), E('pulley', 3, '10-12', 90), E('facepull', 3, '15', 60), E('scrollate', 3, '12', 60), E('curl', 3, '10-12', 60), E('hammer', 3, '12', 60)] },
        { name: 'Legs · Gambe', focus: 'Quadricipiti, glutei, femorali', ex: [E('squat', 4, '6-8', 180), E('rdl', 3, '8-10', 120), E('legpress', 3, '10-12', 120), E('legcurl', 3, '12', 60), E('calf', 4, '15', 60), E('crunch', 3, '20', 45)] }
      ]
    },
    casa: {
      name: 'Manubri e corpo libero', notes: 'Pensato per allenarti a casa con un paio di manubri, un kettlebell e una panca, o solo a corpo libero.', days: [
        { name: 'Giorno A · Total body', focus: 'Spinta e gambe', ex: [E('goblet', 4, '12', 90), E('pushup', 4, 'max', 60), E('rematoremanubrio', 3, '10', 75), E('splitsquat', 3, '10 per gamba', 75), E('plank', 3, '45 s', 45)] },
        { name: 'Giorno B · Total body', focus: 'Tirata e core', ex: [E('inclinata', 3, '10', 90), E('pullover', 3, '12', 75), E('bulgaro', 3, '8-10', 90), E('calf', 3, '15', 60), E('curl', 3, '12', 60), E('legraise', 3, '12', 60)] },
        { name: 'Giorno C · Metabolico', focus: 'Circuito cardio e forza', ex: [E('kbswing', 4, '15', 75), E('burpee', 3, '10', 60), E('mountain', 3, '30 s', 45), E('goblet', 3, '15', 60), E('crunch', 3, '20', 45)] }
      ]
    }
  };
  const defaultPlan = p => clone(p.equip !== 'palestra' ? PRESETS.casa : p.days >= 5 ? PRESETS.ppl : p.days === 4 ? PRESETS.upperlower : PRESETS.fullbody);

  // ---------- stato ----------
  const S = { profile: { ...DEF }, plan: null, sessions: [], weights: [], chat: [], tips: {}, loaded: false, aiOff: false };
  const UI = { day: null, group: 'Tutti', eq: '', q: '', heroI: 0 };
  let cur = { v: 'oggi', arg: null };
  let active = null;
  let planHist = [];
  const plan = () => S.plan || defaultPlan(S.profile);
  const sorted = () => [...S.sessions].sort((a, b) => (b.start || 0) - (a.start || 0));

  // ---------- salvataggio (una scrittura alla volta per documento) ----------
  const pend = {}, busy = {};
  function save(name, v) {
    if (!S.loaded) { toast('Sto ancora caricando i tuoi dati, riprova tra un attimo'); return false; }
    pend[name] = clone(v);
    if (busy[name]) return true;
    busy[name] = true;
    (async () => {
      while (name in pend) { const val = pend[name]; delete pend[name]; try { await Store.setDoc(name, val); } catch (e) { toast('Salvataggio non riuscito: riprova più tardi'); } }
      busy[name] = false;
    })();
    return true;
  }

  // ---------- utilità interfaccia ----------
  let toastT;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800); }
  function modal(html, mount) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; if (mount) mount($('#modal-card')); const f = $('#modal-card [autofocus]') || $('#modal-card button'); f && f.focus(); }
  function closeModal() { $('#modal').hidden = true; $('#modal-card').innerHTML = ''; if (modalCtl) { modalCtl.abort(); modalCtl = null; } }
  let modalCtl = null;
  function md(t) {
    const lines = esc(t).split('\n'); let h = '', list = false;
    for (let l of lines) {
      l = l.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
      if (m) { if (!list) { h += '<ul>'; list = true; } h += `<li>${m[1]}</li>`; continue; }
      if (list) { h += '</ul>'; list = false; }
      if (!l.trim()) continue;
      const hm = l.match(/^#{1,4}\s*(.*)/);
      h += hm ? `<p><b>${hm[1]}</b></p>` : `<p>${l}</p>`;
    }
    return h + (list ? '</ul>' : '');
  }
  const lvl = n => `<span class="lvl" aria-label="Livello ${n} su 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const LVL = ['', 'Principiante', 'Intermedio', 'Avanzato'];

  // miniature (cache per esercizio)
  const thumbs = {};
  function keyFrac(ex) { const tl = Rig.timeline(ex); const s = tl.segs.find(x => x.a === 1) || tl.segs[0]; return Math.min(.999, (s.t0 + 0.001) / tl.T); }
  const thumb = id => thumbs[id] || (thumbs[id] = byId[id] ? Rig.still(byId[id], keyFrac(byId[id]), { act: .9, label: byId[id].n }) : '');

  // player animati
  let players = [];
  function kill(filter) { players = players.filter(p => { if (filter(p)) { p.pl.destroy(); return false; } return true; }); }
  function mount(host, ex, scope, o = {}) {
    const pl = new Rig.Player(host, ex, o);
    players.push({ pl, scope });
    if (reduced) pl.seek(keyFrac(ex)); else pl.play();
    return pl;
  }

  // ---------- voce e suoni ----------
  let tts = null, actx = null;
  function say(t) {
    if (!S.profile.voice || !active) return;
    if (tts) { tts.speak(t, { language: 'it' }).catch(() => { }); return; }
    try { const u = new SpeechSynthesisUtterance(t); u.lang = 'it-IT'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
  }
  function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); } catch (e) { } }
  function beep(f = 880, d = .12) {
    if (!S.profile.beep || !actx) return;
    try { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d); o.start(); o.stop(actx.currentTime + d + .02); } catch (e) { }
  }

  // ---------- AI ----------
  let sampleP = null;
  const AI = () => sampleP || (sampleP = (window.claude && window.claude.use) ? window.claude.use('sample').catch(() => null) : Promise.resolve(null));
  const AIERR = { rate_limited: 'Troppe richieste in poco tempo: riprova tra qualche minuto.', session_expired: 'Accedi di nuovo a Claude e riprova.', refused: 'Il coach non può rispondere a questa richiesta: prova a riformularla.', empty_completion: 'Nessuna risposta: prova a chiedere in modo più semplice.', invalid_json: 'La risposta non era nel formato giusto. Riprova.', prompt_too_large: 'Richiesta troppo lunga: accorciala.', upstream_error: 'Connessione interrotta. Riprova.' };
  const OFF = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
  function aiFail(e) {
    if (e && OFF.includes(e.code)) { S.aiOff = true; applyAiOff(); return 'Il coach AI non è disponibile in questa vista.'; }
    return AIERR[e && e.code] || AIERR.upstream_error;
  }
  function applyAiOff() {
    if (!S.aiOff) return;
    ['#tip-btn', '#plan-gen', '#chat-send'].forEach(s => { const b = $(s); if (b) b.disabled = true; });
    $('#ai-note').textContent = 'Il coach AI non è disponibile in questa vista: apri l’app da Claude con il tuo account per usarlo. Tutto il resto funziona.';
  }
  function ctx() {
    const p = S.profile, pl = plan(), rec = sorted().slice(0, 6);
    const who = [p.sex, p.age && p.age + ' anni', p.height && p.height + ' cm', p.weight && p.weight + ' kg'].filter(Boolean).join(', ');
    return `PROFILO: obiettivo ${GOALS[p.goal]}; livello ${p.level}; ${p.days} giorni a settimana da ${p.minutes} minuti; attrezzatura: ${EQUIP[p.equip]}${who ? '; ' + who : ''}; limitazioni: ${p.injuries || 'nessuna'}.\n` +
      `PIANO «${pl.name}»: ${pl.days.map(d => `${d.name}: ${d.ex.map(e => `${byId[e.id] ? byId[e.id].n : e.id} ${e.sets}×${e.reps}`).join(', ')}`).join(' | ')}\n` +
      `ULTIMI ALLENAMENTI: ${rec.length ? rec.map(s => `${s.date} ${s.dayName} (${fmtDur(s.dur || 0)}, fatica ${s.rpe || '-'}/10): ${(s.entries || []).map(e => `${byId[e.id] ? byId[e.id].n : e.id} ${e.sets.map(x => x.sec ? x.sec + 's' : `${x.kg || 0}kg×${x.reps || 0}`).join(' ')}`).join('; ')}`).join(' || ') : 'nessuno ancora'}`;
  }
  const RULES = () => `Sei «Coach Forgia», personal trainer e preparatore atletico esperto dentro un’app di allenamento. Rispondi sempre in italiano, in modo diretto, motivante e pratico. Frasi brevi; usa elenchi con "- " e **grassetto** per i punti chiave; al massimo circa 180 parole salvo richiesta esplicita. Dai numeri concreti (serie, ripetizioni, carichi in kg, recuperi). Non fare diagnosi: se la persona descrive dolore acuto, gonfiore o formicolii, consiglia di fermarsi e sentire un medico o fisioterapista. Quando consigli esercizi, preferisci quelli della libreria dell’app e usa esattamente questi nomi: ${X.map(e => e.n).join(', ')}.\n\n${ctx()}`;

  // ---------- statistiche ----------
  function sessVol(s) { return s.volume ?? (s.entries || []).reduce((a, e) => a + e.sets.reduce((b, x) => b + (+x.kg || 0) * (+x.reps || 0), 0), 0); }
  function stats() {
    const wk = dstr(monday(new Date()));
    const thisWeek = S.sessions.filter(s => weekKey(s.date) === wk);
    const weeks = new Set(S.sessions.map(s => weekKey(s.date)));
    let n = 0; const d = monday(new Date());
    if (!weeks.has(dstr(d))) d.setDate(d.getDate() - 7);
    while (weeks.has(dstr(d))) { n++; d.setDate(d.getDate() - 7); }
    return { thisWeek, streak: n, volWeek: thisWeek.reduce((a, s) => a + sessVol(s), 0), prs: S.sessions.reduce((a, s) => a + (s.prs ? s.prs.length : 0), 0), total: S.sessions.length };
  }
  function exHist(id) {
    const out = [];
    for (const s of [...S.sessions].sort((a, b) => (a.start || 0) - (b.start || 0))) {
      const e = (s.entries || []).find(x => x.id === id); if (!e || !e.sets.length) continue;
      let best = null;
      for (const x of e.sets) { const v = val(x); if (!best || v > best.v) best = { v, kg: +x.kg || 0, reps: +x.reps || 0, sec: +x.sec || 0 }; }
      out.push({ date: s.date, start: s.start, sets: e.sets, best });
    }
    return out;
  }
  const setTxt = x => x.sec ? `${x.sec} s` : (+x.kg ? `${String(x.kg).replace('.', ',')} kg × ${x.reps || 0}` : `${x.reps || 0} rip.`);
  function estMin(day) { return Math.max(15, Math.round((day.ex.reduce((a, e) => a + (+e.sets || 3) * (45 + (+e.rest || 60)), 0) / 60 + 6) / 5) * 5); }
  function nextDay() {
    const p = plan(), last = sorted()[0];
    if (last && last.planName === p.name && typeof last.dayIdx === 'number') return (last.dayIdx + 1) % p.days.length;
    return 0;
  }

  // =====================================================================
  //                                OGGI
  // =====================================================================
  function vOggi() {
    const p = plan();
    if (UI.day === null || UI.day >= p.days.length) UI.day = nextDay();
    const di = active ? active.dayIdx : UI.day, day = p.days[di] || p.days[0];
    const h = new Date().getHours(), nm = S.profile.name ? ', ' + S.profile.name : '';
    $('#hello').textContent = (h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera') + nm + ' · ' + new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#day-title').textContent = day.name;
    $('#day-meta').textContent = `${day.ex.length} esercizi · circa ${estMin(day)} min · ${day.focus || ''}`;
    $('#day-pick').innerHTML = p.days.map((d, i) => `<option value="${i}" ${i === di ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
    $('#day-pick').disabled = !!active;
    $('#start-btn').innerHTML = ic('play') + (active ? 'Riprendi allenamento' : 'Inizia allenamento');
    // settimana
    const mon = monday(new Date()), done = new Set(S.sessions.map(s => s.date)), td = today();
    $('#week').innerHTML = ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((l, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); const k = dstr(d); return `<div class="wd ${done.has(k) ? 'done' : ''} ${k === td ? 'today' : ''}"><i>${done.has(k) ? ic('check') : d.getDate()}</i>${l}</div>`; }).join('');
    // kpi
    const st = stats();
    $('#kpis').innerHTML = [
      [`${st.thisWeek.length}/${S.profile.days}`, 'Allenamenti questa settimana', st.thisWeek.length >= S.profile.days],
      [st.streak, st.streak === 1 ? 'Settimana di fila' : 'Settimane di fila'],
      [num(st.volWeek), 'Kg sollevati in settimana'],
      [st.prs, 'Record battuti']
    ].map(k => `<div class="kpi ${k[2] ? 'acc' : ''}"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
    // lista
    $('#today-list').innerHTML = day.ex.map(e => { const x = byId[e.id]; if (!x) return ''; return `<li><a class="exrow" href="#ex-${x.id}"><div class="thumb">${thumb(x.id)}</div><div><h3>${esc(x.n)}</h3><p>${x.pri.map(m => M[m]).join(', ')}</p></div><div class="pres">${esc(e.sets)} × ${esc(e.reps)}<small>rec. ${esc(e.rest)} s</small></div></a></li>`; }).join('');
    // consiglio
    const tk = td + '|' + di;
    if (S.tips[tk]) $('#tip-text').innerHTML = `<span class="aitxt">${md(S.tips[tk])}</span>`;
    else $('#tip-text').textContent = 'Il coach AI legge il tuo piano di oggi e ti dà un suggerimento su misura.';
    mountHero(day);
  }
  function mountHero(day) {
    kill(p => p.scope === 'hero');
    const ids = day.ex.map(e => e.id).filter(id => byId[id]); if (!ids.length) return;
    const ex = byId[ids[UI.heroI % ids.length]], host = $('#hero-stage'); let lab = null;
    mount(host, ex, 'hero', {
      onFrame: (smp, pl) => {
        if (smp.lab !== lab) { lab = smp.lab; $('#hero-cap').textContent = `${ex.n} · ${lab}`; }
        if (ids.length > 1 && pl.time > pl.tl.T * 2 && !pl.sw) { pl.sw = 1; setTimeout(() => { if (cur.v === 'oggi') { UI.heroI++; mountHero(day); } }, 0); }
      }
    });
    host.onclick = () => { location.hash = 'ex-' + ex.id; };
    host.title = 'Apri ' + ex.n;
  }
  $('#day-pick').addEventListener('change', e => { UI.picked = true; UI.day = +e.target.value; UI.heroI = 0; vOggi(); });
  $('#start-btn').addEventListener('click', () => { unlockAudio(); if (active) openSession(); else startSession(UI.day ?? 0); });
  $('#tip-btn').addEventListener('click', async () => {
    const s = await AI(); if (!s) { S.aiOff = true; applyAiOff(); return; }
    const p = plan(), di = UI.day ?? 0, day = p.days[di], tk = today() + '|' + di, btn = $('#tip-btn'), out = $('#tip-text');
    btn.disabled = true; out.textContent = 'Il coach sta pensando…';
    try {
      const { text } = await s(`${RULES()}\n\nOggi (${today()}) la persona fa «${day.name}»: ${day.ex.map(e => `${byId[e.id].n} ${e.sets}×${e.reps}`).join(', ')}. Dai UN consiglio pratico e specifico per la seduta di oggi (riscaldamento mirato, un punto tecnico o come scegliere i carichi), in massimo 70 parole, senza saluti.`, { modelTier: 'default', cache: { gcTime: 8 * 3600e3 }, onText: ({ text }) => { out.innerHTML = `<span class="aitxt">${md(text)}</span>`; } });
      S.tips[tk] = text;
    } catch (e) { out.textContent = aiFail(e); }
    btn.disabled = S.aiOff;
  });

  // =====================================================================
  //                              ESERCIZI
  // =====================================================================
  $('#lib-groups').innerHTML = ['Tutti', ...GROUPS].map(g => `<button class="chip" data-g="${g}">${g}</button>`).join('');
  $('#lib-eq').innerHTML = `<option value="">Tutta l’attrezzatura</option>` + Object.entries(EQ).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  function vEsercizi() {
    $$('#lib-groups .chip').forEach(c => c.classList.toggle('on', c.dataset.g === UI.group));
    const q = UI.q.trim().toLowerCase();
    const list = X.filter(x => (UI.group === 'Tutti' || x.g === UI.group) && (!UI.eq || x.eq === UI.eq) &&
      (!q || (x.n + ' ' + x.g + ' ' + [...x.pri, ...x.sec].map(m => M[m]).join(' ') + ' ' + EQ[x.eq]).toLowerCase().includes(q)));
    $('#lib-count').textContent = list.length === X.length ? `${X.length} esercizi animati, con muscoli e tecnica` : `${list.length} di ${X.length} esercizi`;
    $('#lib-grid').innerHTML = list.length ? list.map(x => `<a class="card" href="#ex-${x.id}"><div class="thumb">${thumb(x.id)}</div><div class="t"><h3>${esc(x.n)}</h3><p>${x.g} · ${EQ[x.eq]} ${lvl(x.lvl)}</p></div></a>`).join('') : `<p class="empty">Nessun esercizio trovato. Prova un’altra parola o togli i filtri.</p>`;
  }
  $('#lib-groups').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; UI.group = b.dataset.g; vEsercizi(); });
  $('#lib-eq').addEventListener('change', e => { UI.eq = e.target.value; vEsercizi(); });
  $('#lib-q').addEventListener('input', e => { UI.q = e.target.value; vEsercizi(); });

  // =====================================================================
  //                         DETTAGLIO ESERCIZIO
  // =====================================================================
  function vEx(id) {
    const x = byId[id], p = plan();
    const h = exHist(id), best = h.reduce((a, r) => (!a || r.best.v > a.best.v) ? r : a, null);
    const last5 = h.slice(-6), mx = Math.max(1, ...last5.map(r => r.best.v));
    const tempo = x.tempo.match(/^(\d)-(\d)-(\d)$/);
    $('#ex-body').innerHTML = `
      <div class="ex-title">
        <h1>${esc(x.n)}</h1>
        <div class="row"><span class="tag">${x.g}</span><span class="tag">${EQ[x.eq]}</span><span class="tag">${LVL[x.lvl]} ${lvl(x.lvl)}</span></div>
      </div>
      <div class="ex-top">
        <div class="player">
          <div class="stage" id="ex-stage"></div>
          <div class="phase"><span class="effort" title="Intensità"><i id="ex-eff"></i></span><span id="ex-phase" aria-live="off"></span></div>
          <div class="pbar">
            <button class="btn ink sq" id="ex-play" aria-label="Pausa">${ic(reduced ? 'play' : 'pause')}</button>
            <input type="range" id="ex-seek" min="0" max="1000" value="0" aria-label="Posizione nell’animazione">
            <div class="seg" role="group" aria-label="Velocità">${[.5, 1, 1.5].map(s => `<button data-s="${s}" class="${s === 1 ? 'on' : ''}">${String(s).replace('.', ',')}×</button>`).join('')}</div>
            <button class="btn ghost sq" id="ex-full" aria-label="Schermo intero">${ic('full')}</button>
          </div>
        </div>
        <div class="mapcard">
          ${Anatomy.map(x.pri, x.sec)}
          <div class="legend">
            <div><span class="dot" style="background:var(--hot)"></span><b>Primari:</b> ${x.pri.map(m => M[m]).join(', ')}</div>
            ${x.sec.length ? `<div><span class="dot" style="background:var(--hot-2)"></span><b>Secondari:</b> ${x.sec.map(m => M[m]).join(', ')}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="info">
        <div>
          <h2>Come si esegue</h2>
          <ol>${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        <div>
          <h2>Prescrizione consigliata</h2>
          <div class="rx"><div><b>${x.sets}</b><span>serie</span></div><div><b>${esc(x.reps)}</b><span>ripetizioni</span></div><div><b>${x.rest} s</b><span>recupero</span></div><div><b>${esc(x.tempo)}</b><span>tempo</span></div></div>
          ${tempo ? `<p class="muted small">Tempo ${x.tempo}: ${tempo[1]} s nella fase di discesa, ${tempo[2]} s di pausa, ${tempo[3]} s nella fase di spinta.</p>` : ''}
          <h3>Respirazione</h3><p>${esc(x.br)}</p>
        </div>
        <div><h2>Errori da evitare</h2><ul>${x.errs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
        <div><h2>Consigli del coach</h2><ul>${x.tips.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
      </div>
      <div class="actions">
        <label class="sel-wrap"><span class="sr">Giorno del piano</span><select id="ex-day">${p.days.map((d, i) => `<option value="${i}">${esc(d.name)}</option>`).join('')}</select></label>
        <button class="btn red" id="ex-add">${ic('plus')}Aggiungi al piano</button>
        <button class="btn ghost" id="ex-ask">${ic('spark')}Chiedi al coach</button>
        <a class="btn ghost" href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.yt)}" target="_blank" rel="noopener">${ic('ext')}Video tutorial su YouTube</a>
      </div>
      <div class="info">
        <div>
          <h2>Il tuo storico</h2>
          ${h.length ? `<div class="rx"><div><b>${setTxt(best.best)}</b><span>miglior serie</span></div>${best.best.kg ? `<div><b>${num(best.best.v)} kg</b><span>massimale stimato (1RM)</span></div>` : ''}<div><b>${h.length}</b><span>sedute</span></div></div>
            <div class="hist" aria-label="Migliori serie delle ultime sedute">${last5.map(r => `<div style="height:${Math.max(8, r.best.v / mx * 100)}%" title="${fmtD(r.date)}"><span>${r.best.sec ? r.best.sec + 's' : r.best.kg ? num(r.best.kg) : r.best.reps}</span></div>`).join('')}</div>
            <p class="muted small">Barre: la serie migliore di ogni seduta (kg, secondi o ripetizioni).</p>`
        : `<p class="muted">Ancora nessuna serie registrata. Completa un allenamento con questo esercizio e qui vedrai carichi e massimale stimato.</p>`}
        </div>
      </div>`;
    const stage = $('#ex-stage'), seek = $('#ex-seek'); let lab = null;
    const pl = mount(stage, x, 'view', {
      onFrame: smp => {
        if (smp.lab !== lab) { lab = smp.lab; $('#ex-phase').textContent = lab; $('#ex-eff').style.width = Math.round(smp.act * 100) + '%'; }
        if (!seek.matches(':active')) seek.value = Math.round(smp.frac * 1000);
      }
    });
    const badge = document.createElement('span'); badge.className = 'badge'; badge.id = 'ex-badge'; badge.textContent = 'Vista laterale · vettoriale 4K'; stage.append(badge);
    $('#ex-play').onclick = () => { const on = pl.toggle(); $('#ex-play').innerHTML = ic(on ? 'pause' : 'play'); $('#ex-play').setAttribute('aria-label', on ? 'Pausa' : 'Riproduci'); };
    seek.oninput = () => { pl.pause(); $('#ex-play').innerHTML = ic('play'); pl.seek(seek.value / 1000); };
    $$('.seg button', $('#ex-body')).forEach(b => b.onclick = () => { pl.setSpeed(+b.dataset.s); $$('.seg button').forEach(c => c.classList.toggle('on', c === b)); $('#ex-badge').textContent = +b.dataset.s === .5 ? 'Rallentatore 0,5×' : 'Vista laterale · vettoriale 4K'; });
    $('#ex-full').onclick = () => { const r = stage.requestFullscreen ? stage.requestFullscreen() : (stage.webkitRequestFullscreen && stage.webkitRequestFullscreen()); if (r && r.catch) r.catch(() => toast('Schermo intero non disponibile qui')); };
    $('#ex-add').onclick = () => {
      const di = +$('#ex-day').value, np = clone(plan());
      if (np.days[di].ex.some(e => e.id === id)) { toast('È già in questo giorno'); return; }
      np.days[di].ex.push(E(id, x.sets, x.reps, x.rest)); setPlan(np); toast(`Aggiunto a ${np.days[di].name}`);
    };
    $('#ex-ask').onclick = () => { $('#chat-in').value = `Dammi i 3 consigli più importanti per eseguire bene «${x.n}» e come scegliere il carico giusto per me.`; location.hash = 'coach'; setTimeout(() => $('#chat-in').focus(), 50); };
  }

  // =====================================================================
  //                                PIANO
  // =====================================================================
  $('#plan-preset').innerHTML = `<option value="">Programmi pronti…</option>` + Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
  function setPlan(np, undo = true) {
    if (!S.loaded) { toast('Sto ancora caricando i tuoi dati, riprova tra un attimo'); return; }
    if (undo) planHist.push(clone(plan()));
    S.plan = np; save('plan', np);
    if (cur.v === 'piano') vPiano();
    $('#plan-undo').disabled = !planHist.length;
  }
  const exOptions = () => GROUPS.map(g => `<optgroup label="${g}">${X.filter(x => x.g === g).map(x => `<option value="${x.id}">${esc(x.n)}</option>`).join('')}</optgroup>`).join('');
  function vPiano() {
    const p = plan();
    $('#plan-name').textContent = p.name;
    $('#plan-notes').textContent = p.notes || '';
    $('#plan-undo').disabled = !planHist.length;
    const opts = exOptions();
    $('#days').innerHTML = p.days.map((d, di) => `
      <div class="day" data-d="${di}">
        <div class="day-h"><input data-f="name" value="${esc(d.name)}" aria-label="Nome del giorno"><button class="btn ghost sq" data-act="delday" aria-label="Elimina giorno">${ic('trash')}</button></div>
        <p class="muted small">${esc(d.focus || '')} · circa ${estMin(d)} min</p>
        ${d.ex.map((e, ei) => { const x = byId[e.id]; if (!x) return ''; return `
          <div class="pe" data-e="${ei}">
            <a class="thumb" href="#ex-${x.id}" aria-label="${esc(x.n)}">${thumb(x.id)}</a>
            <div>
              <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><h4><a href="#ex-${x.id}">${esc(x.n)}</a></h4>
                <div class="tools"><button data-act="up" aria-label="Sposta su">${ic('up')}</button><button data-act="down" aria-label="Sposta giù">${ic('down')}</button><button data-act="rm" aria-label="Rimuovi">${ic('x')}</button></div></div>
              <div class="nums">
                <label>Serie <input data-f="sets" type="number" min="1" max="10" inputmode="numeric" value="${esc(e.sets)}"></label>
                <label>Rip. <input data-f="reps" class="w" value="${esc(e.reps)}"></label>
                <label>Rec. <input data-f="rest" type="number" min="0" max="600" step="15" inputmode="numeric" value="${esc(e.rest)}">s</label>
              </div>
              ${e.note ? `<p class="note">${esc(e.note)}</p>` : ''}
            </div>
          </div>`; }).join('')}
        <select class="addex" data-act="add" aria-label="Aggiungi esercizio"><option value="">+ Aggiungi esercizio</option>${opts}</select>
      </div>`).join('') + `<button class="day btn ghost" id="add-day" style="min-height:120px">${ic('plus')}Aggiungi giorno</button>`;
  }
  $('#days').addEventListener('change', e => {
    const t = e.target, dEl = t.closest('.day'); if (!dEl || !dEl.dataset.d) return;
    const di = +dEl.dataset.d, np = clone(plan());
    if (t.dataset.act === 'add') { if (!t.value) return; const x = byId[t.value]; np.days[di].ex.push(E(x.id, x.sets, x.reps, x.rest)); setPlan(np); return; }
    const f = t.dataset.f; if (!f) return;
    if (f === 'name') { np.days[di].name = t.value.trim() || np.days[di].name; }
    else { const ei = +t.closest('.pe').dataset.e; let v = t.value.trim(); if (f !== 'reps') v = Math.max(f === 'sets' ? 1 : 0, Math.min(f === 'sets' ? 10 : 600, parseInt(v, 10) || 0)); np.days[di].ex[ei][f] = v; }
    planHist.push(clone(plan())); S.plan = np; save('plan', np); $('#plan-undo').disabled = false;
  });
  $('#days').addEventListener('click', e => {
    if (e.target.closest('#add-day')) { const np = clone(plan()); np.days.push({ name: `Giorno ${String.fromCharCode(65 + np.days.length)}`, focus: 'Personalizzato', ex: [] }); setPlan(np); return; }
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const di = +b.closest('.day').dataset.d, np = clone(plan()), act = b.dataset.act;
    if (act === 'delday') { if (np.days.length <= 1) { toast('Serve almeno un giorno'); return; } np.days.splice(di, 1); setPlan(np); toast('Giorno eliminato. Puoi annullare.'); return; }
    const ei = +b.closest('.pe').dataset.e, list = np.days[di].ex;
    if (act === 'rm') list.splice(ei, 1);
    if (act === 'up' && ei > 0) [list[ei - 1], list[ei]] = [list[ei], list[ei - 1]];
    if (act === 'down' && ei < list.length - 1) [list[ei + 1], list[ei]] = [list[ei], list[ei + 1]];
    setPlan(np);
  });
  $('#plan-undo').addEventListener('click', () => { if (!planHist.length) return; const prev = planHist.pop(); setPlan(prev, false); toast('Modifica annullata'); });
  $('#plan-preset').addEventListener('change', e => { const k = e.target.value; e.target.value = ''; if (!k) return; setPlan(clone(PRESETS[k])); UI.day = 0; toast(`Piano «${PRESETS[k].name}» attivato. Puoi annullare.`); });
  let planCtl = null;
  $('#plan-stop').addEventListener('click', () => planCtl && planCtl.abort());
  $('#plan-gen').addEventListener('click', async () => {
    const s = await AI(); if (!s) { S.aiOff = true; applyAiOff(); return; }
    const p = S.profile, ok = EQ_OK[p.equip];
    const lib = X.filter(x => !ok || ok.includes(x.eq));
    const req = $('#plan-req').value.trim();
    const prompt = `${RULES()}\n\nCrea un programma di allenamento settimanale per questa persona${req ? `. Richieste particolari: «${req}»` : ''}.\nRegole: esattamente ${p.days} giorni; da 4 a 7 esercizi per giorno; durata di ogni seduta vicina a ${p.minutes} minuti; solo esercizi di questa libreria (usa l’id): \n${lib.map(x => `${x.id}: ${x.n} (${x.g}, ${EQ[x.eq]}, livello ${x.lvl}/3)`).join('\n')}\n` +
      `Rispondi SOLO con JSON in questa forma: {"name":"Nome breve del programma","notes":"consigli di progressione, max 240 caratteri","days":[{"name":"Giorno A · Spinta","focus":"muscoli principali","ex":[{"id":"panca","sets":4,"reps":"6-8","rest":150,"note":"breve, facoltativa"}]}]}`;
    planCtl = new AbortController();
    const st = $('#plan-status'); $('#plan-gen').disabled = true; $('#plan-stop').hidden = false; st.textContent = 'Il coach sta progettando il tuo piano…';
    try {
      const out = await s.json(prompt, { modelTier: 'default', signal: planCtl.signal, onText: ({ text }) => { st.textContent = `Il coach sta scrivendo il piano… ${Math.min(99, Math.round(text.length / 25))}%`; } });
      const np = cleanPlan(out, p.days);
      if (!np) throw { code: 'invalid_json' };
      st.textContent = '';
      previewPlan(np);
    } catch (e) { st.textContent = e && e.code === 'cancelled' ? 'Generazione fermata.' : aiFail(e); }
    $('#plan-gen').disabled = S.aiOff; $('#plan-stop').hidden = true; planCtl = null;
  });
  function cleanPlan(o, nd) {
    if (!o || !Array.isArray(o.days)) return null;
    const days = o.days.slice(0, 7).map((d, i) => ({
      name: String(d.name || `Giorno ${i + 1}`).slice(0, 60), focus: String(d.focus || '').slice(0, 80),
      ex: (Array.isArray(d.ex) ? d.ex : []).filter(e => e && byId[e.id]).slice(0, 9).map(e => E(e.id, Math.max(1, Math.min(8, parseInt(e.sets, 10) || byId[e.id].sets)), String(e.reps || byId[e.id].reps).slice(0, 20), Math.max(20, Math.min(300, parseInt(e.rest, 10) || byId[e.id].rest)), String(e.note || '').slice(0, 120)))
    })).filter(d => d.ex.length);
    if (!days.length) return null;
    return { name: String(o.name || 'Piano del coach').slice(0, 60), notes: String(o.notes || '').slice(0, 300), days, by: 'ai' };
  }
  function previewPlan(np) {
    modal(`<h2>${ic('spark')}${esc(np.name)}</h2><p class="muted">${esc(np.notes)}</p>
      ${np.days.map(d => `<h3>${esc(d.name)}</h3><p class="muted small">${esc(d.focus)}</p><ul>${d.ex.map(e => `<li><b>${esc(byId[e.id].n)}</b> · ${e.sets} × ${esc(e.reps)} · rec. ${e.rest} s${e.note ? ` · <span class="muted">${esc(e.note)}</span>` : ''}</li>`).join('')}</ul>`).join('')}
      <div class="row" style="margin-top:16px"><button class="btn red" id="pp-ok" autofocus>${ic('check')}Usa questo piano</button><button class="btn ghost" id="pp-no">Scarta</button></div>`, c => {
      $('#pp-ok', c).onclick = () => { setPlan(np); UI.day = 0; closeModal(); toast('Nuovo piano attivo. Puoi annullare.'); };
      $('#pp-no', c).onclick = closeModal;
    });
  }

  // =====================================================================
  //                                COACH
  // =====================================================================
  const SUGG = ['Come imposto la progressione dei carichi?', 'Ho solo 30 minuti oggi: cosa faccio?', 'Cosa mangio prima e dopo l’allenamento?', 'Come miglioro la tecnica dello squat?', 'In panca mi fa male la spalla: cosa cambio?', 'Quanto recupero tra le serie per il mio obiettivo?', 'Analizza i miei ultimi allenamenti'];
  let chatCtl = null;
  function vCoach() {
    const box = $('#chat');
    if (!S.chat.length) {
      box.innerHTML = `<div class="hello-card"><div class="thumb">${thumb('kbswing')}</div><div><h3>Ciao${S.profile.name ? ' ' + esc(S.profile.name) : ''}, sono il tuo coach.</h3><p>Chiedimi della tecnica, dei carichi da usare, di come adattare il piano o di cosa mangiare. Conosco il tuo profilo e i tuoi allenamenti.</p></div></div>`;
    } else box.innerHTML = S.chat.map(m => `<div class="msg ${m.r === 'u' ? 'u' : 'a'}">${m.r === 'u' ? esc(m.t).replace(/\n/g, '<br>') : `<div class="aitxt">${md(m.t)}</div>`}</div>`).join('');
    $('#chat-sugg').innerHTML = SUGG.map(s => `<button class="chip" type="button">${esc(s)}</button>`).join('');
    requestAnimationFrame(() => { $('#main').scrollTop = $('#main').scrollHeight; });
  }
  $('#chat-sugg').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $('#chat-in').value = b.textContent; sendChat(); });
  $('#chat-form').addEventListener('submit', e => { e.preventDefault(); sendChat(); });
  $('#chat-in').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });
  $('#chat-in').addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(160, e.target.scrollHeight) + 'px'; });
  $('#chat-stop').addEventListener('click', () => chatCtl && chatCtl.abort());
  $('#chat-clear').addEventListener('click', () => { if (chatCtl) chatCtl.abort(); S.chat = []; if (S.loaded) save('chat', { msgs: [] }); vCoach(); });
  async function sendChat() {
    const inp = $('#chat-in'), t = inp.value.trim(); if (!t || chatCtl) return;
    const s = await AI(); if (!s) { S.aiOff = true; applyAiOff(); return; }
    S.chat.push({ r: 'u', t }); inp.value = ''; inp.style.height = 'auto';
    vCoach();
    const bub = document.createElement('div'); bub.className = 'msg a think'; bub.textContent = 'Il coach sta pensando…'; $('#chat').append(bub);
    $('#main').scrollTop = $('#main').scrollHeight;
    chatCtl = new AbortController(); $('#chat-send').hidden = true; $('#chat-stop').hidden = false;
    const turns = [{ role: 'user', content: RULES() + '\n\nOra rispondi ai messaggi della persona.' }, ...S.chat.slice(-16).map(m => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }))];
    try {
      const { text, truncated } = await s(turns, { modelTier: 'default', cache: false, signal: chatCtl.signal, onText: ({ text }) => { bub.className = 'msg a'; bub.innerHTML = `<div class="aitxt">${md(text)}</div>`; const m = $('#main'); if (m.scrollHeight - m.scrollTop - m.clientHeight < 200) m.scrollTop = m.scrollHeight; } });
      S.chat.push({ r: 'a', t: text + (truncated ? '\n\n(Risposta interrotta: chiedimi di continuare.)' : '') });
      S.chat = S.chat.slice(-40);
      if (S.loaded) save('chat', { msgs: S.chat });
    } catch (e) {
      if (e && e.text) { S.chat.push({ r: 'a', t: e.text + '\n\n(interrotta)' }); }
      bub.className = 'msg a err';
      bub.textContent = e && e.code === 'cancelled' ? 'Risposta fermata.' : aiFail(e);
      if (e && e.text) vCoach();
    }
    chatCtl = null; $('#chat-send').hidden = false; $('#chat-stop').hidden = true;
  }

  // =====================================================================
  //                              PROGRESSI
  // =====================================================================
  let wro = null;
  function vProgressi() {
    const body = $('#prog-body');
    if (wro) { wro.disconnect(); wro = null; }
    if (!S.sessions.length) {
      body.innerHTML = `<div class="two" style="align-items:center"><div><h1>I tuoi progressi</h1><p style="font-size:19px">Qui vedrai volume settimanale, record personali, frequenza e l’andamento del peso. Completa il primo allenamento per iniziare.</p><div class="row"><a class="btn red big" href="#oggi">${ic('play')}Vai all’allenamento di oggi</a></div></div><div class="stage">${Rig.still(byId.stacco, .45, { act: 1 })}</div></div>${weightBlock()}`;
      drawWeights(); return;
    }
    const st = stats(), ss = sorted();
    const weeks = []; const m0 = monday(new Date());
    for (let i = 7; i >= 0; i--) { const d = new Date(m0); d.setDate(m0.getDate() - i * 7); const k = dstr(d); weeks.push({ k, d, v: S.sessions.filter(s => weekKey(s.date) === k).reduce((a, s) => a + sessVol(s), 0), n: S.sessions.filter(s => weekKey(s.date) === k).length }); }
    const wNow = weeks[7].v, wPrev = weeks[6].v, mxw = Math.max(1, ...weeks.map(w => w.v));
    const finding = wPrev > 0 ? `${wNow >= wPrev ? '+' : '−'}${Math.abs(Math.round((wNow - wPrev) / wPrev * 100))}% di volume rispetto alla settimana scorsa` : `${st.total} ${st.total === 1 ? 'allenamento completato' : 'allenamenti completati'}: continua così`;
    // record per esercizio
    const recs = [];
    for (const id of new Set(S.sessions.flatMap(s => (s.entries || []).map(e => e.id)))) { if (!byId[id]) continue; const h = exHist(id); const b = h.reduce((a, r) => (!a || r.best.v > a.best.v) ? r : a, null); if (b) recs.push({ id, b }); }
    recs.sort((a, b) => (b.b.best.kg ? b.b.best.v : 0) - (a.b.best.kg ? a.b.best.v : 0));
    // calendario 12 settimane
    const start = new Date(m0); start.setDate(m0.getDate() - 11 * 7);
    const byDate = {}; S.sessions.forEach(s => byDate[s.date] = (byDate[s.date] || 0) + 1);
    let heat = ''; for (let i = 0; i < 84; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const k = dstr(d), n = byDate[k] || 0; heat += `<i class="${n ? 'l2' : ''} ${k === today() ? 'now' : ''}" title="${fmtShort(d)}${n ? ': allenamento' : ''}"></i>`; }
    body.innerHTML = `
      <h1 class="finding">${finding}</h1>
      <div class="kpis">
        <div class="kpi acc"><b>${st.total}</b><span>Allenamenti totali</span></div>
        <div class="kpi"><b>${st.thisWeek.length}/${S.profile.days}</b><span>Questa settimana</span></div>
        ${(() => { const v = S.sessions.reduce((a, s) => a + sessVol(s), 0); return v >= 1000 ? `<div class="kpi"><b>${(Math.round(v / 100) / 10).toLocaleString('it-IT')} t</b><span>Tonnellate sollevate</span></div>` : `<div class="kpi"><b>${num(v)} kg</b><span>Volume sollevato</span></div>`; })()}
        <div class="kpi"><b>${st.prs}</b><span>Record battuti</span></div>
      </div>
      <div class="pgrid">
        <div><h2>Volume per settimana</h2><div class="bars">${weeks.map((w, i) => `<div class="bar ${i === 7 ? 'cur' : ''}"><span>${fmtShort(w.d)}</span><div class="tr"><i style="width:${w.v / mxw * 100}%"></i></div><span class="v">${num(w.v)} kg</span></div>`).join('')}</div></div>
        <div><h2>Frequenza · 12 settimane</h2><div class="heat" style="grid-template-rows:repeat(7,auto);grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);grid-template-columns:none">${heat}</div><p class="muted small" style="margin-top:8px">Ogni colonna è una settimana, da lunedì a domenica. Serie attuale: ${st.streak} ${st.streak === 1 ? 'settimana' : 'settimane'} di fila.</p></div>
        <div><h2>${ic('trophy')}Record personali</h2>${recs.length ? `<table class="stack"><thead><tr><th>Esercizio</th><th>Miglior serie</th><th class="num">1RM stimato</th><th>Data</th></tr></thead><tbody>${recs.slice(0, 12).map(r => `<tr><td><a href="#ex-${r.id}">${esc(byId[r.id].n)}</a></td><td>${setTxt(r.b.best)}</td><td class="num">${r.b.best.kg ? num(r.b.best.v) + ' kg' : '—'}</td><td>${fmtD(r.b.date)}</td></tr>`).join('')}</tbody></table>` : ''}</div>
        <div>${weightBlock()}</div>
      </div>
      <div class="ai-box"><h2>${ic('spark')}Analisi del coach</h2><div id="prog-ai" class="aitxt"><p class="muted">Il coach legge i tuoi ultimi allenamenti e ti dice cosa sta funzionando e cosa cambiare.</p></div><button class="btn red" id="prog-ai-btn" ${S.aiOff ? 'disabled' : ''}>${ic('spark')}Analizza i miei progressi</button></div>
      <h2 style="margin-top:32px">Storico allenamenti</h2>
      <div>${ss.map(s => `<details class="sess"><summary>${esc(s.dayName)} <span>${fmtD(s.date)} · ${fmtDur(s.dur || 0)} · ${num(sessVol(s))} kg${s.prs && s.prs.length ? ` · ${s.prs.length} record` : ''}</span></summary><div class="sd">${(s.entries || []).map(e => `<p><b>${esc(byId[e.id] ? byId[e.id].n : e.id)}:</b> ${e.sets.map(setTxt).join(' · ')}</p>`).join('')}${s.rpe ? `<p class="muted">Fatica percepita ${s.rpe}/10</p>` : ''}${s.note ? `<p class="muted">Note: ${esc(s.note)}</p>` : ''}<button class="btn ghost" data-del="${esc(s.id)}" style="margin-top:6px">${ic('trash')}Elimina</button></div></details>`).join('')}</div>`;
    drawWeights();
    $('#prog-ai-btn').onclick = analyze;
  }
  function weightBlock() {
    const w = [...S.weights].sort((a, b) => a.date < b.date ? -1 : 1);
    const last = w[w.length - 1], first = w[0];
    return `<h2>Peso corporeo</h2>
      <form class="row" id="w-form"><label class="sr" for="w-in">Peso di oggi in kg</label><input id="w-in" type="number" step="0.1" min="30" max="250" inputmode="decimal" placeholder="Peso di oggi (kg)" style="flex:1 1 160px"><button class="btn ink">${ic('plus')}Registra</button></form>
      ${w.length ? `<p class="muted small" style="margin-top:8px">Ultimo: <b>${String(last.kg).replace('.', ',')} kg</b> (${fmtD(last.date)})${w.length > 1 ? ` · ${last.kg - first.kg >= 0 ? '+' : ''}${(last.kg - first.kg).toFixed(1).replace('.', ',')} kg dal ${fmtD(first.date)}` : ''}</p><svg class="wchart" id="wchart" role="img" aria-label="Andamento del peso"></svg>` : `<p class="muted small" style="margin-top:8px">Registra il peso una volta a settimana, alla stessa ora, per vedere l’andamento.</p>`}`;
  }
  function drawWeights() {
    const f = $('#w-form');
    if (f) f.onsubmit = async e => {
      e.preventDefault(); const v = parseFloat(String($('#w-in').value).replace(',', '.')); if (!(v > 30 && v < 250)) { toast('Inserisci un peso valido'); return; }
      if (!S.loaded) { toast('Sto ancora caricando i tuoi dati'); return; }
      const d = today(); S.weights = S.weights.filter(x => x.date !== d).concat([{ id: d, date: d, kg: v }]);
      try { await Store.put('weights', d, { date: d, kg: v }); toast('Peso registrato'); } catch (er) { toast('Salvataggio non riuscito'); }
      if (S.profile.weight != v) { S.profile.weight = v; save('profile', S.profile); }
      vProgressi();
    };
    const svg = $('#wchart'); if (!svg) return;
    const draw = () => {
      const w = [...S.weights].sort((a, b) => a.date < b.date ? -1 : 1).slice(-30); const W = svg.clientWidth || 300, H = 160, pd = 26;
      if (w.length < 2) { svg.innerHTML = ''; return; }
      const lo = Math.min(...w.map(x => x.kg)) - .5, hi = Math.max(...w.map(x => x.kg)) + .5;
      const xs = i => pd + i * (W - pd * 2) / (w.length - 1), ys = v => H - pd - (v - lo) / (hi - lo) * (H - pd * 2);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = `<path d="M${w.map((x, i) => `${xs(i).toFixed(1)} ${ys(x.kg).toFixed(1)}`).join('L')}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>` +
        w.map((x, i) => `<circle cx="${xs(i).toFixed(1)}" cy="${ys(x.kg).toFixed(1)}" r="4" fill="var(--bg)" stroke="var(--red)" stroke-width="2.5"/>`).join('') +
        `<text x="${pd}" y="14" font-size="13" fill="currentColor" opacity=".7">${hi.toFixed(1).replace('.', ',')} kg</text><text x="${pd}" y="${H - 6}" font-size="13" fill="currentColor" opacity=".7">${lo.toFixed(1).replace('.', ',')} kg</text>`;
    };
    wro = new ResizeObserver(draw); wro.observe(svg);
  }
  $('#prog-body').addEventListener('click', async e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const id = b.dataset.del;
    modal(`<h2>Eliminare questo allenamento?</h2><p class="muted">Verrà tolto dallo storico e dalle statistiche. Non si può annullare.</p><div class="row"><button class="btn red" id="d-ok">Elimina</button><button class="btn ghost" id="d-no" autofocus>Annulla</button></div>`, c => {
      $('#d-no', c).onclick = closeModal;
      $('#d-ok', c).onclick = async () => { closeModal(); try { await Store.del('sessions', id); S.sessions = S.sessions.filter(s => s.id !== id); toast('Allenamento eliminato'); vProgressi(); } catch (er) { toast('Non riesco a eliminarlo ora'); } };
    });
  });
  async function analyze() {
    const s = await AI(); if (!s) { S.aiOff = true; applyAiOff(); return; }
    const out = $('#prog-ai'), btn = $('#prog-ai-btn'); btn.disabled = true; out.innerHTML = '<p class="muted">Il coach sta analizzando…</p>';
    const st = stats();
    try {
      await s(`${RULES()}\n\nStatistiche: ${st.total} allenamenti totali, ${st.thisWeek.length} questa settimana su ${S.profile.days} previsti, serie di ${st.streak} settimane, ${st.prs} record personali. Pesate corporee: ${S.weights.slice(-8).map(w => w.date + ' ' + w.kg + 'kg').join(', ') || 'nessuna'}.\nAnalizza i progressi: 1) cosa sta andando bene, 2) cosa migliorare (frequenza, carichi, equilibrio tra gruppi muscolari), 3) tre azioni concrete per la prossima settimana con i carichi suggeriti. Massimo 220 parole.`, { modelTier: 'default', cache: false, onText: ({ text }) => { out.innerHTML = md(text); } });
    } catch (e) { out.innerHTML = `<p>${esc(aiFail(e))}</p>`; }
    btn.disabled = S.aiOff;
  }

  // =====================================================================
  //                               PROFILO
  // =====================================================================
  const PF = { name: 'p-name', goal: 'p-goal', level: 'p-level', days: 'p-days', minutes: 'p-min', equip: 'p-equip', age: 'p-age', height: 'p-height', weight: 'p-weight', sex: 'p-sex', injuries: 'p-inj', voice: 'p-voice', beep: 'p-beep' };
  function vProfilo() {
    for (const [k, id] of Object.entries(PF)) { const el = document.getElementById(id); if (el.type === 'checkbox') el.checked = !!S.profile[k]; else el.value = S.profile[k] ?? ''; }
    $('#p-days-v').textContent = S.profile.days;
    $('#data-where').textContent = Store.mode === 'db' ? 'I tuoi dati sono salvati in modo privato sul tuo account Claude: li vedi solo tu, da qualsiasi dispositivo.' : 'I tuoi dati sono salvati solo in questo browser. Apri l’app da Claude con il tuo account per averli su tutti i dispositivi.';
  }
  $('#prof').addEventListener('input', e => { if (e.target.id === 'p-days') $('#p-days-v').textContent = e.target.value; });
  $('#prof').addEventListener('change', e => {
    const k = Object.keys(PF).find(k => PF[k] === e.target.id); if (!k) return;
    const el = e.target; let v = el.type === 'checkbox' ? el.checked : el.value;
    if (['days', 'minutes'].includes(k)) v = parseInt(v, 10);
    if (['age', 'height', 'weight'].includes(k)) v = v === '' ? '' : Math.round(parseFloat(String(v).replace(',', '.')) * 10) / 10 || '';
    if (typeof v === 'string') v = v.slice(0, 300);
    S.profile[k] = v;
    if (save('profile', S.profile)) toast('Profilo salvato');
    else vProfilo();
  });
  $('#data-copy').addEventListener('click', async () => {
    const data = JSON.stringify({ profilo: S.profile, piano: plan(), allenamenti: sorted(), peso: S.weights }, null, 2);
    try { await navigator.clipboard.writeText(data); toast('Dati copiati negli appunti'); }
    catch (e) { modal(`<h2>I tuoi dati</h2><p class="muted">Seleziona e copia il testo.</p><textarea rows="12" style="width:100%" readonly>${esc(data)}</textarea><div class="row" style="margin-top:12px"><button class="btn" id="cp-x">Chiudi</button></div>`, c => { $('#cp-x', c).onclick = closeModal; }); }
  });
  $('#data-wipe').addEventListener('click', () => {
    modal(`<h2>Cancellare lo storico?</h2><p class="muted">Elimina tutti gli allenamenti, le pesate e la chat col coach. Profilo e piano restano. Non si può annullare.</p><div class="row"><button class="btn red" id="w-ok">Cancella tutto</button><button class="btn ghost" id="w-no" autofocus>Annulla</button></div>`, c => {
      $('#w-no', c).onclick = closeModal;
      $('#w-ok', c).onclick = async () => {
        closeModal(); if (!S.loaded) return;
        try { for (const s of S.sessions) await Store.del('sessions', s.id); for (const w of S.weights) await Store.del('weights', w.id); S.sessions = []; S.weights = []; S.chat = []; save('chat', { msgs: [] }); toast('Storico cancellato'); }
        catch (e) { toast('Cancellazione non completata: riprova'); }
      };
    });
  });

  // =====================================================================
  //                          SESSIONE GUIDATA
  // =====================================================================
  let clockT = null, lastRem = null;
  function startSession(di) {
    const p = plan(), day = p.days[di] || p.days[0];
    if (!day.ex.length) { toast('Questo giorno non ha esercizi: aggiungili nel piano'); return; }
    active = {
      start: Date.now(), elapsed: 0, resumeAt: Date.now(), dayIdx: di, dayName: day.name, planName: p.name, i: 0, rest: null, work: null,
      entries: day.ex.filter(e => byId[e.id]).map(e => {
        const h = exHist(e.id), last = h[h.length - 1], timed = byId[e.id].timed || /\d\s*s\b/.test(String(e.reps));
        const n = Math.max(1, +e.sets || 3);
        return { id: e.id, timed, target: { sets: n, reps: e.reps, rest: +e.rest || 60 }, sets: Array.from({ length: n }, (_, k) => { const ls = last && (last.sets[k] || last.sets[last.sets.length - 1]); return timed ? { sec: ls && ls.sec ? ls.sec : (firstInt(e.reps) || 30), done: false } : { kg: ls && ls.kg ? ls.kg : '', reps: firstInt(e.reps) || '', done: false }; }) };
      })
    };
    saveDraft(); openSession();
    const e0 = active.entries[0];
    say(`Iniziamo ${day.name}. Primo esercizio: ${byId[e0.id].n}, ${e0.target.sets} serie da ${String(e0.target.reps).replace('-', ' a ')}.`);
  }
  function saveDraft() { if (active) Store.draft.set(active); }
  function openSession() {
    if (!active) return;
    if (!active.resumeAt) active.resumeAt = Date.now();
    $('#session').hidden = false; document.body.style.overflow = 'hidden';
    $('#s-voice').innerHTML = ic(S.profile.voice ? 'voice' : 'mute');
    renderSession();
    clearInterval(clockT); clockT = setInterval(tick, 250); tick();
  }
  const elapsed = () => active ? active.elapsed + (active.resumeAt ? (Date.now() - active.resumeAt) / 1000 : 0) : 0;
  function pauseSession() {
    if (!active) return;
    active.elapsed = elapsed(); active.resumeAt = null; active.rest = null; active.work = null;
    saveDraft(); closeSession();
  }
  function closeSession() { $('#session').hidden = true; clearInterval(clockT); kill(p => p.scope === 'session'); if (cur.v === 'oggi') vOggi(); }
  function renderSession() {
    const a = active, n = a.entries.length, e = a.entries[a.i], x = byId[e.id];
    $('#s-day').textContent = a.dayName;
    const tot = a.entries.reduce((s, q) => s + q.sets.length, 0), dn = a.entries.reduce((s, q) => s + q.sets.filter(z => z.done).length, 0);
    $('#s-bar').style.width = (dn / tot * 100) + '%';
    const h = exHist(e.id), last = h[h.length - 1];
    $('#s-body').innerHTML = `
      <div class="s-grid">
        <div>
          <div class="s-pills scroll">${a.entries.map((q, i) => `<button data-go="${i}" class="${i === a.i ? 'on' : q.sets.every(z => z.done) ? 'done' : ''}">${i + 1}. ${esc(byId[q.id].n)}</button>`).join('')}</div>
          <div class="player"><div class="stage" id="s-stage"></div><div class="phase"><span class="effort"><i id="s-eff"></i></span><span id="s-phase"></span></div></div>
        </div>
        <div class="s-ex">
          <p class="muted" style="margin:0">Esercizio ${a.i + 1} di ${n} · ${x.g} · ${x.pri.map(m => M[m]).join(', ')}</p>
          <h2>${esc(x.n)}</h2>
          <div class="row"><span class="tag hot">${e.target.sets} × ${esc(e.target.reps)}</span><span class="tag">${ic('timer')} recupero ${e.target.rest} s</span><span class="tag">tempo ${esc(x.tempo)}</span></div>
          <p class="last">${last ? `Ultima volta (${fmtD(last.date)}): ${last.sets.map(setTxt).join(' · ')}` : 'Prima volta: scegli un carico con cui chiudi tutte le ripetizioni con 1–2 di margine.'}</p>
          <div class="rest" id="s-rest" hidden></div>
          <table class="sets"><thead><tr><th>Serie</th>${e.timed ? '<th>Secondi</th><th></th>' : '<th>Kg</th><th>Ripetizioni</th>'}<th><span class="sr">Fatto</span></th></tr></thead>
            <tbody>${e.sets.map((z, si) => `<tr class="${z.done ? 'done' : ''}" data-si="${si}"><td>${si + 1}</td>${e.timed ? `<td><input data-k="sec" type="number" inputmode="numeric" min="5" max="600" value="${esc(z.sec)}" aria-label="Secondi serie ${si + 1}"></td><td><button class="setbtn" data-timer="${si}" aria-label="Avvia timer serie ${si + 1}">${ic('timer')}</button></td>` : `<td><input data-k="kg" type="number" inputmode="decimal" step="0.5" min="0" value="${esc(z.kg)}" placeholder="kg" aria-label="Kg serie ${si + 1}"></td><td><input data-k="reps" type="number" inputmode="numeric" min="0" value="${esc(z.reps)}" placeholder="rip." aria-label="Ripetizioni serie ${si + 1}"></td>`}<td><button class="setbtn" data-done="${si}" aria-label="Serie ${si + 1} fatta">${ic('check')}</button></td></tr>`).join('')}</tbody></table>
          <button class="btn ghost" id="s-add">${ic('plus')}Aggiungi serie</button>
          <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">Come si esegue</summary><ol>${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="muted small">Errori da evitare: ${x.errs.map(esc).join(' · ')}</p></details>
          <div class="s-nav">
            <button class="btn ghost" id="s-prev" ${a.i === 0 ? 'disabled' : ''}>${ic('back')}Precedente</button>
            <button class="btn ghost" id="s-next" ${a.i === n - 1 ? 'disabled' : ''}>Successivo${ic('next')}</button>
          </div>
          <button class="btn red big" id="s-finish" style="width:100%;margin-top:10px">${ic('check')}Termina allenamento</button>
        </div>
      </div>`;
    kill(p => p.scope === 'session');
    let lab = null;
    mount($('#s-stage'), x, 'session', { onFrame: smp => { if (smp.lab !== lab) { lab = smp.lab; $('#s-phase').textContent = lab; $('#s-eff').style.width = Math.round(smp.act * 100) + '%'; } } });
    drawRest();
  }
  function drawRest() {
    const r = $('#s-rest'); if (!r || !active) return;
    const t = active.work || active.rest;
    if (!t) { r.hidden = true; r.innerHTML = ''; return; }
    const e = active.entries[active.i], nx = e.sets.findIndex(z => !z.done);
    const nextTxt = active.work ? `Tieni la posizione: serie ${active.work.si + 1}` : nx >= 0 ? `Prossima: serie ${nx + 1}${e.timed ? '' : e.sets[nx].kg ? ` · ${String(e.sets[nx].kg).replace('.', ',')} kg × ${e.sets[nx].reps || '?'}` : ''}` : (active.i < active.entries.length - 1 ? 'Esercizio completato' : 'Ultima serie fatta');
    if (!r.hidden && r.dataset.kind === (active.work ? 'w' : 'r')) return;
    r.dataset.kind = active.work ? 'w' : 'r';
    r.hidden = false;
    r.innerHTML = `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="10"/><circle id="ring-p" cx="60" cy="60" r="52" fill="none" stroke="${active.work ? 'var(--red)' : 'var(--yellow)'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><b id="ring-t">0:00</b></div>
      <div><h3 style="margin:0 0 4px">${active.work ? 'Sotto sforzo' : 'Recupero'}</h3><p style="margin:0 0 10px;opacity:.85">${esc(nextTxt)}</p>
      <div class="row">${active.work ? `<button class="btn red" data-r="end">Fine</button>` : `<button class="btn" data-r="-15">−15 s</button><button class="btn" data-r="15">+15 s</button><button class="btn red" data-r="skip">Salta</button>`}</div></div>`;
  }
  function tick() {
    if (!active) return;
    $('#s-clock').textContent = mmss(elapsed());
    const t = active.work || active.rest;
    if (!t) { lastRem = null; return; }
    const remMs = t.end - Date.now(), rem = Math.ceil(remMs / 1000);
    const rp = $('#ring-p'), rt = $('#ring-t');
    if (rp) rp.style.strokeDashoffset = (326.7 * (1 - Math.max(0, remMs) / (t.total * 1000))).toFixed(1);
    if (rt) rt.textContent = mmss(Math.max(0, rem)).replace(/^0(\d):/, '$1:');
    if (rem !== lastRem) {
      if (rem <= 3 && rem > 0) beep(660);
      if (active.rest && rem === 10 && t.total > 20) say('Dieci secondi.');
      lastRem = rem;
    }
    if (remMs <= 0) {
      beep(990, .4);
      if (active.work) { const si = active.work.si, e = active.entries[active.i]; active.work = null; markDone(e, si, true); say('Tempo! Serie completata.'); }
      else { active.rest = null; say('Vai! Prossima serie.'); drawRest(); }
      lastRem = null; saveDraft();
    }
  }
  function markDone(e, si, fromTimer) {
    const z = e.sets[si]; z.done = true;
    if (!e.timed && (z.reps === '' || z.reps === undefined)) z.reps = firstInt(e.target.reps) || 0;
    const all = e.sets.every(q => q.done), n = active.entries.length;
    active.rest = { end: Date.now() + e.target.rest * 1000, total: e.target.rest };
    if (all && active.i < n - 1) {
      active.i++; const nx = active.entries[active.i];
      say(`${fromTimer ? '' : 'Ottimo. '}Recupera ${e.target.rest} secondi. Prossimo esercizio: ${byId[nx.id].n}, ${nx.target.sets} serie da ${String(nx.target.reps).replace('-', ' a ')}.`);
    } else if (all) { active.rest = null; say('Esercizi completati! Premi termina allenamento per salvare.'); }
    else if (!fromTimer) say(`Serie ${si + 1} fatta. Recupero ${e.target.rest} secondi.`);
    saveDraft(); renderSession();
  }
  $('#s-body').addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k || !active) return;
    const si = +e.target.closest('tr').dataset.si, v = e.target.value;
    active.entries[active.i].sets[si][k] = v === '' ? '' : +v;
    saveDraft();
  });
  $('#s-body').addEventListener('click', e => {
    if (!active) return;
    const b = e.target.closest('button'); if (!b) return;
    const ent = active.entries[active.i];
    if (b.dataset.go !== undefined) { active.i = +b.dataset.go; active.work = null; saveDraft(); renderSession(); return; }
    if (b.dataset.done !== undefined) {
      const si = +b.dataset.done, z = ent.sets[si];
      if (z.done) { z.done = false; saveDraft(); renderSession(); return; }
      if (!ent.timed && !(+z.reps > 0)) { toast('Inserisci le ripetizioni fatte'); $(`tr[data-si="${si}"] input[data-k="reps"]`).focus(); return; }
      markDone(ent, si); return;
    }
    if (b.dataset.timer !== undefined) { const si = +b.dataset.timer, secs = +ent.sets[si].sec || 30; active.rest = null; active.work = { end: Date.now() + secs * 1000, total: secs, si }; say(`Via! ${secs} secondi.`); drawRest(); return; }
    if (b.dataset.r) {
      const r = b.dataset.r;
      if (r === 'skip') active.rest = null;
      else if (r === 'end') { const si = active.work.si; active.work = null; markDone(ent, si, true); return; }
      else if (active.rest) { active.rest.end += (+r) * 1000; active.rest.total = Math.max(1, active.rest.total + (+r)); }
      saveDraft(); drawRest(); tick(); return;
    }
    if (b.id === 's-add') { const l = ent.sets[ent.sets.length - 1]; ent.sets.push(ent.timed ? { sec: l ? l.sec : 30, done: false } : { kg: l ? l.kg : '', reps: l ? l.reps : '', done: false }); saveDraft(); renderSession(); return; }
    if (b.id === 's-prev' && active.i > 0) { active.i--; active.work = null; saveDraft(); renderSession(); return; }
    if (b.id === 's-next' && active.i < active.entries.length - 1) { active.i++; active.work = null; saveDraft(); renderSession(); say(`${byId[active.entries[active.i].id].n}.`); return; }
    if (b.id === 's-finish') finishPrompt();
  });
  $('#s-voice').addEventListener('click', () => { S.profile.voice = !S.profile.voice; $('#s-voice').innerHTML = ic(S.profile.voice ? 'voice' : 'mute'); if (!S.profile.voice) { try { tts && tts.stop(); speechSynthesis.cancel(); } catch (e) { } } if (S.loaded) save('profile', S.profile); toast(S.profile.voice ? 'Voce del coach attiva' : 'Voce del coach disattivata'); });
  $('#s-close').addEventListener('click', () => {
    modal(`<h2>Uscire dall’allenamento?</h2><p class="muted">Puoi metterlo in pausa e riprenderlo più tardi dalla schermata Oggi.</p><div class="row"><button class="btn ink" id="c-pause" autofocus>Metti in pausa</button><button class="btn red" id="c-fin">Termina e salva</button><button class="btn ghost" id="c-drop">Scarta</button></div>`, c => {
      $('#c-pause', c).onclick = () => { closeModal(); pauseSession(); };
      $('#c-fin', c).onclick = () => { closeModal(); finishPrompt(); };
      $('#c-drop', c).onclick = () => { closeModal(); active = null; Store.draft.clear(); closeSession(); toast('Allenamento scartato'); };
    });
  });
  function summary() {
    const a = active, prs = []; let vol = 0, sets = 0;
    const entries = a.entries.map(e => ({ id: e.id, sets: e.sets.filter(z => z.done).map(z => e.timed ? { sec: +z.sec || 0 } : { kg: +z.kg || 0, reps: +z.reps || 0 }) })).filter(e => e.sets.length);
    for (const e of entries) {
      sets += e.sets.length;
      let best = null;
      for (const z of e.sets) { vol += (z.kg || 0) * (z.reps || 0); const v = val(z); if (v > 0 && (!best || v > best.v)) best = { v, ...z }; }
      const prev = exHist(e.id).reduce((m, r) => Math.max(m, r.best.v), 0);
      if (best && prev > 0 && best.v > prev + 0.01) prs.push({ id: e.id, ...best });
    }
    return { entries, vol, sets, prs, dur: elapsed() };
  }
  function finishPrompt() {
    const sm = summary(); let rpe = 0;
    if (!sm.sets) { modal(`<h2>Nessuna serie completata</h2><p class="muted">Segna almeno una serie come fatta per salvare l’allenamento.</p><div class="row"><button class="btn" id="f-x" autofocus>Torna all’allenamento</button></div>`, c => { $('#f-x', c).onclick = closeModal; }); return; }
    modal(`<h2>${ic('fire')}Allenamento completato</h2>
      <div class="sum"><div><b>${fmtDur(sm.dur)}</b><span>durata</span></div><div><b>${sm.sets}</b><span>serie</span></div><div><b>${num(sm.vol)}</b><span>kg sollevati</span></div></div>
      ${sm.prs.length ? `<p><b>${ic('trophy')} Nuovi record:</b> ${sm.prs.map(p => `${esc(byId[p.id].n)} (${setTxt(p)})`).join(', ')}</p>` : ''}
      <p style="font-weight:700;margin:0">Quanto è stato faticoso? (1 = facilissimo, 10 = al limite)</p>
      <div class="rpe" id="f-rpe">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}" aria-label="Fatica ${i + 1}">${i + 1}</button>`).join('')}</div>
      <label class="field"><span>Note</span><textarea id="f-note" rows="2" placeholder="Come ti sei sentito, cosa cambiare…"></textarea></label>
      <div class="row" style="margin-top:14px"><button class="btn red" id="f-save">${ic('check')}Salva allenamento</button><button class="btn ghost" id="f-back">Continua ad allenarti</button></div>`, c => {
      $('#f-rpe', c).onclick = e => { const b = e.target.closest('button'); if (!b) return; rpe = +b.dataset.v; $$('#f-rpe button', c).forEach(x => x.classList.toggle('on', x === b)); };
      $('#f-back', c).onclick = closeModal;
      $('#f-save', c).onclick = async () => {
        if (!S.loaded) { toast('Sto ancora caricando i tuoi dati, riprova tra un attimo'); return; }
        const btn = $('#f-save', c); btn.disabled = true;
        const id = 's' + active.start;
        const doc = { date: dstr(new Date(active.start)), start: active.start, end: Date.now(), dur: Math.round(sm.dur), dayIdx: active.dayIdx, dayName: active.dayName, planName: active.planName, rpe, note: $('#f-note', c).value.trim().slice(0, 500), volume: Math.round(sm.vol), sets: sm.sets, prs: sm.prs.map(p => ({ id: p.id, kg: p.kg || 0, reps: p.reps || 0, sec: p.sec || 0 })), entries: sm.entries };
        try { await Store.put('sessions', id, doc); }
        catch (e) { btn.disabled = false; toast('Salvataggio non riuscito: riprova'); return; }
        S.sessions = S.sessions.filter(s => s.id !== id).concat([{ id, ...doc }]);
        active = null; Store.draft.clear(); UI.day = null; closeSession();
        afterSave({ id, ...doc });
      };
    });
  }
  function afterSave(s) {
    modal(`<h2>${ic('check')}Salvato</h2><p>${esc(s.dayName)} · ${fmtDur(s.dur)} · ${num(s.volume)} kg${s.prs.length ? ` · ${s.prs.length} record personali` : ''}.</p>
      <div class="ai-box" style="margin-top:12px"><h3>${ic('spark')} Cosa dice il coach</h3><div id="fb" class="aitxt"><p class="muted">Chiedi un’analisi della seduta con i carichi consigliati per la prossima volta.</p></div>
      <div class="row"><button class="btn red" id="fb-go" ${S.aiOff ? 'disabled' : ''}>${ic('spark')}Analizza la seduta</button><button class="btn ghost" id="fb-x">Chiudi</button></div></div>`, c => {
      $('#fb-x', c).onclick = () => { closeModal(); location.hash = 'progressi'; route(); };
      $('#fb-go', c).onclick = async () => {
        const sp = await AI(); if (!sp) { S.aiOff = true; applyAiOff(); return; }
        const out = $('#fb', c), b = $('#fb-go', c); b.disabled = true; out.innerHTML = '<p class="muted">Il coach sta leggendo la tua seduta…</p>';
        modalCtl = new AbortController();
        try {
          await sp(`${RULES()}\n\nSeduta appena conclusa: ${s.dayName}, ${fmtDur(s.dur)}, fatica ${s.rpe || 'non indicata'}/10${s.note ? `, note: «${s.note}»` : ''}.\n${s.entries.map(e => `${byId[e.id].n}: ${e.sets.map(setTxt).join(', ')}`).join('\n')}\nDai un commento breve: cosa è andato bene, e per ogni esercizio il carico o le ripetizioni da provare la prossima volta (progressione). Massimo 160 parole.`, { modelTier: 'default', cache: false, signal: modalCtl.signal, onText: ({ text }) => { out.innerHTML = md(text); } });
        } catch (e) { if (e && e.code !== 'cancelled') out.innerHTML = `<p>${esc(aiFail(e))}</p>`; }
        b.disabled = S.aiOff;
      };
    });
  }

  // =====================================================================
  //                           ROUTER E AVVIO
  // =====================================================================
  const R = { oggi: vOggi, esercizi: vEsercizi, ex: vEx, piano: vPiano, coach: vCoach, progressi: vProgressi, profilo: vProfilo };
  function route() {
    const h = location.hash.slice(1) || 'oggi';
    let v = h, arg = null;
    if (h.startsWith('ex-') && byId[h.slice(3)]) { v = 'ex'; arg = h.slice(3); }
    else if (!R[h] || h === 'ex') v = 'oggi';
    kill(p => p.scope !== 'session');
    if (wro && v !== 'progressi') { wro.disconnect(); wro = null; }
    $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (v === 'ex' ? 'esercizi' : v)));
    const same = cur.v === v && cur.arg === arg;
    cur = { v, arg };
    R[v](arg);
    if (!same) $('#main').scrollTop = 0;
    applyAiOff();
  }
  const refresh = () => { if (cur.v !== 'coach' || !chatCtl) route(); };
  addEventListener('hashchange', route);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

  function setSync(t, ok) { const el = $('#sync'); el.textContent = t; el.classList.toggle('db', !!ok); }

  async function start(hd) {
    hd = hd || {};
    if (hd.drafts) { if (hd.drafts.chat) $('#chat-in').value = hd.drafts.chat; if (hd.drafts.req) $('#plan-req').value = hd.drafts.req; }
    active = hd.active || Store.draft.get() || null;
    if (active && !Array.isArray(active.entries)) active = null;
    if (active && active.resumeAt) { active.elapsed = (active.elapsed || 0) + Math.min(Date.now() - active.resumeAt, 600000) / 1000; active.resumeAt = null; active.rest = null; active.work = null; }
    if (hd.ui) Object.assign(UI, hd.ui);
    const hot = window.claude && window.claude.hot;
    if (hot && hot.snapshot) hot.snapshot(() => ({ active, ui: { day: UI.day, group: UI.group, eq: UI.eq, q: UI.q }, drafts: { chat: $('#chat-in').value, req: $('#plan-req').value }, open: !$('#session').hidden }));
    route();
    if (active && hd.open) openSession();
    setSync('Caricamento…');
    if (window.claude && window.claude.use) window.claude.use('tts').then(t => { tts = t || null; }).catch(() => { });
    AI().then(s => { if (!s) { S.aiOff = true; applyAiOff(); } });
    const mode = await Store.init();
    try {
      const all = Promise.all([Store.getDoc('profile'), Store.getDoc('plan'), Store.getDoc('chat'), Store.list('sessions'), Store.list('weights')]);
      const got = await Promise.race([all, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000))]);
      const [prof, pl, chat, sess, w] = got;
      if (prof) S.profile = { ...DEF, ...prof };
      if (pl && Array.isArray(pl.days) && pl.days.length) S.plan = pl;
      S.chat = chat && Array.isArray(chat.msgs) ? chat.msgs : [];
      S.sessions = (sess || []).filter(s => s && s.date && Array.isArray(s.entries));
      S.weights = (w || []).filter(x => x && x.date && x.kg > 0);
      S.loaded = true;
      setSync(mode === 'db' ? 'Salvato sul tuo account' : 'Salvato su questo dispositivo', mode === 'db');
    } catch (e) {
      setSync('Dati non raggiungibili');
      toast('Non riesco a leggere i tuoi dati salvati: le modifiche non verranno salvate finché non ricarichi.');
    }
    if (!UI.picked) UI.day = null;
    refresh();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
