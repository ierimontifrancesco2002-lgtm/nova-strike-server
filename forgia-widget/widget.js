// Forgia: allenamenti della settimana come piastre su un bilanciere, il prossimo allenamento del piano, e un tasto per segnare quello di oggi.
const GOAL = 3;   // allenamenti a settimana
const PLAN = [   // programma "Full body 3 giorni" di Forgia, a rotazione
  { n: "Giorno A", f: "Forza", m: "Squat, panca, rematore" },
  { n: "Giorno B", f: "Catena posteriore", m: "Stacco, lat, panca inclinata" },
  { n: "Giorno C", f: "Volume", m: "Gambe, petto, spalle" },
];
const M = Modifier, P = ColorProvider;
const K = { ground: P("#C0D4FE", "#152448"), ink: P("#111E3B", "#ECF2FE"), soft: P("#37486C", "#B3BDD1"), box: P("#A8C4FE", "#21335E"), line: P("#7586AA", "#67728D"), accent: P("#1B3D9C", "#ADC7FF"), onAccent: P("#FFFFFF", "#152448"), track: P("#9BAED5", "#495574") };
const { Normal, SemiBold, Bold } = FontWeight;

// DATES
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const hero = (value, room, m = M, most = 34) => say(value, heroSize(value, room, most), Bold, K.ink, m, { maxLines: 1, fontFeatureSettings: "tnum" });
const well = (m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const pill = (text, onClick, fill, ink, m = M, high = 40, icon) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, SemiBold));
const LETTERS = weekdayLabels("it-IT", 1, "narrow");

const today = ctx => dayOf(ctx.now, ctx.timeZone);
const weekDays = ctx => weekOf(today(ctx), 1);   // da lunedì
const trained = ctx => weekDays(ctx).filter(d => ctx.state.log[d]);
const nextUp = ctx => PLAN[(ctx.state.done % PLAN.length + PLAN.length) % PLAN.length];

