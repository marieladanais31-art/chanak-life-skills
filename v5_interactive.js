// Life Skills v5 — secciones interactivas (Devocional, 7 Dominios, Herramientas) y «¿Por qué Daniel?».
// Reglas: no renombra ni borra ninguna clave de localStorage existente. Las herramientas escriben en las MISMAS
// claves de siempre (chanak_tracker_days, chanak_habit_name, chanak_coat_*) con el mismo formato; lo nuevo va en
// claves aditivas chanak_v5_*. Sin datos personales.

import { DOMAINS_V5 } from './domains_v5.js';

// ---------- almacenamiento seguro ----------
export const store = {
  get(key, fallback) {
    try { const r = localStorage.getItem(key); return r === null ? fallback : JSON.parse(r); } catch (e) { return fallback; }
  },
  getRaw(key, fallback = '') {
    try { const r = localStorage.getItem(key); return r === null ? fallback : r; } catch (e) { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ } },
  setRaw(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* sin almacenamiento */ } },
};

const todayStr = () => new Date().toISOString().slice(0, 10);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- ¿Por qué Daniel? ----------
export const WHY_DANIEL = {
  es: {
    title: '¿Por qué Daniel?',
    body: 'Daniel era un joven llevado lejos de su casa a Babilonia, una cultura que no compartía su fe. Allí «propuso en su corazón» no contaminarse (Daniel 1:8) y fue fiel con excelencia durante décadas, sirviendo a reyes sin dejar de orar (Daniel 6:10). Es el modelo bíblico de alguien que vive su fe en un mundo que piensa distinto, justo lo que Chanak forma en ti.',
    how: 'Cada rasgo lo miramos primero en Cristo, el modelo perfecto, y después en Daniel, un ser humano que lo practicó confiando en Dios. Así aprendes que sí se puede.',
  },
  en: {
    title: 'Why Daniel?',
    body: 'Daniel was a young man taken far from home to Babylon, a culture that did not share his faith. There he “purposed in his heart” not to defile himself (Daniel 1:8) and stayed faithful with excellence for decades, serving kings without ever stopping to pray (Daniel 6:10). He is the biblical model of living your faith in a world that thinks differently, exactly what Chanak forms in you.',
    how: 'We look at every trait first in Christ, the perfect model, and then in Daniel, a human being who practiced it by trusting God. That way you learn it can be done.',
  },
};

