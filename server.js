// Nova Strike - server per le partite online in tempo reale (5 contro 5, deathmatch a squadre).
// Avvio: npm install && npm start   (porta: variabile PORT, predefinita 8787)
//
// Modello di rete:
// - ogni client invia la propria posizione 15 volte al secondo; il server la ridistribuisce a tutti (snapshot);
// - i bot che completano le squadre sono simulati da un giocatore della stanza (l'"host"); se l'host esce o
//   smette di rispondere, il ruolo passa a un altro giocatore;
// - chi spara segnala i colpi andati a segno; il server li controlla (squadra, vita, protezione, limiti di
//   danno e di frequenza) e tiene in modo autorevole vita, uccisioni, punteggi, tempo e fine partita.
'use strict';
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8787;
const TEAM_SIZE = 5;
const LIMIT = +process.env.LIMIT || 40; // eliminazioni per vincere
const TIME = 300; // secondi
const TICK = 1000 / 15;
const QUICK_WAIT = +process.env.QUICK_WAIT || 8; // secondi di ricerca giocatori prima di partire (i bot completano le squadre)
const MAPS = ['glacier', 'docks'];
const WEAPON_IDS = ['ar', 'smg', 'shotgun', 'lmg', 'sniper', 'pistol', 'mpistol', 'saetta', 'lince', 'drago', 'nade', 'missile'];
const OPERATORS = ['recluta', 'orso', 'volpe', 'ghiaccio', 'deserto', 'brace', 'ombra', 'vipera', 'falco', 'elite', 'aurora', 'titano'];
const BOT_NAMES = ['Lupo', 'Falco', 'Orso', 'Corvo', 'Lince', 'Iena', 'Volpe', 'Cobra', 'Vipera', 'Squalo', 'Tuono', 'Gelo', 'Brina', 'Ferro', 'Rapace', 'Tasso', 'Aquila', 'Puma', 'Ghepardo', 'Bisonte', 'Kodiak', 'Zero', 'Echo', 'Spettro', 'Ruggine', 'Scheggia', 'Granito', 'Bufera'];
const MAX_ROOMS = 500;
const MAX_HIT = 400; // danno massimo di un singolo messaggio di colpo
const DMG_BUCKET = 1400, DMG_REFILL = 700; // limite di danno inflitto al secondo per tiratore

const rooms = new Map(); // code -> Room
const now = () => Date.now() / 1000;
const r2 = (v) => Math.round(v * 100) / 100;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function cleanName(s) {
  s = String(s || '').replace(/[\u0000-\u001f<>&"'`\\]/g, '').trim().slice(0, 14);
  return s || 'Operatore';
}
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += A[(Math.random() * A.length) | 0];
    if (!rooms.has(c)) return c;
  }
}

class Room {
  constructor(pub, map, vsBots = false) {
    this.code = newCode();
    this.pub = pub; this.map = map || MAPS[(Math.random() * MAPS.length) | 0]; this.vsBots = vsBots;
    this.state = 'lobby'; // lobby | countdown | play
    this.members = []; // client (con .team scelta in sala)
    this.leader = null;
    this.ents = []; this.host = null; this.countT = 0;
    rooms.set(this.code, this);
  }
  humans() { return this.ents.filter((e) => !e.bot); }
  send(type, obj, except) {
    const msg = JSON.stringify({ t: type, ...obj });
    for (const c of this.members) if (c !== except && c.ws.readyState === 1) c.ws.send(msg);
  }
  info() {
    return {
      code: this.code, pub: this.pub, map: this.map, vsBots: this.vsBots, state: this.state,
      t: this.state === 'countdown' ? Math.ceil(this.countT) : 0,
      leader: this.leader ? this.leader.id : 0,
      players: this.members.map((c) => ({ id: c.id, name: c.name, op: c.op, team: c.team })),
    };
  }
  sync() { if (this.state !== 'play') this.send('room', { room: this.info() }); }

