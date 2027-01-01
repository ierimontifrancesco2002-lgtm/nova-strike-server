/* Forgia — salvataggio dati.
   Con l'account Claude: documenti privati in data/users/<id>/ (visibili solo a te).
   Senza: questo browser (localStorage). */
(function () {
  const LS = 'forgia:';
  let db = null, uid = null, mode = 'local';
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(LS + k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { /* pieno o bloccato */ } };
  const lsDel = k => { try { localStorage.removeItem(LS + k); } catch (e) { } };
  const plain = o => JSON.parse(JSON.stringify(o));

  async function init() {
    const c = window.claude;
    if (!c || !c.use) return mode;
    const timeout = new Promise(r => setTimeout(() => r(null), 12000));
    try {
      const got = await Promise.race([Promise.all([c.use('db'), c.use('user')]), timeout]);
      if (got && got[0] && got[1]) {
        const id = await got[1].id();
        if (id) { db = got[0]; uid = id; mode = 'db'; }
      }
    } catch (e) { mode = 'local'; }
    return mode;
  }
  const base = () => 'data/users/' + uid;
  const col = name => db.doc(base() + '/lists').collection(name);

  async function getDoc(name) {
    if (mode === 'db') { const s = await db.doc(base() + '/' + name).get(); return s.exists ? plain(s.data()) : null; }
    return lsGet(name);
  }
  async function setDoc(name, v) {
    if (mode === 'db') return db.doc(base() + '/' + name).set(plain(v));
    lsSet(name, v);
  }
  async function list(name) {
    if (mode === 'db') { const q = await col(name).get(); return q.docs.map(d => Object.assign({ id: d.id }, plain(d.data()))); }
    return lsGet('list:' + name) || [];
  }
  async function put(name, id, v) {
    const body = plain(v); delete body.id;
    if (mode === 'db') return col(name).doc(id).set(body);
    const a = (lsGet('list:' + name) || []).filter(x => x.id !== id); a.push(Object.assign({ id }, body)); lsSet('list:' + name, a);
  }
  async function del(name, id) {
    if (mode === 'db') return col(name).doc(id).delete();
    lsSet('list:' + name, (lsGet('list:' + name) || []).filter(x => x.id !== id));
  }
  // bozza locale della sessione in corso (comodità, non dati permanenti)
  const draft = { get: () => lsGet('active'), set: v => lsSet('active', v), clear: () => lsDel('active') };
  const pref = { get: (k, d) => { const v = lsGet('pref:' + k); return v === null ? d : v; }, set: (k, v) => lsSet('pref:' + k, v) };

  window.Store = { init, getDoc, setDoc, list, put, del, draft, pref, get mode() { return mode; } };
})();