// ---------- 7 dominios: propósito, rasgos, Cristo → Daniel, reto ----------
export const DOMAIN_DETAIL = {
  D1: {
    purpose: { es: 'Poner a Dios primero. Es la base: sin fundamento firme, todo lo demás se cae.', en: 'Putting God first. This is the base: without a solid foundation everything else falls.' },
    traits: { es: ['Fe', 'Obediencia', 'Gratitud', 'Humildad', 'Paz interior', 'Fidelidad', 'Reverencia'], en: ['Faith', 'Obedience', 'Gratitude', 'Humility', 'Inner peace', 'Faithfulness', 'Reverence'] },
    christ: { ref: 'Hebreos 12:2', es: 'Jesús es el autor y consumador de nuestra fe: confió en el Padre hasta el final.', en: 'Jesus is the author and finisher of our faith: He trusted the Father to the end.' },
    daniel: { ref: 'Daniel 6:10', es: 'Daniel oraba tres veces al día con las ventanas abiertas, aunque orar estaba prohibido.', en: 'Daniel prayed three times a day with his windows open, even when prayer was forbidden.' },
    challenge: { es: 'Hoy dedica cinco minutos a hablar con Dios, sin pedir nada: solo dale gracias.', en: 'Today spend five minutes talking with God, asking for nothing: just thank Him.' },
  },
  D2: {
    purpose: { es: 'Formar tu carácter personal: hacer bien las cosas aunque nadie te vea.', en: 'Building your personal character: doing things well even when nobody is watching.' },
    traits: { es: ['Integridad', 'Autocontrol', 'Diligencia', 'Perseverancia', 'Templanza', 'Responsabilidad', 'Excelencia'], en: ['Integrity', 'Self-control', 'Diligence', 'Perseverance', 'Temperance', 'Responsibility', 'Excellence'] },
    christ: { ref: 'Lucas 2:52', es: 'Jesús crecía en sabiduría, en estatura y en gracia para con Dios y los hombres.', en: 'Jesus grew in wisdom, in stature and in favour with God and man.' },
    daniel: { ref: 'Daniel 1:8', es: 'Daniel decidió en su corazón no contaminarse y cuidó su cuerpo y su palabra.', en: 'Daniel resolved in his heart not to defile himself and took care of his body and his word.' },
    challenge: { es: 'Elige una tarea que sueles dejar a medias y termínala bien hoy.', en: 'Pick a task you usually leave half done and finish it well today.' },
  },
  D3: {
    purpose: { es: 'Aprender a tratar bien a los demás: amigos, vecinos y también quienes te fallan.', en: 'Learning to treat others well: friends, neighbors and also those who let you down.' },
    traits: { es: ['Respeto', 'Bondad', 'Compasión', 'Perdón', 'Lealtad', 'Generosidad', 'Mansedumbre'], en: ['Respect', 'Kindness', 'Compassion', 'Forgiveness', 'Loyalty', 'Generosity', 'Meekness'] },
    christ: { ref: 'Juan 13:34-35', es: 'Jesús nos dio un mandamiento nuevo: amarnos como Él nos amó.', en: 'Jesus gave a new command: love one another as He loved us.' },
    daniel: { ref: 'Daniel 1:9', es: 'Dios hizo que Daniel hallara gracia y buena voluntad ante el jefe de los eunucos; trató con respeto a quien tenía autoridad.', en: 'God gave Daniel favour and tender love with the chief of the eunuchs; he treated authority with respect.' },
    challenge: { es: 'Haz algo amable por alguien que no te lo espera, y no se lo cuentes a nadie.', en: 'Do something kind for someone who does not expect it, and tell no one.' },
  },
  D4: {
    purpose: { es: 'Honrar y fortalecer a tu familia, el primer lugar donde se aprende la fe.', en: 'Honoring and strengthening your family, the first place where faith is learned.' },
    traits: { es: ['Amor familiar', 'Honrar a los padres', 'Fidelidad de pacto', 'Crianza', 'Protección', 'Legado', 'Servicio doméstico'], en: ['Family love', 'Honor parents', 'Covenant faithfulness', 'Nurture', 'Protection', 'Legacy', 'Household service'] },
    christ: { ref: 'Lucas 2:51', es: 'Jesús volvió a Nazaret y estaba sujeto a José y María.', en: 'Jesus went down to Nazareth and was subject to Joseph and Mary.' },
    daniel: { ref: 'Daniel 1:3-8', es: 'Lejos de su casa, Daniel siguió siendo fiel a lo que aprendió en ella (Proverbios 22:6).', en: 'Far from home, Daniel stayed true to what he learned there (Proverbs 22:6).' },
    challenge: { es: 'Dile a tu mamá o a tu papá una cosa concreta que agradeces de ellos (Deuteronomio 6:6-7).', en: 'Tell your mom or dad one specific thing you are thankful for about them (Deuteronomy 6:6-7).' },
  },
  D5: {
    purpose: { es: 'Cuidar bien lo que Dios te confía: tiempo, dinero, talentos y tecnología.', en: 'Taking good care of what God entrusts to you: time, money, talents and technology.' },
    traits: { es: ['Administración', 'Creatividad', 'Iniciativa', 'Trabajo con propósito', 'Uso ético de la tecnología', 'Creación', 'Economía'], en: ['Stewardship', 'Creativity', 'Initiative', 'Purposeful work', 'Ethical use of technology', 'Creation', 'Economics'] },
    christ: { ref: 'Juan 17:4', es: 'Jesús dijo al Padre: «he acabado la obra que me diste que hiciese».', en: 'Jesus told the Father: “I have finished the work which thou gavest me to do.”' },
    daniel: { ref: 'Daniel 6:4', es: 'Daniel administraba tan bien que no le hallaron falta ni error alguno.', en: 'Daniel managed so well that no fault or error was found in him.' },
    challenge: { es: 'Apunta cuánto tiempo usaste hoy en pantallas y decide un cambio pequeño para mañana.', en: 'Write down how much screen time you used today and choose one small change for tomorrow.' },
  },
  D6: {
    purpose: { es: 'Ser luz en los siete ámbitos de la sociedad: familia, educación, economía, gobierno, medios, artes y ciencia.', en: 'Being light in the seven spheres of society: family, education, economy, government, media, arts, and science.' },
    traits: { es: ['Familia', 'Educación', 'Economía', 'Gobierno', 'Medios', 'Artes', 'Ciencia y tecnología'], en: ['Family', 'Education', 'Economy', 'Government', 'Media', 'Arts', 'Science & technology'] },
    christ: { ref: 'Mateo 5:14-16', es: 'Jesús dijo: «vosotros sois la luz del mundo»; una ciudad en lo alto no se puede esconder.', en: 'Jesus said: “Ye are the light of the world”; a city on a hill cannot be hid.' },
    daniel: { ref: 'Daniel 2:48', es: 'Daniel llegó a servir en el gobierno de Babilonia sin esconder su fe.', en: 'Daniel rose to serve in Babylon’s government without hiding his faith.' },
    challenge: { es: 'Escoge un ámbito (por ejemplo, artes) y piensa cómo podrías ser luz en él esta semana.', en: 'Choose one sphere (for example, arts) and think how you could be light in it this week.' },
  },
  D7: {
    purpose: { es: 'Vivir con una misión más grande que tú y dejar un legado que dure.', en: 'Living with a mission bigger than yourself and leaving a legacy that lasts.' },
    traits: { es: ['Visión global', 'Testimonio', 'Discipulado', 'Oración', 'Amor por las naciones', 'Sacrificio', 'Legado eterno'], en: ['Global vision', 'Testimony', 'Discipleship', 'Prayer', 'Love for the nations', 'Sacrifice', 'Eternal legacy'] },
    christ: { ref: 'Mateo 28:19-20', es: 'Jesús envió a sus discípulos a todas las naciones, con la promesa de estar con ellos.', en: 'Jesus sent His disciples to all nations, with the promise to be with them.' },
    daniel: { ref: 'Daniel 6:26-27', es: 'Por el testimonio de Daniel, un rey ordenó que todos temieran al Dios de Daniel.', en: 'Because of Daniel’s testimony, a king decreed that all fear the God of Daniel.' },
    challenge: { es: 'Ora hoy por un país o un pueblo que no conoces y averigua una cosa sobre él.', en: 'Pray today for a country or people you do not know and learn one thing about it.' },
  },
};