  add(c) {
    c.room = this;
    this.members.push(c);
    if (!this.leader) this.leader = c;
    if (this.state === 'play') return this.joinInProgress(c);
    this.balance();
    if (this.pub && this.state === 'lobby') { this.state = 'countdown'; this.countT = QUICK_WAIT; }
    if (this.pub && this.members.length >= TEAM_SIZE * 2) this.countT = Math.min(this.countT, 2);
    this.sync();
  }
  balance() {
    if (this.vsBots) { for (const c of this.members) c.team = 0; return; }
    const n = [0, 0];
    for (const c of this.members) if (c.team === 0 || c.team === 1) n[c.team]++;
    for (const c of this.members) if (c.team !== 0 && c.team !== 1) { c.team = n[0] <= n[1] ? 0 : 1; n[c.team]++; }
  }
  remove(c) {
    const i = this.members.indexOf(c);
    if (i < 0) return;
    this.members.splice(i, 1);
    c.room = null;
    if (this.leader === c) this.leader = this.members[0] || null;
    if (!this.members.length) { rooms.delete(this.code); return; }
    if (this.state === 'play') {
      const e = this.ents.find((x) => x.client === c);
      if (e) { // il giocatore diventa un bot
        e.client = null; e.bot = true; e.name = this.botName(); e.op = null;
        this.send('tobot', { id: e.id, name: e.name });
      }
      if (this.host === c) this.pickHost();
    } else {
      this.balance();
      this.sync();
    }
  }
  botName() {
    const used = new Set(this.ents.map((e) => e.name));
    const free = BOT_NAMES.filter((n) => !used.has(n));
    return free.length ? free[(Math.random() * free.length) | 0] : 'Bot' + ((Math.random() * 99) | 0);
  }
  makeEnt(id, team, c) {
    return {
      id, team, client: c || null, bot: !c, name: c ? c.name : '', op: c ? c.op : null,
      hp: 100, maxHp: c ? c.maxHp : 100, regenDelay: c ? c.regenDelay : 3.5, regen: 45,
      alive: false, deadAt: -99, prot: 0, lastHurt: -99, k: 0, d: 0, a: 0, sc: 0, streak: 0,
      dmgBy: new Map(), st: [0, 0, 0, 0, 0, 0, 0, 0, 0], bucket: DMG_BUCKET, bucketT: now(), rate: 0,
    };
  }
  start() {
    this.state = 'play';
    this.balance();
    this.timeLeft = TIME; this.ts = [0, 0]; this.ents = []; this.lastB = now();
    let id = 1;
    for (const team of [0, 1]) {
      const hs = this.members.filter((c) => c.team === team).slice(0, TEAM_SIZE);
      for (const c of hs) this.ents.push(this.makeEnt(id++, team, c));
      for (let i = hs.length; i < TEAM_SIZE; i++) this.ents.push(this.makeEnt(id++, team, null));
    }
    // giocatori in eccesso (squadra piena): li sposta nell'altra se c'è posto, altrimenti tornano al menu
    for (const c of this.members) {
      if (this.ents.some((e) => e.client === c)) continue;
      const slot = this.ents.find((e) => e.bot);
      if (slot) { slot.client = c; slot.bot = false; slot.name = c.name; slot.op = c.op; slot.maxHp = c.maxHp; slot.regenDelay = c.regenDelay; c.team = slot.team; }
    }
    for (const e of this.ents) if (e.bot) e.name = this.botName();
    this.host = this.leader && this.ents.some((e) => e.client === this.leader) ? this.leader : this.humans()[0]?.client;
    for (const c of [...this.members]) {
      if (!this.ents.some((e) => e.client === c)) { c.send('err', { m: 'Stanza piena' }); this.remove(c); continue; }
      this.sendStart(c);
    }
  }
  entPublic(e) { return { id: e.id, name: e.name, team: e.team, op: e.op, bot: e.bot, alive: e.alive, hp: Math.round(e.hp), k: e.k, d: e.d, a: e.a, sc: e.sc }; }
  sendStart(c) {
    const me = this.ents.find((e) => e.client === c);
    c.send('start', { map: this.map, mode: 'tdm', limit: LIMIT, time: this.timeLeft, ts: this.ts, you: me.id, host: this.host ? this.ents.find((e) => e.client === this.host)?.id : 0, ents: this.ents.map((e) => this.entPublic(e)), code: this.code, pub: this.pub });
  }
  joinInProgress(c) {
    // prende il posto di un bot nella squadra con meno giocatori
    const bots = this.ents.filter((e) => e.bot);
    if (!bots.length || this.timeLeft < 45) { c.send('err', { m: 'La partita sta per finire' }); this.remove(c); return; }
    const h = [0, 0];
    for (const e of this.humans()) h[e.team]++;
    const team = this.vsBots ? 0 : (h[0] <= h[1] ? 0 : 1);
    const e = bots.find((b) => b.team === team) || (this.vsBots ? null : bots[0]);
    if (!e) { c.send('err', { m: 'Stanza piena' }); this.remove(c); return; }
    Object.assign(e, { client: c, bot: false, name: c.name, op: c.op, maxHp: c.maxHp, regenDelay: c.regenDelay, alive: false, deadAt: -99, k: 0, d: 0, a: 0, sc: 0, streak: 0 });
    e.dmgBy.clear();
    c.team = e.team;
    this.send('tohuman', { id: e.id, name: e.name, op: e.op }, c);
    this.sendStart(c);
    if (!this.host) this.pickHost();
  }
  pickHost(exclude) {
    const cands = this.humans().map((e) => e.client).filter((c) => c && c !== exclude && !c.away);
    const all = this.humans().map((e) => e.client).filter((c) => c && c !== exclude);
    this.host = cands[0] || all[0] || null;
    this.lastB = now();
    if (this.host) this.send('host', { id: this.ents.find((e) => e.client === this.host).id });
  }