widget = {
  initialState: { log: {}, done: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    log(ctx) { const t = today(ctx); if (ctx.state.log[t]) return; ctx.state.log[t] = 1; ctx.state.done++; for (const k of Object.keys(ctx.state.log)) if (+k < t - 60) delete ctx.state.log[k]; },
    undo(ctx) { const t = today(ctx); if (!ctx.state.log[t]) return; delete ctx.state.log[t]; ctx.state.done = Math.max(0, ctx.state.done - 1); },
  },
  control: ctx => {
    const d = !!ctx.state.log[today(ctx)], value = "Settimana " + trained(ctx).length + "/" + GOAL;
    return d ? { title: "Fatto oggi", value, icon: "checkCircleFilled", action: "log" } : { title: "Segna fatto", value, icon: "check", action: "log" };
  },
  lockScreen: {
    circular: ctx => { const n = trained(ctx).length; return Box(M.fillMaxSize().padding(4).semantics({ contentDescription: "Allenamenti della settimana, " + n + " di " + GOAL }), { contentAlignment: Alignment.Center },
      CircularProgressIndicator(M.fillMaxSize(), { progress: Math.min(1, n / GOAL), color: Color.White, trackColor: Color(0x40FFFFFF) }),
      Column(M.padding(10), { horizontalAlignment: Alignment.CenterHorizontally }, Icon("activity", M.size(14)), Text(n + "/" + GOAL, { fontSize: 18, fontWeight: 700, lineHeight: 20, maxLines: 1 }))); },
    rectangular: ctx => { const n = trained(ctx).length, d = !!ctx.state.log[today(ctx)]; return Row(M.fillMaxSize().padding({ start: 18, end: 6 }), { verticalAlignment: Alignment.CenterVertically },
      Column(M.weight(1).padding({ vertical: 8 }), Text("Allenamenti", { fontSize: 12, maxLines: 1 }), Text(n + " di " + GOAL, { fontSize: ctx.width < 150 ? 14 : 18, fontWeight: 700, maxLines: 1 })),
      ctx.width < 150 ? null : IconButton({ onClick: action("log") }, Icon(d ? "checkCircleFilled" : "addCircle", { contentDescription: d ? "Fatto oggi" : "Segna l'allenamento di oggi" }))); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), iw = W - 2 * E, ih = H - 2 * E, t = today(ctx);
    const days = weekDays(ctx), got = days.filter(d => ctx.state.log[d]), n = got.length, doneToday = !!ctx.state.log[t], nx = nextUp(ctx);
    // Il tasto di oggi: pieno per segnare l'allenamento, delineato per annullarlo. Stesso posto, stessa misura.
    const act = (high, room, m = M.fillMaxWidth(), long = false) => doneToday
      ? OutlinedButton(m.height(high), { onClick: action("undo"), shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ start: room >= 120 ? 12 : 14, end: room >= 120 ? 16 : 14 }) },
        room >= 120 ? [Icon("arrowBendUpLeft", M.size(20), { bold: true }), Spacer(M.width(6))] : null, say("Annulla", 15, SemiBold))
      : pill(long ? "Segna fatto oggi" : room >= 122 ? "Segna fatto" : "Fatto", action("log"), K.accent, K.onAccent, m, high, room >= 150 || (room >= 100 && room < 122) ? "add" : null);
    const lbl = iw >= 240 ? "Allenamenti della settimana" : "Allenamenti";
    const value = (room, most) => hero(heroSize(n + " di " + GOAL, room, most) >= 28 ? n + " di " + GOAL : n + "/" + GOAL, room, M, most);
    // Il bilanciere: una piastra per allenamento fatto, posti vuoti fino all'obiettivo, il collare dopo l'ultima.
    const plates = (m, w, lab, big = 36) => {
      const slots = Math.max(GOAL, n), gap = w < 160 ? 6 : 8, pw = Math.max(12, Math.min(big, Math.floor((w - 28) / slots - gap)));
      const says = n + (n === 1 ? " allenamento" : " allenamenti") + " su " + GOAL + " questa settimana";
      return Column(m.semantics({ contentDescription: says }), { verticalArrangement: Arrangement.spacedBy(4) },
        Box(M.fillMaxWidth().weight(1), { contentAlignment: Alignment.CenterStart },
          Box(M.fillMaxWidth().height(8).background(K.line, CircleShape)),
          Row(M.fillMaxHeight().padding({ start: 12 }), { horizontalArrangement: Arrangement.spacedBy(gap), verticalAlignment: Alignment.CenterVertically },
            Array.from({ length: slots }, (_, i) => Box(M.width(pw).heightIn({ max: pw * 6 }).fillMaxHeight().background(i < n ? K.accent : K.track, RoundedCornerShape(6)))),
            Box(M.width(8).heightIn({ max: pw * 3 }).fillMaxHeight(0.45).background(K.accent, RoundedCornerShape(4))))),
        lab && pw >= 24 ? Row(M.padding({ start: 12 }), { horizontalArrangement: Arrangement.spacedBy(gap) },
          Array.from({ length: slots }, (_, i) => say(i < n ? sayDay(got[i], "it-IT", { weekday: "short" }) : "lun", 13, Normal, K.soft, M.width(pw).alpha(i < n ? 1 : 0), { textAlign: TextAlign.Center }))) : null);
    };
    const ds = Math.min(22, Math.floor((iw - 12) / 7));
    const week = () => Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween },
      days.map((d, i) => Column(M.semantics({ contentDescription: sayDay(d, "it-IT", { weekday: "long" }) + (ctx.state.log[d] ? ", allenamento fatto" : d === t ? ", oggi" : d > t ? "" : ", riposo") }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.spacedBy(6) },
        say(LETTERS[i], 13, d === t ? Bold : Normal, d === t ? K.ink : K.soft),
        Box(M.size(ds).background(ctx.state.log[d] ? K.accent : K.track, CircleShape), { contentAlignment: Alignment.Center },
          ctx.state.log[d] && ds >= 20 ? Icon("check", M.size(14), { tint: K.onAccent, bold: true }) : null))));
    const next = (meta, focus, wideLabel) => Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) },
      say(wideLabel ? "Prossimo allenamento" : "Prossimo", 13, Normal, K.soft),
      say(focus ? nx.n + " · " + nx.f : nx.n, 15, SemiBold, K.ink, M, { maxLines: 2 }),
      meta ? say(focus ? nx.m : nx.f, 15, Normal, K.soft, M, { maxLines: 2 }) : null);
    const root = body => Surface({ color: K.ground, contentColor: K.ink }, body);
    const page = M.fillMaxSize().padding(E);

    if (f === "wide" && H < 160) return root(Row(page, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
      Column(M.weight(1), say("Allenamenti", 13, Normal, K.soft), value(iw / 2, 28)), act(40, 160, M)));

    if (f === "small") return root(Column(page,
      say("Allenamenti", 15, Normal, K.soft),
      value(iw, 34),
      plates(M.fillMaxWidth().weight(1).padding({ vertical: 8 }), iw, false, 24),
      act(40, iw)));

    if (f === "wide") {
      const col = (iw - 16) / 2;
      return root(Row(page, { horizontalArrangement: Arrangement.spacedBy(16) },
        Column(M.weight(1).fillMaxHeight(), say(lbl === "Allenamenti" || col < 240 ? "Allenamenti" : lbl, 15, Normal, K.soft), value(col, 34), plates(M.fillMaxWidth().weight(1).padding({ top: 8 }), col, H >= 190, 32)),
        Column(M.weight(1).fillMaxHeight(), next(H >= 190, false, col >= 150), Spacer(M.weight(1)), act(40, col))));
    }

    if (f === "tall") return root(Column(page,
      say(lbl, 15, Normal, K.soft, M, { maxLines: 2 }),
      value(iw, 34),
      plates(M.fillMaxWidth().weight(1).padding({ vertical: 12 }), iw, iw >= 120, 32),
      ih >= 360 ? Column(M.padding({ bottom: 16 }), week()) : null,
      next(ih >= 300, false, iw >= 150),
      Spacer(M.height(12)),
      act(40, iw)));

    return root(Column(page,
      say(lbl, 15, Normal, K.soft),
      value(iw, 34),
      plates(M.fillMaxWidth().weight(1).padding({ vertical: ih >= 300 ? 12 : 8 }), iw, ih >= 300, ih >= 420 ? 48 : 40),
      ih >= 330 ? Column(M.padding({ bottom: 16 }), week()) : null,
      well(M.fillMaxWidth(), next(ih >= 300, true, true)),
      Spacer(M.height(12)),
      act(44, iw, M.fillMaxWidth(), iw >= 200)));
  },
};