// ---------- práctica por dominio (aditivo) ----------
const PRACTICE_KEY = 'chanak_v5_practice';
export function readPractice() { return store.get(PRACTICE_KEY, {}); }
export function practiceCount(code) { const p = readPractice()[code]; return p ? Number(p.count) || 0 : 0; }
export function practicedToday(code) { const p = readPractice()[code]; return !!p && p.last === todayStr(); }
export function markPracticed(code) {
  const all = readPractice();
  const cur = all[code] || { count: 0, last: '' };
  if (cur.last === todayStr()) return false;
  all[code] = { count: (Number(cur.count) || 0) + 1, last: todayStr() };
  store.set(PRACTICE_KEY, all);
  return true;
}

export function radarValues() {
  // 10 % de base para que el polígono se vea; cada práctica suma 12 % hasta 100 %. Valores reales, no inventados.
  return DOMAINS_V5.map((d) => Math.min(100, 10 + practiceCount(d.code) * 12));
}

// ---------- Panel: Daniel + 7 dominios interactivos ----------
export function whyDanielHtml(en) {
  const w = WHY_DANIEL[en ? 'en' : 'es'];
  return `
    <div class="v5-card v5-why-daniel">
      <h2 style="font-size:21px;margin-bottom:8px;">🛡️ ${w.title}</h2>
      <p style="font-size:14px;line-height:1.55;">${w.body}</p>
      <p style="font-size:14px;line-height:1.55;margin-top:8px;"><strong>${en ? 'How we use it' : 'Cómo lo usamos'}:</strong> ${w.how}</p>
    </div>`;
}