  // ---------- messaggi in partita ----------
  ent(id) { return this.ents.find((e) => e.id === id); }
  canControl(c, e) { return e && (e.client === c || (e.bot && this.host === c)); }
  onState(c, d) {
    const e = this.ents.find((x) => x.client === c);
    if (!e || !Array.isArray(d) || d.length !== 9) return;
    e.st = d.map((v) => (Number.isFinite(+v) ? +v : 0));
  }
  onBots(c, list) {
    if (c !== this.host || !Array.isArray(list)) return;
    this.lastB = now();
    for (const row of list.slice(0, 12)) {
      if (!Array.isArray(row) || row.length !== 10) continue;
      const e = this.ent(row[0]);
      if (e && e.bot) e.st = row.slice(1).map((v) => (Number.isFinite(+v) ? +v : 0));
    }
  }
  onRespawn(c, m) {
    const e = this.ent(m.id);
    if (!this.canControl(c, e) || e.alive || now() - e.deadAt < 2.5 || !Array.isArray(m.p)) return;
    e.alive = true; e.hp = e.maxHp; e.prot = now() + 1.6; e.dmgBy.clear(); e.streak = 0;
    const p = m.p.slice(0, 3).map((v) => r2(+v || 0));
    e.st = [p[0], p[1], p[2], r2(+m.yaw || 0), 0, 0, 0, e.st[7] || 0, 0];
    this.send('spawn', { id: e.id, p, yaw: e.st[3] }, c);
  }
  onHit(c, m) {
    const s = this.ent(m.s), v = this.ent(m.v);
    if (!this.canControl(c, s) || !v || !v.alive || this.state !== 'play') return;
    const w = WEAPON_IDS.includes(m.w) ? m.w : 'ar';
    const self = s === v;
    if (self && w !== 'nade' && w !== 'missile') return;
    if (!self && (s.team === v.team || !s.alive && w !== 'nade' && w !== 'missile')) return;
    if (now() < v.prot) return;
    let d = Math.min(MAX_HIT, Math.max(0, +m.d || 0));
    // limite di danno al secondo per tiratore (contro client modificati)
    const t = now();
    s.bucket = Math.min(DMG_BUCKET, s.bucket + (t - s.bucketT) * DMG_REFILL); s.bucketT = t;
    d = Math.min(d, s.bucket);
    if (d <= 0) return;
    s.bucket -= d;
    v.hp -= d; v.lastHurt = t;
    if (!self) v.dmgBy.set(s.id, t);
    const head = !!m.h;
    this.send('dmg', { v: v.id, s: s.id, d: Math.round(d), hp: Math.max(0, Math.round(v.hp)), h: head ? 1 : 0 });
    if (v.hp <= 0) this.kill(v, s, w, head);
  }
  kill(v, k, w, head) {
    v.alive = false; v.hp = 0; v.d++; v.streak = 0; v.deadAt = now();
    const self = v === k;
    if (!self) { k.k++; k.streak++; k.sc += 100 + (head ? 25 : 0); this.ts[k.team]++; } else v.sc = Math.max(0, v.sc - 50);
    const as = [];
    for (const [id, t] of v.dmgBy) {
      const a = this.ent(id);
      if (a && a !== k && now() - t < 8) { a.a++; a.sc += 50; as.push([a.id, a.a, a.sc]); }
    }
    v.dmgBy.clear();
    this.send('kill', { k: k.id, v: v.id, w, h: head ? 1 : 0, ks: [k.k, k.sc, k.streak], vd: [v.d, v.sc], as, ts: this.ts });
    if (this.ts[k.team] >= LIMIT) this.end();
  }
  end() {
    if (this.state !== 'play') return;
    const win = this.ts[0] > this.ts[1] ? 0 : this.ts[1] > this.ts[0] ? 1 : -1;
    this.send('end', { ts: this.ts, win, board: this.ents.map((e) => this.entPublic(e)) });
    // la stanza si chiude: i giocatori tornano al menu online
    for (const c of [...this.members]) c.room = null;
    this.members = [];
    rooms.delete(this.code);
    this.state = 'ended';
  }

