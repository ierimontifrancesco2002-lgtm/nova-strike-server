/* Forgia — libreria esercizi.
   kf: fotogrammi chiave (p = posa, h = pausa in secondi, d = durata verso il successivo,
   lab = indicazione mostrata durante il movimento, e = sforzo 0–1 che accende i muscoli). */
(function () {
  const M = {
    quad: 'Quadricipiti', glute: 'Glutei', ham: 'Femorali', calf: 'Polpacci', pec: 'Pettorali', lat: 'Dorsali',
    trap: 'Trapezi', delt: 'Deltoidi', rdelt: 'Deltoidi posteriori', bi: 'Bicipiti', tri: 'Tricipiti',
    abs: 'Addominali', obl: 'Obliqui', low: 'Lombari', fore: 'Avambracci'
  };
  const GROUPS = ['Gambe', 'Petto', 'Schiena', 'Spalle', 'Braccia', 'Core', 'Total body'];
  const EQ = { bilanciere: 'Bilanciere', manubri: 'Manubri', kettlebell: 'Kettlebell', macchina: 'Macchina', cavi: 'Cavi', corpo: 'Corpo libero', sbarra: 'Sbarra e parallele' };

  const hang = [2, -24, 'l'];
  const BENCH = { k: 'bench', x: 110, w: 220, y: 262 };
  const TALL = [-20, -46, 520, 390];

  const X = [
    // ---------------- GAMBE ----------------
    {
      id: 'squat', n: 'Squat con bilanciere', g: 'Gambe', eq: 'bilanciere', lvl: 2,
      pri: ['quad', 'glute'], sec: ['ham', 'low', 'abs'], sets: 4, reps: '6-8', rest: 150, tempo: '3-1-1',
      kf: [
        { p: { hip: [256, 184], t: 3, fN: [262, 312], hN: [-12, 84, 'l'], eN: [-26, 58, 'l'] }, h: .4, hl: 'Posizione: petto alto, addome contratto', d: 2.1, lab: 'Scendi controllando · inspira', e: .55 },
        { p: { hip: [214, 250], t: 40, fN: [262, 312], hN: [-12, 84, 'l'], eN: [-26, 58, 'l'] }, h: .25, hl: 'Anca sotto il ginocchio', d: 1.1, lab: 'Spingi il pavimento, risali · espira', e: 1 }
      ],
      gear: [{ k: 'rack', x: 150, y: 70 }, { k: 'bar', at: 'hN', c: 'b' }],
      steps: ['Bilanciere sui trapezi, mani poco oltre le spalle, gomiti sotto il bilanciere.', 'Piedi alla larghezza delle spalle, punte leggermente in fuori.', 'Inspira, contrai l’addome e scendi portando le anche indietro e in basso.', 'Ginocchia in linea con le punte dei piedi, scendi almeno fino al parallelo.', 'Spingi con tutto il piede e risali espirando nell’ultimo tratto.'],
      errs: ['Ginocchia che cedono verso l’interno', 'Talloni che si sollevano da terra', 'Schiena che si arrotonda in basso (butt wink)'],
      tips: ['Guarda un punto a terra 2 metri davanti a te.', 'Immagina di “aprire il pavimento” con i piedi per attivare i glutei.'],
      br: 'Inspira in alto e trattieni durante la discesa (manovra di Valsalva), espira superato il punto critico.',
      yt: 'squat con bilanciere tecnica corretta'
    },
    {
      id: 'goblet', n: 'Goblet squat', g: 'Gambe', eq: 'kettlebell', lvl: 1,
      pri: ['quad', 'glute'], sec: ['abs', 'ham'], sets: 3, reps: '10-12', rest: 90, tempo: '3-0-1',
      kf: [
        { p: { hip: [256, 184], t: 2, fN: [262, 312], hN: [24, 62, 'l'], eN: [12, 40, 'l'] }, h: .3, d: 2, lab: 'Scendi tra le ginocchia · inspira', e: .5 },
        { p: { hip: [228, 258], t: 20, fN: [262, 312], hN: [24, 62, 'l'], eN: [12, 40, 'l'] }, h: .3, hl: 'Busto dritto, gomiti tra le ginocchia', d: 1, lab: 'Risali spingendo coi talloni · espira', e: 1 }
      ],
      gear: [{ k: 'kb', at: 'hN', dn: true }],
      steps: ['Tieni il kettlebell (o un manubrio) contro il petto, gomiti verso il basso.', 'Piedi poco più larghi delle spalle.', 'Scendi lentamente mantenendo il busto il più verticale possibile.', 'In basso i gomiti sfiorano l’interno delle ginocchia.', 'Risali spingendo con i talloni.'],
      errs: ['Busto che crolla in avanti', 'Peso lontano dal corpo', 'Discesa troppo veloce'],
      tips: ['Ottimo per imparare lo squat: il peso davanti ti tiene in equilibrio.', 'Usalo come riscaldamento prima dello squat con bilanciere.'],
      br: 'Inspira scendendo, espira risalendo.', yt: 'goblet squat tecnica'
    },
    {
      id: 'splitsquat', n: 'Affondi statici con manubri', g: 'Gambe', eq: 'manubri', lvl: 1,
      pri: ['quad', 'glute'], sec: ['ham', 'calf'], sets: 3, reps: '10 per gamba', rest: 75, tempo: '2-0-1',
      kf: [
        { p: { hip: [240, 196], t: 3, fN: [296, 312], fF: [190, 299], ftF: 38, hN: hang }, h: .3, d: 1.7, lab: 'Scendi in verticale · inspira', e: .5 },
        { p: { hip: [238, 252], t: 4, fN: [296, 312], fF: [190, 299], ftF: 38, hN: hang }, h: .2, hl: 'Ginocchio dietro vicino a terra', d: 1, lab: 'Spingi col piede davanti · espira', e: 1 }
      ],
      gear: [{ k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['Fai un passo lungo: piede davanti piatto, piede dietro sulle punte.', 'Manubri lungo i fianchi, busto dritto.', 'Scendi in verticale finché il ginocchio dietro quasi tocca terra.', 'Il ginocchio davanti resta sopra la caviglia.', 'Risali spingendo col tallone davanti. Completa le ripetizioni e cambia gamba.'],
      errs: ['Passo troppo corto', 'Ginocchio davanti che va verso l’interno', 'Busto inclinato in avanti'],
      tips: ['Più il passo è lungo, più lavorano i glutei.', 'Tieni il peso al 70% sulla gamba davanti.'],
      br: 'Inspira scendendo, espira risalendo.', yt: 'affondi statici manubri tecnica'
    },
    {
      id: 'stacco', n: 'Stacco da terra', g: 'Gambe', eq: 'bilanciere', lvl: 3,
      pri: ['glute', 'ham', 'low'], sec: ['quad', 'trap', 'fore', 'lat'], sets: 4, reps: '4-6', rest: 180, tempo: '1-1-2',
      kf: [
        { p: { hip: [210, 226], t: 60, fN: [258, 312], hN: [266, 290] }, h: .6, hl: 'Schiena neutra, spalle sopra il bilanciere', d: 1.3, lab: 'Spingi il pavimento, anche avanti · espira in alto', e: 1 },
        { p: { hip: [252, 184], t: -3, fN: [258, 312], hN: [258, 208] }, h: .6, hl: 'Blocca: glutei contratti, busto dritto', d: 1.7, lab: 'Riporta giù: anche indietro poi ginocchia', e: .5 }
      ],
      gear: [{ k: 'bar', at: 'hN', c: 'r' }],
      steps: ['Piedi alla larghezza delle anche, bilanciere sopra il centro del piede.', 'Piega le anche e prendi il bilanciere appena fuori dalle gambe.', 'Abbassa i fianchi finché le tibie toccano il bilanciere, petto alto, dorsali attivi.', 'Inspira, contrai l’addome e spingi il pavimento tenendo il bilanciere attaccato alle gambe.', 'Chiudi in piedi con glutei contratti, senza iperestendere la schiena.'],
      errs: ['Schiena arrotondata durante la tirata', 'Bilanciere che si allontana dalle gambe', 'Anche che salgono prima delle spalle'],
      tips: ['Pensa a “spingere il pavimento” più che a tirare il bilanciere.', 'Stringi il bilanciere come se volessi piegarlo: attiva i dorsali.'],
      br: 'Inspira e trattieni prima di staccare, espira solo a movimento completato.', yt: 'stacco da terra tecnica corretta'
    },
    {
      id: 'rdl', n: 'Stacco rumeno', g: 'Gambe', eq: 'bilanciere', lvl: 2,
      pri: ['ham', 'glute'], sec: ['low', 'fore'], sets: 3, reps: '8-10', rest: 120, tempo: '3-1-1',
      kf: [
        { p: { hip: [252, 184], t: -2, fN: [258, 312], hN: [258, 208] }, h: .4, d: 2.2, lab: 'Anche indietro, schiena piatta · inspira', e: .6 },
        { p: { hip: [216, 196], t: 72, fN: [258, 312], hN: [282, 278] }, h: .3, hl: 'Senti l’allungamento dei femorali', d: 1.2, lab: 'Spingi le anche in avanti · espira', e: 1 }
      ],
      gear: [{ k: 'bar', at: 'hN', c: 'b' }],
      steps: ['Parti in piedi col bilanciere davanti alle cosce, ginocchia morbide.', 'Spingi le anche indietro come per chiudere una porta col sedere.', 'Il bilanciere scivola lungo le cosce fino a metà tibia.', 'Schiena sempre neutra, le ginocchia restano quasi ferme.', 'Torna su spingendo le anche in avanti e contraendo i glutei.'],
      errs: ['Piegare troppo le ginocchia (diventa uno squat)', 'Arrotondare la schiena per scendere di più', 'Bilanciere lontano dalle gambe'],
      tips: ['Scendi solo finché la schiena resta piatta: la mobilità arriverà.', 'Ottimo anche con manubri o kettlebell.'],
      br: 'Inspira scendendo, espira risalendo.', yt: 'stacco rumeno tecnica'
    },
    {
      id: 'hipthrust', n: 'Hip thrust', g: 'Gambe', eq: 'bilanciere', lvl: 2,
      pri: ['glute'], sec: ['ham', 'quad', 'abs'], sets: 4, reps: '8-12', rest: 90, tempo: '1-2-2',
      kf: [
        { p: { hip: [262, 294], t: -60, fN: [322, 312], hN: [16, 4, 'l'] }, h: .2, d: 1, lab: 'Spingi le anche al soffitto · espira', e: 1 },
        { p: { hip: [270, 248], t: -92, fN: [322, 312], hN: [16, 4, 'l'] }, h: 1, hl: 'Stringi i glutei per 1–2 secondi', he: 1, d: 1.6, lab: 'Scendi controllando · inspira', e: .5 }
      ],
      gear: [{ k: 'bench', x: 96, w: 100, y: 262 }, { k: 'bar', at: 'hN', c: 'y' }],
      steps: ['Appoggia la parte alta della schiena al bordo di una panca.', 'Bilanciere sulle anche (usa un cuscinetto), piedi a terra alla larghezza delle anche.', 'Spingi coi talloni e solleva le anche finché il busto è parallelo al pavimento.', 'In alto le tibie sono verticali e il mento è rivolto verso il petto.', 'Tieni la contrazione 1–2 secondi e scendi lentamente.'],
      errs: ['Inarcare la zona lombare in alto', 'Piedi troppo lontani (lavorano i femorali)', 'Spingere con le punte'],
      tips: ['Lo sguardo resta in avanti: il busto ruota attorno alle scapole.', 'Il miglior esercizio d’isolamento per i glutei.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'hip thrust bilanciere tecnica'
    },
    {
      id: 'legpress', n: 'Leg press 45°', g: 'Gambe', eq: 'macchina', lvl: 1,
      pri: ['quad', 'glute'], sec: ['ham', 'calf'], sets: 3, reps: '10-12', rest: 120, tempo: '3-0-1',
      kf: [
        { p: { hip: [214, 256], t: -58, fN: [300, 166], ftN: -135, hN: [232, 266] }, h: .3, d: 2, lab: 'Piega le gambe verso il petto · inspira', e: .5 },
        { p: { hip: [214, 256], t: -58, fN: [262, 206], ftN: -135, hN: [232, 266] }, h: .2, hl: 'Ginocchia a 90°, lombari attaccati', d: 1.1, lab: 'Spingi la pedana · espira', e: 1 }
      ],
      gear: [{ k: 'bench', x: 176, w: 74, y: 270 }, { k: 'backpad', b0: -6, b1: 96 }, { k: 'sled', n: [.707, -.707], r0: [250, 250], r1: [420, 80], z: 'back' }],
      steps: ['Siediti con schiena e bacino ben appoggiati allo schienale.', 'Piedi al centro della pedana, alla larghezza delle spalle.', 'Sblocca le sicure e piega le gambe fino a circa 90°.', 'Spingi con tutto il piede senza staccare il bacino dal sedile.', 'Non bloccare del tutto le ginocchia in alto.'],
      errs: ['Bacino che si solleva in basso', 'Ginocchia che si chiudono verso l’interno', 'Bloccare le ginocchia in estensione'],
      tips: ['Piedi più in alto: più glutei e femorali. Più in basso: più quadricipiti.'],
      br: 'Inspira scendendo, espira spingendo.', yt: 'leg press 45 tecnica'
    },
    {
      id: 'legext', n: 'Leg extension', g: 'Gambe', eq: 'macchina', lvl: 1,
      pri: ['quad'], sec: [], sets: 3, reps: '12-15', rest: 60, tempo: '1-1-3',
      kf: [
        { p: { hip: [220, 236], t: -10, legN: [86, 88], ftN: 0, hN: [240, 262] }, h: .2, d: 1, lab: 'Estendi le gambe · espira', e: 1 },
        { p: { hip: [220, 236], t: -10, legN: [86, 6], ftN: -76, hN: [240, 262] }, h: 1, hl: 'Contrai i quadricipiti', he: 1, d: 2.2, lab: 'Torna giù lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'bench', x: 172, w: 110, y: 250 }, { k: 'backpad', b0: 2, b1: 90 }, { k: 'roller', at: 'fN', ant: 12, pivot: 'kN', z: 'front' }],
      steps: ['Regola lo schienale in modo che il ginocchio sia allineato al perno della macchina.', 'Il rullo poggia sulla parte bassa della tibia.', 'Impugna le maniglie laterali e tieni il bacino fermo.', 'Estendi le gambe fino quasi alla completa estensione.', 'Tieni un secondo e scendi in 2–3 secondi.'],
      errs: ['Slanciare il peso', 'Sollevare il bacino dal sedile', 'Scendere di colpo'],
      tips: ['Ottimo come pre-affaticamento o finisher.', 'Punte leggermente verso l’esterno: più lavoro sul vasto mediale.'],
      br: 'Espira estendendo, inspira scendendo.', yt: 'leg extension tecnica'
    },
    {
      id: 'legcurl', n: 'Leg curl sdraiato', g: 'Gambe', eq: 'macchina', lvl: 1,
      pri: ['ham'], sec: ['calf'], sets: 3, reps: '10-12', rest: 60, tempo: '1-1-3',
      kf: [
        { p: { hip: [214, 226], t: 90, legN: [-88, 4], ftN: 95, hN: [318, 250] }, h: .2, d: 1, lab: 'Porta i talloni verso i glutei · espira', e: 1 },
        { p: { hip: [214, 226], t: 90, legN: [-88, 118], ftN: 196, hN: [318, 250] }, h: .6, hl: 'Stringi i femorali', he: 1, d: 2, lab: 'Distendi lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'bench', x: 96, w: 250, y: 240 }, { k: 'roller', at: 'fN', ant: -11, pivot: 'kN', z: 'front' }],
      steps: ['Sdraiati a pancia in giù, ginocchia appena oltre il bordo della panca.', 'Il rullo poggia sopra i talloni, sulle caviglie.', 'Tieni le anche schiacciate sulla panca e impugna le maniglie.', 'Fletti le ginocchia portando i talloni verso i glutei.', 'Distendi lentamente senza far toccare il peso.'],
      errs: ['Sollevare il bacino', 'Movimento a scatti', 'Range di movimento parziale'],
      tips: ['Punte dei piedi verso di te (flesse) per aumentare il reclutamento.'],
      br: 'Espira flettendo, inspira distendendo.', yt: 'leg curl sdraiato tecnica'
    },
    {
      id: 'calf', n: 'Calf raise in piedi', g: 'Gambe', eq: 'manubri', lvl: 1,
      pri: ['calf'], sec: [], sets: 4, reps: '12-15', rest: 60, tempo: '1-2-2',
      kf: [
        { p: { hip: [256, 172], t: 0, fN: [262, 300], ftN: -18, hN: hang }, h: .4, hl: 'Allunga in basso', d: .9, lab: 'Sali sulle punte · espira', e: 1 },
        { p: { hip: [264, 152], t: 0, fN: [272, 280], ftN: 35, hN: hang }, h: 1, hl: 'Tieni in alto 1–2 secondi', he: 1, d: 1.6, lab: 'Scendi oltre il gradino · inspira', e: .5 }
      ],
      gear: [{ k: 'step', x: 278, y: 300, w: 72 }, { k: 'db', at: 'hN' }],
      steps: ['Appoggia l’avampiede sul bordo di uno step, talloni nel vuoto.', 'Tieni un manubrio in una mano e appoggiati con l’altra se serve.', 'Scendi lentamente sotto il livello dello step.', 'Sali sulle punte il più in alto possibile.', 'Tieni 1–2 secondi e ripeti.'],
      errs: ['Rimbalzare in basso', 'Piegare le ginocchia', 'Range parziale'],
      tips: ['I polpacci rispondono bene a serie lunghe e pause in allungamento.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'calf raise in piedi tecnica'
    },
    {
      id: 'bulgaro', n: 'Split squat bulgaro', g: 'Gambe', eq: 'manubri', lvl: 2,
      pri: ['quad', 'glute'], sec: ['ham', 'abs'], sets: 3, reps: '8-10 per gamba', rest: 90, tempo: '3-0-1',
      kf: [
        { p: { hip: [238, 200], t: 6, fN: [300, 312], fF: [178, 252], ftF: 180, hN: hang }, h: .3, d: 2, lab: 'Scendi in verticale · inspira', e: .55 },
        { p: { hip: [232, 254], t: 16, fN: [300, 312], fF: [178, 252], ftF: 180, hN: hang }, h: .2, hl: 'Coscia davanti parallela a terra', d: 1.1, lab: 'Spingi col tallone davanti · espira', e: 1 }
      ],
      gear: [{ k: 'bench', x: 96, w: 100, y: 258 }, { k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['Appoggia il collo del piede dietro su una panca.', 'Il piede davanti è a un passo lungo di distanza.', 'Scendi finché la coscia davanti è parallela al pavimento.', 'Busto leggermente inclinato in avanti per coinvolgere i glutei.', 'Risali spingendo col tallone davanti.'],
      errs: ['Piede davanti troppo vicino alla panca', 'Spingere con la gamba dietro', 'Perdere l’equilibrio per fretta'],
      tips: ['Inizia a corpo libero finché l’equilibrio è stabile.'],
      br: 'Inspira scendendo, espira risalendo.', yt: 'split squat bulgaro tecnica'
    },

    // ---------------- PETTO ----------------
    {
      id: 'panca', n: 'Panca piana', g: 'Petto', eq: 'bilanciere', lvl: 2,
      pri: ['pec'], sec: ['tri', 'delt'], sets: 4, reps: '6-8', rest: 150, tempo: '3-1-1',
      kf: [
        { p: { hip: [268, 248], t: -90, fN: [336, 312], hN: [190, 146], eN: [189, 198] }, h: .4, d: 2, lab: 'Porta il bilanciere al petto · inspira', e: .55 },
        { p: { hip: [268, 248], t: -90, fN: [336, 312], hN: [206, 212], eN: [214, 256] }, h: .3, hl: 'Tocca il petto senza rimbalzare', d: 1.1, lab: 'Spingi verso l’alto · espira', e: 1 }
      ],
      gear: [{ k: 'rack', x: 150, y: 110 }, BENCH, { k: 'bar', at: 'hN', c: 'b' }],
      steps: ['Sdraiati con gli occhi sotto il bilanciere, piedi ben piantati a terra.', 'Stringi le scapole e crea un leggero arco toracico.', 'Impugna poco oltre la larghezza delle spalle e stacca il bilanciere.', 'Scendi controllando fino alla parte bassa del petto, gomiti a circa 45°.', 'Spingi in alto e leggermente indietro fino a braccia tese.'],
      errs: ['Gomiti aperti a 90° (spalle sotto stress)', 'Rimbalzare il bilanciere sul petto', 'Sollevare i glutei dalla panca'],
      tips: ['Usa sempre un compagno o le sicure con carichi pesanti.', 'Spingi i piedi a terra: la forza parte dalle gambe.'],
      br: 'Inspira scendendo, espira spingendo.', yt: 'panca piana tecnica corretta'
    },
    {
      id: 'inclinata', n: 'Panca inclinata con manubri', g: 'Petto', eq: 'manubri', lvl: 2,
      pri: ['pec', 'delt'], sec: ['tri'], sets: 3, reps: '8-10', rest: 120, tempo: '3-0-1',
      kf: [
        { p: { hip: [236, 250], t: -50, fN: [300, 312], hN: [180, 96], eN: [177, 148] }, h: .3, d: 2, lab: 'Scendi ai lati del petto · inspira', e: .55 },
        { p: { hip: [236, 250], t: -50, fN: [300, 312], hN: [194, 178], eN: [206, 214] }, h: .2, hl: 'Allunga il petto', d: 1.1, lab: 'Spingi in alto · espira', e: 1 }
      ],
      gear: [{ k: 'bench', x: 196, w: 66, y: 262 }, { k: 'backpad', b0: -6, b1: 112 }, { k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['Inclina lo schienale a 30–45°.', 'Siediti con i manubri sulle cosce e portali alle spalle sdraiandoti.', 'Scapole indietro e in basso, piedi a terra.', 'Spingi i manubri sopra la parte alta del petto.', 'Scendi lentamente finché i gomiti sono poco sotto il busto.'],
      errs: ['Inclinazione eccessiva (diventa un lento)', 'Manubri che sbattono in alto', 'Gomiti troppo aperti'],
      tips: ['Enfatizza la parte alta del petto, spesso carente.'],
      br: 'Inspira scendendo, espira spingendo.', yt: 'panca inclinata manubri tecnica'
    },
    {
      id: 'pushup', n: 'Piegamenti (push-up)', g: 'Petto', eq: 'corpo', lvl: 1,
      pri: ['pec', 'tri'], sec: ['delt', 'abs'], sets: 3, reps: '10-20', rest: 60, tempo: '2-0-1',
      kf: [
        { p: { hip: [232, 246], t: 65, fN: [112, 296], ftN: 55, hN: [308, 313] }, h: .2, d: 1.5, lab: 'Scendi col corpo rigido · inspira', e: .55 },
        { p: { hip: [242, 290], t: 85, fN: [112, 296], ftN: 55, hN: [308, 313] }, h: .15, hl: 'Petto a un pugno da terra', d: .9, lab: 'Spingi il pavimento · espira', e: 1 }
      ],
      gear: [{ k: 'mat', x: 80, w: 300 }],
      steps: ['Mani poco oltre la larghezza delle spalle, dita in avanti.', 'Corpo in linea retta da testa a talloni: glutei e addome contratti.', 'Scendi piegando i gomiti a circa 45° dal busto.', 'Arriva col petto vicino al pavimento.', 'Spingi fino a braccia tese senza perdere l’allineamento.'],
      errs: ['Anche che cedono verso il basso', 'Sedere troppo alto', 'Testa che anticipa il movimento'],
      tips: ['Troppo difficile? Mani su una panca. Troppo facile? Piedi rialzati.'],
      br: 'Inspira scendendo, espira spingendo.', yt: 'piegamenti push up tecnica corretta'
    },
    {
      id: 'pullover', n: 'Pullover con manubrio', g: 'Petto', eq: 'manubri', lvl: 2,
      pri: ['pec', 'lat'], sec: ['tri', 'abs'], sets: 3, reps: '10-12', rest: 75, tempo: '3-1-2',
      kf: [
        { p: { hip: [268, 248], t: -90, fN: [336, 312], armN: [180, 10] }, h: .3, d: 2.2, lab: 'Porta il manubrio dietro la testa · inspira', e: .55 },
        { p: { hip: [268, 248], t: -90, fN: [336, 312], armN: [262, 20] }, h: .4, hl: 'Allunga dorsali e petto', d: 1.6, lab: 'Riporta sopra il petto · espira', e: 1 }
      ],
      gear: [BENCH, { k: 'db', at: 'hN' }],
      steps: ['Sdraiati sulla panca e tieni un manubrio con entrambe le mani sopra il petto.', 'Braccia quasi tese, gomiti leggermente morbidi.', 'Porta il manubrio dietro la testa descrivendo un arco.', 'Scendi finché senti l’allungamento di petto e dorsali.', 'Torna sopra il petto con lo stesso arco.'],
      errs: ['Piegare troppo i gomiti (diventa un french press)', 'Inarcare la schiena', 'Carico eccessivo'],
      tips: ['Mantieni le costole basse contraendo l’addome.'],
      br: 'Inspira andando indietro, espira tornando.', yt: 'pullover manubrio tecnica'
    },
    {
      id: 'dip', n: 'Dip alle parallele', g: 'Petto', eq: 'sbarra', lvl: 3,
      pri: ['pec', 'tri'], sec: ['delt'], sets: 3, reps: '6-12', rest: 120, tempo: '2-0-1',
      kf: [
        { p: { hip: [240, 152], t: 6, hN: [256, 170], fN: [214, 262], fF: [222, 258], ftN: 40 }, h: .3, d: 1.6, lab: 'Scendi inclinandoti in avanti · inspira', e: .55 },
        { p: { hip: [230, 204], t: 24, hN: [256, 170], fN: [200, 308], fF: [208, 302], ftN: 40 }, h: .2, hl: 'Spalle poco sotto i gomiti', d: 1, lab: 'Spingi fino a braccia tese · espira', e: 1 }
      ],
      gear: [{ k: 'dipbar', x: 256, y: 170, z: 'mid' }],
      steps: ['Sali sulle parallele a braccia tese, spalle basse.', 'Piega le gambe e incrocia le caviglie.', 'Inclina il busto in avanti per coinvolgere di più il petto.', 'Scendi finché le spalle sono poco sotto i gomiti.', 'Spingi fino a distendere le braccia.'],
      errs: ['Scendere troppo in basso con spalle rigide', 'Spalle che salgono verso le orecchie', 'Dondolare'],
      tips: ['Busto verticale = più tricipiti. Busto inclinato = più petto.', 'Usa l’elastico di assistenza se non riesci ancora.'],
      br: 'Inspira scendendo, espira spingendo.', yt: 'dip parallele tecnica petto'
    },

    // ---------------- SCHIENA ----------------
    {
      id: 'trazioni', n: 'Trazioni alla sbarra', g: 'Schiena', eq: 'sbarra', lvl: 3, view: [0, -30, 480, 360],
      pri: ['lat', 'bi'], sec: ['rdelt', 'trap', 'fore', 'abs'], sets: 4, reps: '5-10', rest: 150, tempo: '1-1-3',
      kf: [
        { p: { hip: [244, 186], t: 4, hN: [252, 6], fN: [214, 290], fF: [222, 284], ftN: 40 }, h: .4, hl: 'Appeso, scapole attive', d: 1.1, lab: 'Tira i gomiti verso i fianchi · espira', e: 1 },
        { p: { hip: [240, 98], t: -6, hN: [252, 6], fN: [206, 204], fF: [214, 198], ftN: 40 }, h: .3, hl: 'Mento sopra la sbarra', he: 1, d: 2, lab: 'Scendi lentamente · inspira', e: .5 }
      ],
      gear: [{ k: 'pullbar', x: 252, y: 4 }],
      steps: ['Impugna la sbarra prona, poco oltre la larghezza delle spalle.', 'Parti appeso a braccia tese, abbassa le scapole.', 'Tira portando i gomiti verso i fianchi e il petto verso la sbarra.', 'Sali finché il mento supera la sbarra.', 'Scendi in 2–3 secondi fino a braccia tese.'],
      errs: ['Slanciarsi con le gambe (kipping)', 'Mezze ripetizioni', 'Spalle incassate verso le orecchie'],
      tips: ['Non ne fai ancora una? Usa elastici, macchina assistita o solo la fase negativa.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'trazioni alla sbarra tecnica corretta'
    },
    {
      id: 'latmachine', n: 'Lat machine', g: 'Schiena', eq: 'cavi', lvl: 1,
      pri: ['lat'], sec: ['bi', 'rdelt', 'trap'], sets: 3, reps: '10-12', rest: 90, tempo: '1-1-3',
      kf: [
        { p: { hip: [232, 238], t: -8, fN: [300, 312], hN: [254, 58] }, h: .3, d: 1.1, lab: 'Tira la barra al petto · espira', e: 1 },
        { p: { hip: [232, 238], t: -16, fN: [300, 312], hN: [252, 166] }, h: .4, hl: 'Petto alto, scapole strette', he: 1, d: 2, lab: 'Accompagna la barra in alto · inspira', e: .5 }
      ],
      gear: [{ k: 'tower', x: 336, y: 6 }, { k: 'line', a: [256, 12], b: [336, 12], w: 7, z: 'back' }, { k: 'bench', x: 190, w: 86, y: 252 }, { k: 'knee', z: 'front' }, { k: 'cable', p: [256, 14], at: 'hN', handle: 'bar' }],
      steps: ['Regola il cuscinetto per bloccare bene le cosce.', 'Impugna la barra larga, presa prona.', 'Inclinati leggermente indietro, petto in fuori.', 'Tira la barra verso la parte alta del petto portando i gomiti in basso.', 'Risali controllando finché le braccia sono tese.'],
      errs: ['Tirare la barra dietro la nuca', 'Dondolare col busto', 'Tirare solo con le braccia'],
      tips: ['Pensa a “mettere i gomiti nelle tasche posteriori”.'],
      br: 'Espira tirando, inspira risalendo.', yt: 'lat machine tecnica corretta'
    },
    {
      id: 'rematore', n: 'Rematore con bilanciere', g: 'Schiena', eq: 'bilanciere', lvl: 2,
      pri: ['lat', 'trap'], sec: ['rdelt', 'bi', 'low', 'ham'], sets: 4, reps: '8-10', rest: 120, tempo: '1-1-2',
      kf: [
        { p: { hip: [214, 196], t: 62, fN: [262, 312], hN: [282, 262] }, h: .3, d: .9, lab: 'Tira il bilanciere all’ombelico · espira', e: 1 },
        { p: { hip: [214, 196], t: 62, fN: [262, 312], hN: [258, 214] }, h: .5, hl: 'Stringi le scapole', he: 1, d: 1.6, lab: 'Distendi le braccia · inspira', e: .5 }
      ],
      gear: [{ k: 'bar', at: 'hN', c: 'g' }],
      steps: ['Piedi alla larghezza delle anche, ginocchia leggermente piegate.', 'Piega il busto in avanti a circa 45°, schiena neutra.', 'Impugna il bilanciere prono, braccia tese.', 'Tira verso l’ombelico portando i gomiti indietro.', 'Stringi le scapole e torna giù controllando.'],
      errs: ['Raddrizzare il busto ad ogni ripetizione', 'Schiena arrotondata', 'Usare lo slancio'],
      tips: ['Presa supina: più bicipiti e dorsali bassi.'],
      br: 'Espira tirando, inspira distendendo.', yt: 'rematore bilanciere tecnica'
    },
    {
      id: 'rematoremanubrio', n: 'Rematore con manubrio', g: 'Schiena', eq: 'manubri', lvl: 1,
      pri: ['lat'], sec: ['rdelt', 'bi', 'trap'], sets: 3, reps: '10 per lato', rest: 75, tempo: '1-1-2',
      kf: [
        { p: { hip: [198, 180], t: 70, fN: [224, 312], fF: [136, 246], ftF: 170, hN: [278, 262], hF: [292, 248] }, h: .3, d: .9, lab: 'Tira il gomito verso l’anca · espira', e: 1 },
        { p: { hip: [198, 180], t: 70, fN: [224, 312], fF: [136, 246], ftF: 170, hN: [236, 198], hF: [292, 248] }, h: .4, hl: 'Scapola stretta verso la colonna', he: 1, d: 1.6, lab: 'Distendi il braccio · inspira', e: .5 }
      ],
      gear: [{ k: 'bench', x: 120, w: 190, y: 254 }, { k: 'db', at: 'hN' }],
      steps: ['Appoggia ginocchio e mano dello stesso lato sulla panca.', 'Schiena piatta e parallela al pavimento.', 'Il manubrio pende a braccio teso sotto la spalla.', 'Tira il gomito verso l’anca, vicino al corpo.', 'Scendi lentamente allungando il dorsale.'],
      errs: ['Ruotare il busto per sollevare', 'Tirare verso il petto invece che verso l’anca', 'Schiena curva'],
      tips: ['Ottimo per correggere squilibri tra i due lati.'],
      br: 'Espira tirando, inspira scendendo.', yt: 'rematore manubrio tecnica'
    },
    {
      id: 'pulley', n: 'Pulley basso', g: 'Schiena', eq: 'cavi', lvl: 1,
      pri: ['lat', 'trap'], sec: ['rdelt', 'bi'], sets: 3, reps: '10-12', rest: 90, tempo: '1-1-2',
      kf: [
        { p: { hip: [196, 262], t: 26, fN: [310, 270], ftN: -85, hN: [322, 236] }, h: .3, d: 1, lab: 'Tira al ventre, petto fuori · espira', e: 1 },
        { p: { hip: [196, 262], t: 2, fN: [310, 270], ftN: -85, hN: [254, 232] }, h: .5, hl: 'Scapole unite', he: 1, d: 1.7, lab: 'Distendi in avanti · inspira', e: .5 }
      ],
      gear: [{ k: 'tower', x: 376, y: 150 }, { k: 'bench', x: 140, w: 120, y: 274 }, { k: 'line', a: [322, 254], b: [322, 304], w: 8, z: 'back' }, { k: 'cable', p: [356, 262], at: 'hN', handle: 'bar', dirn: -1 }],
      steps: ['Siediti con i piedi sulla pedana, ginocchia leggermente piegate.', 'Impugna il triangolo, schiena dritta.', 'Tira verso l’ombelico portando i gomiti indietro vicino ai fianchi.', 'Petto in fuori e scapole strette a fine movimento.', 'Torna avanti lentamente allungando la schiena, senza arrotondarla.'],
      errs: ['Dondolare avanti e indietro col busto', 'Spalle che salgono', 'Arrotondare la schiena in avanti'],
      tips: ['Il busto si muove appena: il lavoro lo fanno dorsali e scapole.'],
      br: 'Espira tirando, inspira distendendo.', yt: 'pulley basso tecnica'
    },
    {
      id: 'facepull', n: 'Face pull ai cavi', g: 'Spalle', eq: 'cavi', lvl: 1,
      pri: ['rdelt', 'trap'], sec: ['bi'], sets: 3, reps: '12-15', rest: 60, tempo: '1-1-2',
      kf: [
        { p: { hip: [232, 184], t: -4, fN: [240, 312], hN: [330, 100], eN: [277, 102] }, h: .2, d: 1, lab: 'Tira la corda al viso · espira', e: 1 },
        { p: { hip: [232, 184], t: -4, fN: [240, 312], hN: [266, 92], eN: [214, 90] }, h: .6, hl: 'Gomiti alti, ruota le spalle fuori', he: 1, d: 1.6, lab: 'Torna avanti · inspira', e: .45 }
      ],
      gear: [{ k: 'tower', x: 440, y: 30 }, { k: 'cable', p: [424, 96], at: 'hN', handle: 'rope', dirn: 1 }],
      steps: ['Cavo all’altezza del viso con la corda.', 'Impugna la corda con i pollici verso di te.', 'Tira verso il viso aprendo la corda ai lati della testa.', 'Gomiti alti, all’altezza delle spalle.', 'Torna avanti controllando.'],
      errs: ['Gomiti bassi (diventa un rematore)', 'Inclinarsi indietro', 'Carico troppo alto'],
      tips: ['Fondamentale per la salute delle spalle: fallo spesso.'],
      br: 'Espira tirando, inspira tornando.', yt: 'face pull tecnica'
    },

    // ---------------- SPALLE ----------------
    {
      id: 'military', n: 'Lento avanti in piedi', g: 'Spalle', eq: 'bilanciere', lvl: 2, view: TALL,
      pri: ['delt', 'tri'], sec: ['trap', 'abs', 'pec'], sets: 4, reps: '6-8', rest: 150, tempo: '2-0-1',
      kf: [
        { p: { hip: [246, 184], t: -2, fN: [252, 312], hN: [260, 110], eN: [265, 140], hd: -8 }, h: .3, hl: 'Bilanciere sulle clavicole', d: 1.1, lab: 'Spingi in verticale · espira', e: 1 },
        { p: { hip: [246, 184], t: 2, fN: [252, 312], hN: [250, -2], eN: [249, 50], hd: 6 }, h: .3, hl: 'Testa “dentro la finestra”', d: 1.8, lab: 'Riporta alle clavicole · inspira', e: .5 }
      ],
      gear: [{ k: 'bar', at: 'hN', c: 'b' }],
      steps: ['Bilanciere sulla parte alta del petto, mani poco oltre le spalle.', 'Glutei e addome contratti, piedi alla larghezza delle anche.', 'Spingi in verticale spostando la testa indietro al passaggio.', 'In alto il bilanciere è sopra la nuca, braccia tese.', 'Riporta giù controllando fino alle clavicole.'],
      errs: ['Inarcare la schiena', 'Spingere in avanti invece che in verticale', 'Usare le gambe (diventa push press)'],
      tips: ['Stringi forte i glutei: proteggono la zona lombare.'],
      br: 'Inspira in basso, espira superato il punto critico.', yt: 'lento avanti bilanciere in piedi tecnica'
    },
    {
      id: 'frontali', n: 'Alzate frontali', g: 'Spalle', eq: 'manubri', lvl: 1,
      pri: ['delt'], sec: ['trap', 'pec'], sets: 3, reps: '12', rest: 60, tempo: '1-1-2',
      kf: [
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [6, 8] }, h: .2, d: 1, lab: 'Alza il braccio davanti · espira', e: 1 },
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [90, 6] }, h: .5, hl: 'Altezza spalle', he: 1, d: 1.6, lab: 'Scendi lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['In piedi con i manubri davanti alle cosce.', 'Gomiti leggermente morbidi.', 'Solleva in avanti fino all’altezza delle spalle.', 'Pausa breve in alto.', 'Scendi lentamente senza dondolare.'],
      errs: ['Slanciare col busto', 'Salire oltre la linea delle spalle', 'Scendere di colpo'],
      tips: ['Puoi alternare le braccia per controllare meglio il movimento.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'alzate frontali manubri tecnica'
    },
    {
      id: 'scrollate', n: 'Scrollate con manubri', g: 'Spalle', eq: 'manubri', lvl: 1,
      pri: ['trap'], sec: ['fore'], sets: 3, reps: '12-15', rest: 60, tempo: '1-2-2',
      kf: [
        { p: { hip: [240, 184], t: 0, fN: [246, 312], sh: 0, hN: [2, -24, 'l'] }, h: .3, d: .8, lab: 'Spalle verso le orecchie · espira', e: 1 },
        { p: { hip: [240, 184], t: 0, fN: [246, 312], sh: 13, hN: [2, -11, 'l'] }, h: 1, hl: 'Tieni la contrazione', he: 1, d: 1.4, lab: 'Abbassa lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['In piedi, manubri lungo i fianchi, braccia tese.', 'Solleva le spalle verso le orecchie in verticale.', 'Tieni 1–2 secondi in alto.', 'Abbassa lentamente fino in fondo.'],
      errs: ['Ruotare le spalle', 'Piegare i gomiti', 'Testa in avanti'],
      tips: ['Movimento corto: conta la contrazione, non il carico.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'scrollate manubri trapezi tecnica'
    },

    // ---------------- BRACCIA ----------------
    {
      id: 'curl', n: 'Curl con manubri', g: 'Braccia', eq: 'manubri', lvl: 1,
      pri: ['bi'], sec: ['fore'], sets: 3, reps: '10-12', rest: 60, tempo: '1-1-3',
      kf: [
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [4, 6] }, h: .2, d: 1, lab: 'Fletti il gomito · espira', e: 1 },
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [12, 138] }, h: .5, hl: 'Stringi il bicipite', he: 1, d: 2, lab: 'Distendi lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'db', at: 'hF' }, { k: 'db', at: 'hN' }],
      steps: ['In piedi, manubri lungo i fianchi, palmi in avanti.', 'Gomiti fermi vicino al busto.', 'Fletti portando i manubri verso le spalle.', 'Stringi in alto un istante.', 'Scendi in 2–3 secondi fino a braccio teso.'],
      errs: ['Gomiti che avanzano', 'Slancio col busto', 'Discesa veloce'],
      tips: ['La fase di discesa lenta è quella che fa crescere di più.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'curl manubri bicipiti tecnica'
    },
    {
      id: 'hammer', n: 'Curl a martello', g: 'Braccia', eq: 'manubri', lvl: 1,
      pri: ['bi', 'fore'], sec: [], sets: 3, reps: '10-12', rest: 60, tempo: '1-1-3',
      kf: [
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [4, 6] }, h: .2, d: 1, lab: 'Fletti con presa neutra · espira', e: 1 },
        { p: { hip: [240, 184], t: 0, fN: [246, 312], armN: [12, 132] }, h: .4, hl: 'Pollici verso le spalle', he: 1, d: 2, lab: 'Distendi lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'db', at: 'hF', side: true }, { k: 'db', at: 'hN', side: true }],
      steps: ['Manubri lungo i fianchi con i palmi rivolti verso il corpo.', 'Gomiti fermi ai lati del busto.', 'Fletti mantenendo la presa neutra (a martello).', 'Scendi controllando.'],
      errs: ['Ruotare il polso', 'Usare le spalle', 'Inclinarsi indietro'],
      tips: ['Sviluppa brachiale e brachioradiale: braccia più spesse.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'curl a martello tecnica'
    },
    {
      id: 'french', n: 'French press (skull crusher)', g: 'Braccia', eq: 'bilanciere', lvl: 2,
      pri: ['tri'], sec: [], sets: 3, reps: '10-12', rest: 75, tempo: '3-0-1',
      kf: [
        { p: { hip: [268, 248], t: -90, fN: [336, 312], armN: [186, 2] }, h: .3, d: 2, lab: 'Porta la barra verso la fronte · inspira', e: .55 },
        { p: { hip: [268, 248], t: -90, fN: [336, 312], armN: [186, 108] }, h: .2, hl: 'Gomiti fermi e stretti', d: 1.1, lab: 'Distendi le braccia · espira', e: 1 }
      ],
      gear: [BENCH, { k: 'bar', at: 'hN', r: 17, c: 'k' }],
      steps: ['Sdraiati con un bilanciere EZ a braccia tese sopra il petto.', 'Inclina leggermente le braccia verso la testa.', 'Piega solo i gomiti portando la barra verso la fronte.', 'I gomiti restano fermi e rivolti al soffitto.', 'Distendi le braccia contraendo i tricipiti.'],
      errs: ['Gomiti che si aprono', 'Muovere le spalle', 'Carico eccessivo'],
      tips: ['Portare la barra appena dietro la testa allunga di più il capo lungo.'],
      br: 'Inspira scendendo, espira distendendo.', yt: 'french press skull crusher tecnica'
    },
    {
      id: 'pushdown', n: 'Pushdown ai cavi', g: 'Braccia', eq: 'cavi', lvl: 1,
      pri: ['tri'], sec: [], sets: 3, reps: '12-15', rest: 60, tempo: '1-1-2',
      kf: [
        { p: { hip: [236, 184], t: 8, fN: [244, 312], armN: [8, 105] }, h: .2, d: 1, lab: 'Spingi in basso · espira', e: 1 },
        { p: { hip: [236, 184], t: 8, fN: [244, 312], armN: [4, 2] }, h: .5, hl: 'Braccia tese, tricipiti contratti', he: 1, d: 1.6, lab: 'Risali fino a 90° · inspira', e: .45 }
      ],
      gear: [{ k: 'tower', x: 340, y: 10 }, { k: 'line', a: [300, 16], b: [340, 16], w: 7, z: 'back' }, { k: 'cable', p: [300, 20], at: 'hN', handle: 'rope', dirn: 1 }],
      steps: ['Cavo alto con corda o barra, busto leggermente inclinato.', 'Gomiti fermi ai fianchi.', 'Spingi in basso fino a braccia tese.', 'Apri leggermente la corda in fondo.', 'Risali lentamente fino a circa 90°.'],
      errs: ['Gomiti che si alzano', 'Usare il peso del corpo', 'Range troppo corto'],
      tips: ['Tieni le spalle basse e il petto alto.'],
      br: 'Espira spingendo, inspira risalendo.', yt: 'pushdown cavi tricipiti tecnica'
    },

    // ---------------- CORE ----------------
    {
      id: 'plank', n: 'Plank', g: 'Core', eq: 'corpo', lvl: 1, timed: true,
      pri: ['abs'], sec: ['obl', 'glute', 'delt'], sets: 3, reps: '30-60 s', rest: 45, tempo: 'Isometria',
      kf: [
        { p: { hip: [222, 276], t: 78, fN: [96, 295], ftN: 60, armN: [2, 88] }, h: .8, hl: 'Corpo in linea, addome contratto', he: .8, d: 1.6, lab: 'Respira regolare', e: .8 },
        { p: { hip: [222, 273], t: 77.5, fN: [96, 295], ftN: 60, armN: [2, 88] }, h: .6, hl: 'Glutei stretti', he: .9, d: 1.6, lab: 'Non trattenere il respiro', e: .8 }
      ],
      gear: [{ k: 'mat', x: 70, w: 330 }],
      steps: ['Avambracci a terra, gomiti sotto le spalle.', 'Gambe tese, appoggio sulle punte.', 'Contrai addome e glutei: corpo in linea retta.', 'Sguardo verso il pavimento, collo neutro.', 'Mantieni respirando regolarmente.'],
      errs: ['Anche che cedono', 'Sedere troppo alto', 'Trattenere il respiro'],
      tips: ['Meglio 30 secondi perfetti che 2 minuti scomposti.'],
      br: 'Respira in modo regolare e profondo.', yt: 'plank tecnica corretta'
    },
    {
      id: 'crunch', n: 'Crunch', g: 'Core', eq: 'corpo', lvl: 1,
      pri: ['abs'], sec: ['obl'], sets: 3, reps: '15-20', rest: 45, tempo: '1-1-2',
      kf: [
        { p: { hip: [250, 304], t: -91, fN: [324, 312], hN: [4, 100, 'l'], eN: [20, 92, 'l'] }, h: .2, d: .9, lab: 'Arrotola il busto · espira', e: 1 },
        { p: { hip: [250, 304], t: -64, fN: [324, 312], hN: [4, 100, 'l'], eN: [20, 92, 'l'] }, h: .5, hl: 'Scapole staccate da terra', he: 1, d: 1.4, lab: 'Torna giù lentamente · inspira', e: .45 }
      ],
      gear: [{ k: 'mat', x: 110, w: 280 }],
      steps: ['Sdraiati supino, ginocchia piegate e piedi a terra.', 'Mani ai lati della testa, senza tirare il collo.', 'Espira e arrotola il busto staccando le scapole.', 'Avvicina le costole al bacino.', 'Torna giù lentamente.'],
      errs: ['Tirare la testa con le mani', 'Salire troppo (diventa sit-up)', 'Movimento veloce'],
      tips: ['Tieni lo spazio di un pugno tra mento e petto.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'crunch addominali tecnica'
    },
    {
      id: 'legraise', n: 'Leg raise a terra', g: 'Core', eq: 'corpo', lvl: 2,
      pri: ['abs'], sec: ['obl'], sets: 3, reps: '10-15', rest: 60, tempo: '1-1-3',
      kf: [
        { p: { hip: [232, 304], t: -90, legN: [96, 2], ftN: -70, hN: [266, 310] }, h: .2, d: 1.1, lab: 'Solleva le gambe tese · espira', e: 1 },
        { p: { hip: [232, 304], t: -90, legN: [176, 4], ftN: -150, hN: [266, 310] }, h: .3, hl: 'Bacino fermo a terra', d: 2, lab: 'Scendi senza toccare terra · inspira', e: .6 }
      ],
      gear: [{ k: 'mat', x: 100, w: 300 }],
      steps: ['Sdraiati supino con le mani lungo i fianchi o sotto i glutei.', 'Gambe tese e unite.', 'Solleva le gambe fino alla verticale.', 'Scendi lentamente fermandoti prima di toccare terra.', 'La zona lombare resta schiacciata a terra.'],
      errs: ['Inarcare la schiena in basso', 'Slanciare le gambe', 'Trattenere il respiro'],
      tips: ['Se la schiena si inarca, piega leggermente le ginocchia.'],
      br: 'Espira salendo, inspira scendendo.', yt: 'leg raise a terra tecnica'
    },
    {
      id: 'mountain', n: 'Mountain climber', g: 'Total body', eq: 'corpo', lvl: 1, timed: true,
      pri: ['abs', 'quad'], sec: ['delt', 'glute', 'pec'], sets: 3, reps: '30 s', rest: 45, tempo: 'Veloce',
      kf: [
        { p: { hip: [228, 250], t: 66, hN: [306, 313], fN: [112, 296], ftN: 55, fF: [236, 300], ftF: 40 }, d: .34, lab: 'Ginocchio al petto, alterna', e: .9 },
        { p: { hip: [228, 250], t: 66, hN: [306, 313], fN: [236, 300], ftN: 40, fF: [112, 296], ftF: 55 }, d: .34, lab: 'Spalle sopra le mani', e: .9 }
      ],
      gear: [{ k: 'mat', x: 80, w: 300 }],
      steps: ['Posizione di piegamento a braccia tese.', 'Porta un ginocchio verso il petto.', 'Cambia gamba rapidamente come se corressi.', 'Anche basse e stabili, spalle sopra le mani.'],
      errs: ['Sedere troppo alto', 'Spalle dietro le mani', 'Piedi che non toccano terra'],
      tips: ['Perfetto per il riscaldamento o come finisher cardio.'],
      br: 'Respira in modo ritmico.', yt: 'mountain climber esercizio tecnica'
    },
    {
      id: 'kbswing', n: 'Kettlebell swing', g: 'Total body', eq: 'kettlebell', lvl: 2,
      pri: ['glute', 'ham'], sec: ['low', 'delt', 'abs', 'fore'], sets: 4, reps: '15', rest: 75, tempo: 'Esplosivo',
      kf: [
        { p: { hip: [206, 204], t: 64, fN: [258, 312], hN: [240, 266] }, h: .05, d: .55, lab: 'Esplodi con le anche · espira', e: 1 },
        { p: { hip: [246, 184], t: -4, fN: [258, 312], hN: [350, 118] }, h: .18, hl: 'Il kettlebell galleggia', d: .6, lab: 'Lascia cadere, anche indietro · inspira', e: .5 }
      ],
      gear: [{ k: 'kb', at: 'hN' }],
      steps: ['Piedi poco oltre le spalle, kettlebell a terra davanti a te.', 'Piega le anche, afferralo e lancialo indietro tra le gambe.', 'Spingi le anche in avanti in modo esplosivo.', 'Il kettlebell sale fino al petto per inerzia: le braccia guidano, non sollevano.', 'Lascialo ricadere e piega di nuovo le anche.'],
      errs: ['Fare uno squat invece di un hip hinge', 'Sollevare con le spalle', 'Inarcare la schiena in alto'],
      tips: ['È un movimento di anche: pensa a un salto in lungo da fermo.'],
      br: 'Espira forte in alto, inspira in discesa.', yt: 'kettlebell swing tecnica corretta'
    },
    {
      id: 'burpee', n: 'Burpee', g: 'Total body', eq: 'corpo', lvl: 2, view: TALL,
      pri: ['quad', 'pec', 'abs'], sec: ['glute', 'delt', 'tri', 'calf'], sets: 3, reps: '10', rest: 60, tempo: 'Esplosivo',
      kf: [
        { p: { hip: [252, 184], t: 2, fN: [258, 312], ftN: 0, hN: [256, 208] }, h: .3, d: .45, lab: 'Accovacciati, mani a terra', e: .5 },
        { p: { hip: [226, 262], t: 44, fN: [258, 312], ftN: 0, hN: [304, 313] }, d: .3, lab: 'Salta indietro in plank', e: .7 },
        { p: { hip: [228, 248], t: 65, fN: [112, 296], ftN: 55, hN: [304, 313] }, h: .25, hl: 'Plank solido', d: .35, lab: 'Riporta i piedi alle mani', e: .8 },
        { p: { hip: [226, 262], t: 44, fN: [258, 312], ftN: 0, hN: [304, 313] }, d: .35, lab: 'Salta in alto, braccia su', e: 1 },
        { p: { hip: [256, 146], t: 0, fN: [262, 284], ftN: 40, hN: [262, -26] }, d: .35, lab: 'Atterra morbido', e: .6 }
      ],
      gear: [],
      steps: ['In piedi, piedi alla larghezza delle spalle.', 'Accovacciati e appoggia le mani a terra.', 'Salta indietro coi piedi in posizione di plank.', 'Riporta i piedi verso le mani con un salto.', 'Salta in alto con le braccia sopra la testa e atterra morbido.'],
      errs: ['Anche che crollano nel plank', 'Atterrare a gambe rigide', 'Schiena curva quando ti accovacci'],
      tips: ['Aggiungi un piegamento nel plank per la versione completa.'],
      br: 'Respira in modo ritmico, espira nel salto.', yt: 'burpee tecnica corretta'
    }
  ];

  const byId = Object.fromEntries(X.map(e => [e.id, e]));
  window.LIB = { X, byId, M, GROUPS, EQ };
})();