export function domainsPanelHtml(STATE, en, activeCode) {
  const sel = DOMAINS_V5.find((d) => d.code === (STATE.dom || activeCode)) || DOMAINS_V5[0];
  const dd = DOMAIN_DETAIL[sel.code];
  const L = en ? 'en' : 'es';
  const done = practicedToday(sel.code);
  const cnt = practiceCount(sel.code);
  return `
    <div class="v5-card v5-domains">
      <h2 style="font-size:22px;margin-bottom:6px;">${en ? 'The 7 Domains: what they are for' : 'Los 7 Dominios: para qué sirven'}</h2>
      <p style="font-size:14px;line-height:1.5;color:var(--chanak-ink-muted);margin-bottom:14px;">${en
        ? 'All of Christian character is organized into 7 domains, each with 7 traits (49 weeks in the full cycle). Each week you work on one trait. You will meet it in Christ, then in Daniel, and then you practice it. Tap a domain to explore it.'
        : 'Todo el carácter cristiano está organizado en 7 dominios, cada uno con 7 rasgos (49 semanas en el ciclo completo). Cada semana trabajas un rasgo: lo conoces en Cristo, luego en Daniel, y después lo practicas. Toca un dominio para explorarlo.'}</p>
      <div class="v5-dom-chips">
        ${DOMAINS_V5.map((d) => `<button class="v5-dom-chip ${d.code === sel.code ? 'is-active' : ''}" style="--dc:${d.color}" data-act="dom" data-code="${d.code}"><span>${d.glyph}</span><strong>${d.code}</strong><small>${en ? d.en : d.es}</small>${practicedToday(d.code) ? '<em>✓</em>' : ''}</button>`).join('')}
      </div>
      <div class="v5-dom-detail" style="--dc:${sel.color}">
        <div class="v5-dom-head"><span class="v5-badge" style="background:${sel.color};color:#fff;">${sel.code} · ${sel.weeks}</span><h3>${sel.glyph} ${en ? sel.en : sel.es}</h3></div>
        <p class="v5-dom-purpose"><strong>${en ? 'What it is for' : 'Para qué sirve'}:</strong> ${dd.purpose[L]}</p>
        <div class="v5-dom-traits">${dd.traits[L].map((t, i) => `<span class="v5-trait"><b>${i + 1}</b> ${t}</span>`).join('')}</div>
        <div class="v5-grid-2" style="margin-top:12px;">
          <div class="v5-dom-box"><h4>✝️ ${en ? 'In Christ' : 'En Cristo'} · ${dd.christ.ref}</h4><p>${dd.christ[L]}</p></div>
          <div class="v5-dom-box"><h4>🛡️ ${en ? 'In Daniel' : 'En Daniel'} · ${dd.daniel.ref}</h4><p>${dd.daniel[L]}</p></div>
        </div>
        <div class="v5-dom-challenge"><strong>🎯 ${en ? 'Put it into practice' : 'Ponlo en práctica'}:</strong> ${dd.challenge[L]}</div>
        <div class="v5-dom-actions">
          <button class="v5-btn ${done ? 'v5-btn-outline' : 'v5-btn-gold'}" data-act="practice" data-code="${sel.code}" ${done ? 'disabled' : ''}>${done ? (en ? '✓ Practiced today' : '✓ Practicado hoy') : (en ? '✔ I practiced this today' : '✔ Lo practiqué hoy')}</button>
          <button class="v5-btn v5-btn-teal" data-act="speak-dom" data-code="${sel.code}">🔊 ${en ? 'Hear Daniel' : 'Escuchar a Daniel'}</button>
          <span class="v5-dom-count">${en ? 'Days practiced on this device' : 'Días practicados en este dispositivo'}: <strong>${cnt}</strong></span>
        </div>
      </div>
    </div>`;
}

export function domainSpeech(code, en) {
  const dd = DOMAIN_DETAIL[code]; const L = en ? 'en' : 'es';
  const d = DOMAINS_V5.find((x) => x.code === code);
  return `${en ? d.en : d.es}. ${dd.purpose[L]} ${en ? 'In Christ' : 'En Cristo'}: ${dd.christ[L]} ${en ? 'In Daniel' : 'En Daniel'}: ${dd.daniel[L]} ${dd.challenge[L]}`;
}