  tick(dt) {
    if (this.state === 'countdown') {
      this.countT -= dt;
      if (this.countT <= 0) this.start(); else if (Math.ceil(this.countT) !== this.lastCount) { this.lastCount = Math.ceil(this.countT); this.sync(); }
      return;
    }
    if (this.state !== 'play') return;
    const t = now();
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.end(); return; }
    // rigenerazione della vita
    for (const e of this.ents) {
      if (e.alive && e.hp < e.maxHp && t - e.lastHurt > e.regenDelay) e.hp = Math.min(e.maxHp, e.hp + e.regen * dt);
    }
    // host che non risponde (app in background, rete lenta): passa il ruolo a un altro
    if (this.host && this.ents.some((e) => e.bot) && t - this.lastB > 3 && this.humans().length > 1) this.pickHost(this.host);
    this.send('snap', {
      tl: Math.round(this.timeLeft * 10) / 10, ts: this.ts,
      e: this.ents.map((e) => [e.id, ...e.st.map((v, i) => (i < 3 ? r2(v) : i < 5 ? Math.round(v * 1000) / 1000 : r2(v))), Math.round(e.hp), e.alive ? 1 : 0]),
    });
  }
}

// ---------- connessioni ----------
let nextId = 1;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
  let players = 0;
  for (const r of rooms.values()) players += r.members.length;
  res.end(JSON.stringify({ ok: true, name: 'nova-strike-server', rooms: rooms.size, players }));
});
const wss = new WebSocketServer({ server, maxPayload: 8 * 1024 });