// ---------- Devocional interactivo ----------
const OPEN_KEY = 'chanak_v5_open';
const REFLECT_KEY = 'chanak_v5_reflect';
export const OPEN_STEPS = [
  { id: 'worship', icon: '🎵', es: 'Alabanza (opcional)', en: 'Worship song (optional)' },
  { id: 'flag', icon: '🏳️', es: 'Compromiso con la Bandera Cristiana', en: 'Pledge to the Christian Flag' },
  { id: 'bible', icon: '📖', es: 'Compromiso con la Biblia', en: 'Pledge to the Bible' },
  { id: 'trait', icon: '🧭', es: 'Rasgo y pasaje de la semana', en: 'Trait and passage of the week' },
  { id: 'devo', icon: '🌅', es: 'Devocional del día', en: 'Devotional of the day' },
  { id: 'close', icon: '🙏', es: 'Oración de cierre', en: 'Closing prayer' },
];
export const dayKey = (week, day) => `${week}_${day}`;
export function readOpen(week, day) {
  const all = store.get(OPEN_KEY, {});
  const v = all[dayKey(week, day)];
  return Array.isArray(v) && v.length === OPEN_STEPS.length ? v.map(Boolean) : OPEN_STEPS.map(() => false);
}
export function toggleOpen(week, day, idx) {
  const all = store.get(OPEN_KEY, {});
  const v = readOpen(week, day); v[idx] = !v[idx];
  all[dayKey(week, day)] = v; store.set(OPEN_KEY, all);
}
export function readReflection(week, day) { return (store.get(REFLECT_KEY, {}))[dayKey(week, day)] || ''; }
export function saveReflection(week, day, text) {
  const all = store.get(REFLECT_KEY, {}); all[dayKey(week, day)] = text; store.set(REFLECT_KEY, all);
}
const dayDone = (week, day) => readOpen(week, day).filter(Boolean).length >= 5; // 5 de 6 (la alabanza es opcional)

export function devotionalHtml(ctx) {
  const { STATE, en, week, loc, domain, dailyItem, PLEDGES, dayLabels } = ctx;
  const steps = readOpen(week, STATE.day);
  const n = steps.filter(Boolean).length;
  const pct = Math.round((n / OPEN_STEPS.length) * 100);
  const daysDone = dayLabels.filter(([k]) => dayDone(week, k)).length;
  const body = {
    worship: `<p>${en ? 'Sing or listen to a worship song with your family or class. It is optional, but it prepares the heart.' : 'Canta o escucha una alabanza con tu familia o tu clase. Es opcional, pero prepara el corazón.'}</p>`,
    flag: `<p class="v5-quote">“${en ? PLEDGES.flag.en : PLEDGES.flag.es}”</p><button class="v5-btn v5-btn-teal" data-act="speak" data-t="flag">🔊 ${en ? 'Hear it' : 'Escucharlo'}</button>`,
    bible: `<p class="v5-quote">“${en ? PLEDGES.bible.en : PLEDGES.bible.es}”</p><button class="v5-btn v5-btn-teal" data-act="speak" data-t="bible">🔊 ${en ? 'Hear it' : 'Escucharlo'}</button>`,
    trait: `<p><strong>${loc.trait}</strong> · ${domain.code} ${en ? domain.en : domain.es}</p><p>${loc.definition || ''}</p><p class="v5-passage">📖 ${loc.passage || ''}</p>`,
    devo: `<h4 style="font-size:18px;margin:2px 0 6px;">${esc(dailyItem.title)}</h4><p>${esc(dailyItem.text)}</p>
      <div class="v5-practice-box">🎯 <strong>${en ? 'Practice today' : 'Practica hoy'}:</strong> ${esc(dailyItem.practice)}</div>
      <label class="v5-reflect-l">${en ? 'My reflection (saved on this device)' : 'Mi reflexión (se guarda en este dispositivo)'}
        <textarea class="v5-reflect" data-act="reflect" rows="3" placeholder="${en ? 'What did you learn? How will you live it today?' : '¿Qué aprendiste? ¿Cómo lo vivirás hoy?'}">${esc(readReflection(week, STATE.day))}</textarea></label>
      <button class="v5-btn v5-btn-teal" data-act="speak" data-t="daily">🔊 ${en ? 'Listen' : 'Escuchar'}</button>`,
    close: `<p>${en ? 'Close in prayer: thank God for one thing, ask Him for help with today’s practice, and pray for one person by name.' : 'Cierra en oración: da gracias a Dios por una cosa, pídele ayuda para la práctica de hoy y ora por una persona por su nombre.'}</p>`,
  };
  return `
    <div class="v5-card v5-open-head">
      <div class="v5-open-top">
        <div><span class="v5-badge">${domain.code} · ${loc.trait} · ${loc.passage}</span>
        <h2 style="font-size:22px;margin:6px 0 2px;">${en ? 'Opening Exercises' : 'Apertura diaria'}</h2>
        <p style="font-size:13px;color:var(--chanak-ink-muted);">${en ? 'Do the steps in order. Check each one when you finish.' : 'Haz los pasos en orden. Marca cada uno cuando lo termines.'}</p></div>
        <button class="v5-btn v5-btn-outline" id="v5-dl-pledges">⬇️ ${en ? 'Download Pledges' : 'Descargar Pledges'}</button>
      </div>
      <div class="v5-days">
        ${dayLabels.map(([k, lbl]) => `<button class="v5-day ${STATE.day === k ? 'is-active' : ''} ${dayDone(week, k) ? 'is-done' : ''}" data-day="${k}">${dayDone(week, k) ? '✓ ' : ''}${lbl}</button>`).join('')}
        <span class="v5-days-count">${en ? 'Days completed this week' : 'Días completos esta semana'}: <strong>${daysDone}/5</strong></span>
      </div>
      <div class="v5-progress" aria-label="${pct}%"><div style="width:${pct}%"></div></div>
      <p style="font-size:12.5px;color:var(--chanak-ink-muted);margin-top:6px;">${n}/${OPEN_STEPS.length} ${en ? 'steps' : 'pasos'}${n >= 5 ? ' · 🎉 ' + (en ? 'Great job! Your mentor records your participation.' : '¡Muy bien! Tu mentor registra tu participación.') : ''}</p>
    </div>
    ${OPEN_STEPS.map((s, i) => `
      <div class="v5-card v5-step ${steps[i] ? 'is-done' : ''}">
        <button class="v5-step-check" data-act="step" data-i="${i}" aria-pressed="${steps[i]}" aria-label="${en ? s.en : s.es}">${steps[i] ? '✓' : i + 1}</button>
        <div class="v5-step-body"><h3>${s.icon} ${en ? s.en : s.es}</h3>${body[s.id]}</div>
      </div>`).join('')}`;
}

// ---------- Herramientas nativas ----------
const TRACKER_KEY = 'chanak_tracker_days';
const HABIT_KEY = 'chanak_habit_name';
const COAT = [
  { k: 'fe', key: 'chanak_coat_fe', icon: '✝️', es: 'Mi fe', en: 'My faith', hes: '¿En qué crees y en quién confías?', hen: 'What do you believe and whom do you trust?' },
  { k: 'raices', key: 'chanak_coat_raices', icon: '🌳', es: 'Mis raíces', en: 'My roots', hes: '¿De qué familia y tradición vienes?', hen: 'What family and tradition do you come from?' },
  { k: 'talentos', key: 'chanak_coat_talentos', icon: '⚡', es: 'Mis talentos', en: 'My talents', hes: '¿Qué haces bien y disfrutas?', hen: 'What are you good at and enjoy?' },
  { k: 'sueno', key: 'chanak_coat_sueno', icon: '🚀', es: 'Mi sueño', en: 'My dream', hes: '¿A quién quieres servir cuando seas grande?', hen: 'Whom do you want to serve when you grow up?' },
];
export function readTrackerDays() {
  const r = store.get(TRACKER_KEY, []);
  const a = Array.isArray(r) ? r.map(Boolean) : [];
  while (a.length < 21) a.push(false);
  return a.slice(0, 21);
}
export function toggleTrackerDay(i) { const a = readTrackerDays(); a[i] = !a[i]; store.set(TRACKER_KEY, a); }
export function saveHabitName(v) { store.setRaw(HABIT_KEY, v); }
export function saveCoat(k, v) { const c = COAT.find((x) => x.k === k); if (c) store.setRaw(c.key, v); }
export function readCoat() { const o = {}; COAT.forEach((c) => { o[c.k] = store.getRaw(c.key, ''); }); return o; }