wss.on('connection', (ws) => {
  const c = { id: nextId++, ws, name: 'Operatore', op: 'recluta', maxHp: 100, regenDelay: 3.5, room: null, team: -1, away: false, msgs: 0, msgT: now() };
  c.send = (type, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify({ t: type, ...obj })); };
  ws.on('pong', () => { ws.isDead = false; });
  ws.on('message', (buf) => {
    // limite di messaggi al secondo
    const t = now();
    if (t - c.msgT > 1) { c.msgT = t; c.msgs = 0; }
    if (++c.msgs > 120) return;
    let m;
    try { m = JSON.parse(buf.toString()); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    const r = c.room;
    switch (m.t) {
      case 'hello':
        c.name = cleanName(m.name);
        c.op = OPERATORS.includes(m.op) ? m.op : 'recluta';
        c.maxHp = Math.max(100, Math.min(140, +m.hp || 100));
        c.regenDelay = Math.max(1.5, Math.min(5, +m.rd || 3.5));
        c.send('welcome', { id: c.id, maps: MAPS });
        break;
      case 'quick': {
        if (r) r.remove(c);
        let room = null;
        for (const x of rooms.values()) {
          if (!x.pub) continue;
          if ((x.state === 'lobby' || x.state === 'countdown') && x.members.length < TEAM_SIZE * 2) { room = x; break; }
        }
        if (!room) for (const x of rooms.values()) if (x.pub && x.state === 'play' && x.ents.some((e) => e.bot) && x.timeLeft > 60) { room = x; break; }
        if (!room) { if (rooms.size >= MAX_ROOMS) return c.send('err', { m: 'Server pieno, riprova tra poco' }); room = new Room(true); }
        room.add(c);
        break;
      }
      case 'create': {
        if (r) r.remove(c);
        if (rooms.size >= MAX_ROOMS) return c.send('err', { m: 'Server pieno, riprova tra poco' });
        const room = new Room(false, MAPS.includes(m.map) ? m.map : MAPS[0], !!m.vsBots);
        room.add(c);
        break;
      }
      case 'join': {
        const room = rooms.get(String(m.code || '').toUpperCase().trim());
        if (!room || room.pub) return c.send('err', { m: 'Codice stanza non trovato' });
        if (room.members.length >= TEAM_SIZE * 2 || (room.vsBots && room.members.length >= TEAM_SIZE)) return c.send('err', { m: 'Stanza piena' });
        if (r) r.remove(c);
        room.add(c);
        break;
      }
      case 'opts':
        if (r && r.leader === c && r.state === 'lobby' && !r.pub) {
          if (MAPS.includes(m.map)) r.map = m.map;
          if (typeof m.vsBots === 'boolean') { r.vsBots = m.vsBots; if (!m.vsBots) for (const x of r.members) x.team = -1; r.balance(); }
          r.sync();
        }
        break;
      case 'team':
        if (r && r.state === 'lobby' && !r.vsBots && (m.team === 0 || m.team === 1) && r.members.filter((x) => x.team === m.team).length < TEAM_SIZE) { c.team = m.team; r.sync(); }
        break;
      case 'begin':
        if (r && r.leader === c && r.state === 'lobby') r.start();
        break;
      case 'leave':
        if (r) r.remove(c);
        c.send('left', {});
        break;
      case 's': if (r && r.state === 'play') r.onState(c, m.d); break;
      case 'b': if (r && r.state === 'play') r.onBots(c, m.d); break;
      case 'hit': if (r) r.onHit(c, m); break;
      case 'respawn': if (r && r.state === 'play') r.onRespawn(c, m); break;
      case 'nade':
        if (r && r.state === 'play' && Array.isArray(m.p) && Array.isArray(m.v)) {
          const e = r.ents.find((x) => x.client === c);
          if (e) r.send('nade', { id: e.id, p: m.p.slice(0, 3).map(Number), v: m.v.slice(0, 3).map(Number) }, c);
        }
        break;
      case 'fx':
        if (r && r.state === 'play' && Array.isArray(m.p)) r.send('fx', { k: 'boom', p: m.p.slice(0, 3).map(Number) }, c);
        break;
      case 'away': c.away = !!m.v; if (r && r.state === 'play' && c.away && r.host === c && r.humans().length > 1) r.pickHost(c); break;
      case 'ping': c.send('pong', { ts: m.ts }); break;
      default: break;
    }
  });
  ws.on('close', () => { if (c.room) c.room.remove(c); });
  ws.on('error', () => {});
});

// heartbeat: chiude le connessioni morte
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isDead) { ws.terminate(); continue; }
    ws.isDead = true;
    ws.ping();
  }
}, 15000);

let last = now();
setInterval(() => {
  const t = now(), dt = Math.min(0.25, t - last);
  last = t;
  for (const r of [...rooms.values()]) r.tick(dt);
}, TICK);

server.listen(PORT, () => console.log(`Nova Strike server in ascolto sulla porta ${PORT}`));