function streakOf(days) {
  let best = 0; let cur = 0;
  days.forEach((d) => { cur = d ? cur + 1 : 0; best = Math.max(best, cur); });
  return best;
}

export function coatSvg(coat, en) {
  const q = (txt, x, y, color) => {
    const t = String(txt || '').trim().slice(0, 34) || '—';
    const words = t.split(/\s+/); const lines = []; let line = '';
    words.forEach((w) => { if ((line + ' ' + w).trim().length > 14) { lines.push(line.trim()); line = w; } else { line = (line + ' ' + w).trim(); } });
    if (line) lines.push(line);
    return lines.slice(0, 3).map((l, i) => `<text x="${x}" y="${y + i * 15}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">${esc(l)}</text>`).join('');
  };
  return `<svg viewBox="0 0 240 280" class="v5-coat-svg" role="img" aria-label="${en ? 'Coat of arms' : 'Escudo de armas'}">
    <path d="M20 20 H220 V140 C220 205 170 245 120 265 C70 245 20 205 20 140 Z" fill="#FFF9ED" stroke="#1F3A5F" stroke-width="5"/>
    <path d="M120 20 V265 M20 120 H220" stroke="#1F3A5F" stroke-width="3" opacity=".55"/>
    <rect x="22" y="22" width="96" height="96" fill="rgba(14,165,233,.16)"/><rect x="122" y="22" width="96" height="96" fill="rgba(245,158,11,.18)"/>
    <path d="M22 122 H118 V150 C118 190 80 225 70 232 C45 215 22 180 22 140 Z" fill="rgba(16,185,129,.18)"/><path d="M122 122 H218 V140 C218 180 195 215 170 232 C160 225 122 190 122 150 Z" fill="rgba(236,72,153,.16)"/>
    <text x="70" y="44" text-anchor="middle" font-size="18">✝️</text>${q(coat.fe, 70, 66, '#0C4A6E')}
    <text x="170" y="44" text-anchor="middle" font-size="18">🌳</text>${q(coat.raices, 170, 66, '#92400E')}
    <text x="70" y="146" text-anchor="middle" font-size="18">⚡</text>${q(coat.talentos, 70, 168, '#065F46')}
    <text x="170" y="146" text-anchor="middle" font-size="18">🚀</text>${q(coat.sueno, 170, 168, '#9D174D')}
  </svg>`;
}

export function toolsHtml(en, testFrameSrc) {
  const days = readTrackerDays();
  const done = days.filter(Boolean).length;
  const pct = Math.round((done / 21) * 100);
  const habit = store.getRaw(HABIT_KEY, '');
  const coat = readCoat();
  const streak = streakOf(days);
  const riasec = store.get('chanak_riasec_result', null);
  return `
    <div class="v5-card">
      <h2 style="font-size:22px;margin-bottom:4px;">${en ? 'Your 3 tools' : 'Tus 3 herramientas'}</h2>
      <p style="font-size:14px;color:var(--chanak-ink-muted);line-height:1.5;">${en
        ? 'A habit to build, an identity to name and a calling to discover. What you write is saved on this device and your mentor can review it.'
        : 'Un hábito que construir, una identidad que nombrar y un llamado que descubrir. Lo que escribes se guarda en este dispositivo y tu mentor puede revisarlo.'}</p>
    </div>

    <div class="v5-card v5-tool">
      <div class="v5-tool-head"><span class="v5-badge">${en ? 'Habit' : 'Hábito'}</span><span class="v5-tool-stat">${done}/21 · 🔥 ${en ? 'best streak' : 'mejor racha'} ${streak}</span></div>
      <h3>⏱️ ${en ? '21-Day Habit Tracker' : 'Tracker de hábito de 21 días'}</h3>
      <p class="v5-tool-help">${en ? 'Pick one small character habit (for example: read the Bible 10 minutes). Check each day you do it. It takes about 21 days to become routine.' : 'Elige un hábito pequeño de carácter (por ejemplo: leer la Biblia 10 minutos). Marca cada día que lo cumplas. Se necesitan unos 21 días para que sea rutina.'}</p>
      <label class="v5-reflect-l">${en ? 'My habit' : 'Mi hábito'}<input class="v5-input" data-act="habit" value="${esc(habit)}" placeholder="${en ? 'e.g. Daily Bible reading 10 min' : 'ej. Lectura bíblica diaria 10 min'}"></label>
      <div class="v5-habit-grid">${days.map((d, i) => `<button class="v5-habit-day ${d ? 'is-on' : ''}" data-act="day" data-i="${i}" aria-pressed="${d}">${d ? '✓' : i + 1}</button>`).join('')}</div>
      <div class="v5-progress"><div style="width:${pct}%"></div></div>
      <p style="font-size:12.5px;color:var(--chanak-ink-muted);margin-top:6px;">${pct}% ${done >= 21 ? '🏆 ' + (en ? 'Habit built! Tell your mentor.' : '¡Hábito logrado! Cuéntaselo a tu mentor.') : ''}</p>
    </div>

    <div class="v5-card v5-tool">
      <div class="v5-tool-head"><span class="v5-badge">${en ? 'Identity' : 'Identidad'}</span><span class="v5-tool-stat">${en ? 'Foundation Q1 deliverable' : 'Entregable Foundation T1'}</span></div>
      <h3>🛡️ ${en ? 'My Coat of Arms' : 'Mi Escudo de Armas'}</h3>
      <p class="v5-tool-help">${en ? 'Four short answers draw your shield. It names who you are, like Daniel who knew whose he was.' : 'Cuatro respuestas cortas dibujan tu escudo. Nombra quién eres, como Daniel, que sabía a quién pertenecía.'}</p>
      <div class="v5-coat-wrap">
        <div class="v5-coat-fields">${COAT.map((c) => `<label class="v5-reflect-l">${c.icon} ${en ? c.en : c.es} <small>${en ? c.hen : c.hes}</small><input class="v5-input" maxlength="60" data-act="coat" data-k="${c.k}" value="${esc(coat[c.k])}"></label>`).join('')}</div>
        <div class="v5-coat-prev" id="v5-coat-prev">${coatSvg(coat, en)}</div>
      </div>
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;"><button class="v5-btn v5-btn-outline" data-act="coat-dl">⬇️ ${en ? 'Download my shield' : 'Descargar mi escudo'}</button></div>
    </div>

    <div class="v5-card v5-tool">
      <div class="v5-tool-head"><span class="v5-badge">${en ? 'Calling' : 'Llamado'}</span><span class="v5-tool-stat">${riasec ? (en ? 'Result saved' : 'Resultado guardado') : (en ? 'Not taken yet' : 'Aún sin hacer')}</span></div>
      <h3>🧭 ${en ? 'Vocational & Gifts Test' : 'Test vocacional y de dones'}</h3>
      <p class="v5-tool-help">${en ? 'Discover your inclinations and how you could serve in church and community.' : 'Descubre tus inclinaciones y cómo podrías servir en la iglesia y la comunidad.'}</p>
      ${riasec ? `<div class="v5-riasec-res"><strong>${esc(riasec.profileData?.title || '')}</strong> · ${esc(riasec.primaryCode || '')}${esc(riasec.secondaryCode || '')}<p style="font-size:13px;margin-top:4px;">${esc(riasec.profileData?.service || '')}</p></div>` : ''}
      <button class="v5-btn v5-btn-gold" data-act="test-open">${riasec ? (en ? 'Open the test again' : 'Abrir el test otra vez') : (en ? 'Start the test' : 'Empezar el test')}</button>
      <div id="v5-test-wrap" hidden><iframe id="v5-tools-frame" class="v5-tools-frame" title="${en ? 'Vocational test' : 'Test vocacional'}" data-src="${testFrameSrc}"></iframe></div>
    </div>`;
}

export function downloadCoat(coat, en) {
  const svg = coatSvg(coat, en).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" ');
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = en ? 'my-coat-of-arms.svg' : 'mi-escudo-de-armas.svg';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
