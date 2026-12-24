// Chanak Life Skills, Character & Leadership — Plan v5.0 UI Shell
// Strictly additive: reuses real agenda.js, daily.js, projects.js, junior_capsules_grade.js, progress_backup.js.
// NEVER renames or deletes any localStorage key. ZERO PII (only student IDs).

import { getCurrentAgendaWeek, localizeWeek, AGENDA_2026_2027 } from './agenda.js';
import { DAILY_DEVOTIONALS } from './daily.js';
import { JUNIOR_TRACKS, JUNIOR_PROJECTS } from './projects.js';
import { JUNIOR_CAPSULES_G } from './junior_capsules_grade.js';
import { downloadProgress, restoreFromFile } from './progress_backup.js';
import { readExistingProgress } from './v5_progress_reader.js';
import {
  whyDanielHtml, domainsPanelHtml, domainSpeech, devotionalHtml, toolsHtml, downloadCoat, coatSvg,
  markPracticed, radarValues, toggleOpen, saveReflection, toggleTrackerDay, saveHabitName, saveCoat, readCoat,
} from './v5_interactive.js';
import { GUIDE_V5, GUIDE_ORDER_SPROUTS, GUIDE_ORDER_SEEDS } from './guide_v5.js';
import {
  DOMAINS_V5,
  STAGE_LABELS_V5,
  PLEDGES_V5,
  TREASURE_MAP_STOPS,
  domainForCluster,
  dualDiplomaUrl,
} from './domains_v5.js';

const params = new URLSearchParams(window.location.search);
const hasSisSession = Boolean(params.get('token') && params.get('student_id'));
const studentIdLabel = params.get('student_id') ? String(params.get('student_id')).slice(0, 18) : null;

function inferInitialStage() {
  // Routing rule from direction: PROGRAM takes precedence over grade.
  // Dual Diploma (including 8th grade) always shows the LMS handoff card;
  // Off-Campus 8th without Dual stays in Pathfinders (app).
  const mode = String(params.get('mode') || '').toLowerCase();
  const program = String(params.get('program') || '').toLowerCase();
  if (mode === 'dual' || program === 'dual_diploma') return 'dual_diploma';

  const gRaw = String(params.get('grade') || '');
  const gNum = parseInt(gRaw.replace(/\D/g, ''), 10);
  if (/kinder|\bk\b/i.test(gRaw) || gNum === 1 || gNum === 2) return 'seeds';
  if (gNum >= 3 && gNum <= 5) return 'sprouts';
  if (gNum >= 6 && gNum <= 8) return 'pathfinders';
  if (gNum >= 9 && gNum <= 12) return 'dual_diploma';
  return 'pathfinders';
}

const STATE = {
  lang: params.get('lang') === 'en' ? 'en' : (localStorage.getItem('chanak_lang') === 'en' ? 'en' : 'es'),
  stage: inferInitialStage(),
  tab: 'home',
  day: 'mon',
  jrTrack: JUNIOR_TRACKS[0].id,
  selectedStop: 0,
  dom: null,
  reminders: 0,
  faded: 0,
  k2Board: [
    { es: '🌅 Apertura y Pledges', en: '🌅 Opening & Pledges', d: [1, 1, 1, 0, 0] },
    { es: '📖 Chanak Flex Bible K–2', en: '📖 Chanak Flex Bible K–2', d: [1, 1, 0, 0, 0] },
    { es: '🔷 7 Figuras al cierre', en: '🔷 Kept 7 Shapes Today', d: [1, 1, 1, 0, 0] },
    { es: '🖍️ Lámina / Acción amable', en: '🖍️ Coloring / Kind Act', d: [1, 0, 0, 0, 0] },
  ],
};

function mascotFor(stage) {
  if (stage === 'seeds') return 'assets/daniel-kids.jpg';
  if (stage === 'sprouts' || stage === 'pathfinders') return 'assets/daniel-mid.jpg';
  return 'assets/daniel-mascot.jpg';
}

function mascotImgHtml(stage) {
  return `<img src="${mascotFor(stage)}" onerror="this.onerror=null;this.src='assets/daniel-mascot.jpg';" alt="Daniel Chanak Mascot" />`;
}

function currentWeek() {
  const raw = getCurrentAgendaWeek(new Date()) || AGENDA_2026_2027[0];
  return { raw, loc: localizeWeek(raw, STATE.lang), domain: domainForCluster(raw.cluster) };
}

function readOnlyCoinsLabel() {
  if (!hasSisSession) {
    return STATE.lang === 'en' ? 'Offline' : 'Sin conexión';
  }
  const saved = localStorage.getItem('chanak_coins');
  return saved !== null && !Number.isNaN(Number(saved)) ? `${parseInt(saved, 10)}` : (STATE.lang === 'en' ? 'Synced' : 'SIS');
}

function frameSrc(view, force = false) {
  const q = new URLSearchParams(window.location.search);
  // El SIS puede indicar la vista (p. ej. view=ruta para Bachillerato/Dual): se respeta salvo que se fuerce otra herramienta.
  if (force || !q.get('view')) q.set('view', view);
  q.set('embed', '1');
  q.set('lang', STATE.lang);
  if (!q.get('audience') && !q.get('mode')) q.set('audience', 'junior');
  return `/classic.html?${q.toString()}`;
}

function liveClassHtml(en) {
  const g = parseInt((String(params.get('grade') || '').match(/\d+/) || [])[0], 10);
  const c = String(params.get('country') || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const spain = !c || c === 'es' || c === 'espana' || c === 'spain';
  const primaryEs = Number.isFinite(g) && g >= 4 && g <= 6 && spain;
  const chips = primaryEs
    ? `<span class="v5-chip">${en ? 'Wednesday' : 'Miércoles'} 12:00–13:00 · 🇬🇧 English · ${en ? 'Spain time' : 'hora de España'}</span>`
    : `<span class="v5-chip">${en ? 'Tuesday' : 'Martes'} 16:00–17:00 · 🇬🇧 English Academic &amp; Oral Defense</span><span class="v5-chip">${en ? 'Thursday' : 'Jueves'} 18:00–19:00 · ★ Life Skills &amp; Leadership Studio</span>`;
  const note = primaryEs ? (en ? 'Life Skills is done in this app at your own pace.' : 'Life Skills se trabaja en esta app, a tu ritmo, sin clase virtual.') : (en ? 'Join your weekly sessions with your mentor.' : 'Conéctate a tus sesiones semanales con tu mentora.');
  return `
      <div class="v5-card v5-live">
        <div>
          <span class="v5-badge" style="background:#FEE2E2;color:#B91C1C;">🔴 ${en ? 'LIVE VIRTUAL CLASSROOM' : 'AULA VIRTUAL EN VIVO'}</span>
          <h3 style="margin:8px 0 4px;">${primaryEs ? (en ? 'Live English class · Google Meet' : 'Clase de inglés en vivo · Google Meet') : (en ? 'Official virtual classes · Google Meet' : 'Clases virtuales oficiales · Google Meet')}</h3>
          <p style="font-size:13px;color:var(--chanak-ink-muted);margin:0 0 8px;">${note}</p>
          <div class="v5-chips">${chips}</div>
        </div>
        <a class="v5-btn v5-btn-teal" href="https://meet.google.com/gye-nzqs-gdd" target="_blank" rel="noopener noreferrer">📹 ${en ? 'Join the Virtual Class (Meet) ↗' : 'Unirme a Clase Virtual (Meet) ↗'}</a>
      </div>`;
}

function refChips(text) {
  return String(text || '').split(/;\s*/).map((t) => t.trim()).filter(Boolean)
    .map((t) => `<span class="v5-ref">${t}</span>`).join('');
}

function weekCardHtml(raw, loc, domain, en) {
  const monthly = [loc.month, loc.monthlyTheme].filter(Boolean).join(' · ');
  return `
      <div class="v5-card v5-week">
        <span class="v5-badge">${en ? 'Trait of the week' : 'Rasgo de la semana'} · ${en ? 'Week' : 'Semana'} ${raw.week}</span>
        <h2 class="v5-week__trait">${loc.trait || ''}</h2>
        ${loc.definition ? `<p class="v5-week__def">${loc.definition}</p>` : ''}
        <div class="v5-week__cols">
          ${loc.verses ? `<div><span class="v5-week__label">📖 ${en ? 'Verses for this trait' : 'Versículos de este rasgo'}</span><div class="v5-refs">${refChips(loc.verses)}</div></div>` : ''}
          ${loc.passage ? `<div><span class="v5-week__label">🗓️ ${en ? 'Passage of the month' : 'Pasaje del mes'}${monthly ? ` · ${monthly}` : ''}</span><div class="v5-refs">${refChips(loc.passage)}</div></div>` : ''}
        </div>
      </div>`;
}

function coinsStripHtml(en) {
  const t = GUIDE_V5.coins[en ? 'en' : 'es'];
  const tiles = [
    ['50', en ? 'Grade ≥ 80%' : 'Nota ≥ 80%'],
    ['100', en ? 'Grade ≥ 98%' : 'Nota ≥ 98%'],
    ['Flex', en ? 'Automatic on an approved CLUE' : 'Automático al aprobar una CLUE'],
    ['Junior', en ? 'Mentor assigns · family approves' : 'Lo asigna el mentor · la familia aprueba'],
  ];
  return `
      <div class="v5-card v5-coins-strip">
        <span class="v5-week__label">🪙 ChanakCoins · ${en ? 'how they are earned' : 'cómo se ganan'}</span>
        <div class="v5-coins-tiles">${tiles.map(([n, x]) => `<div class="v5-coin-tile"><strong>${n}</strong><span>${x}</span></div>`).join('')}</div>
        <p class="v5-note">${t.why} ${en ? 'Cap: 100 per record and 500 per day. The official balance is kept by the SIS.' : 'Tope: 100 por registro y 500 por día. El saldo oficial lo lleva el SIS.'}</p>
      </div>`;
}

function pickMaleVoice(langCode) {
  const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  const prefix = langCode.startsWith('en') ? 'en' : 'es';
  const preferred = prefix === 'en'
    ? ['daniel', 'alex', 'fred', 'aaron', 'david', 'mark', 'matthew', 'george', 'oliver', 'ryan', 'male']
    : ['jorge', 'diego', 'juan', 'carlos', 'pablo', 'alvaro', 'álvaro', 'enrique', 'raul', 'raúl', 'eddy', 'reed', 'rocko', 'male'];
  const matching = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(prefix));
  for (const name of preferred) {
    const found = matching.find((v) => v.name.toLowerCase().includes(name));
    if (found) return found;
  }
  return null; // sin voz masculina disponible: no usar una voz femenina por defecto
}

function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const lc = STATE.lang === 'en' ? 'en-US' : 'es-ES';
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lc;
    const voice = pickMaleVoice(lc);
    if (voice) u.voice = voice;
    u.pitch = voice ? 0.92 : 0.7; // sin voz masculina: tono grave como mejor aproximación
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  } catch { /* graceful fallback */ }
}

function downloadColoringSheet() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" style="background:#fff">
    <rect x="24" y="24" width="752" height="952" rx="30" fill="none" stroke="#000" stroke-width="6"/>
    <text x="400" y="95" text-anchor="middle" font-family="Georgia,serif" font-size="36" font-weight="bold">CHANAK SEEDS · COLORING PAGE</text>
    <text x="400" y="145" text-anchor="middle" font-family="sans-serif" font-size="21">Daniel 1:8 — “Daniel purposed in his heart...”</text>
    <circle cx="170" cy="300" r="55" fill="none" stroke="#000" stroke-width="5"/><text x="170" y="385" text-anchor="middle" font-family="sans-serif" font-size="16">D1 Faith</text>
    <polygon points="340,245 358,288 405,292 369,322 380,368 340,344 300,368 311,322 275,292 322,288" fill="none" stroke="#000" stroke-width="5"/><text x="340" y="395" text-anchor="middle" font-family="sans-serif" font-size="16">D2 Excellence</text>
    <polygon points="500,250 555,345 445,345" fill="none" stroke="#000" stroke-width="5"/><text x="500" y="385" text-anchor="middle" font-family="sans-serif" font-size="16">D4 Family</text>
    <rect x="610" y="250" width="95" height="95" rx="18" fill="none" stroke="#000" stroke-width="5"/><text x="657" y="385" text-anchor="middle" font-family="sans-serif" font-size="16">D5 Steward</text>
    <rect x="90" y="455" width="620" height="350" rx="22" fill="none" stroke="#000" stroke-width="4" stroke-dasharray="12 10"/>
    <text x="400" y="630" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#555">Draw how you obeyed God with a brave heart today!</text>
    <text x="400" y="905" text-anchor="middle" font-family="Georgia,serif" font-size="19">“They are new every morning: great is thy faithfulness.” — Lamentations 3:23 (KJV)</text>
  </svg>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  a.download = 'chanak-seeds-k2-coloring-page.svg';
  a.click();
}

function downloadPromisesCard() {
  const en = STATE.lang === 'en';
  const html = `<!DOCTYPE html><html><body style="font-family:Georgia,serif;padding:36px;max-width:740px;margin:auto;border:6px solid #B45309;border-radius:18px;background:#FAF7F2;">
    <h1 style="color:#1E3A5F;">Chanak International Academy — ${en ? 'Opening Exercises & Pledges' : 'Ejercicios de Apertura y Pledges'}</h1>
    <p><strong>${en ? PLEDGES_V5.flag.enTitle : PLEDGES_V5.flag.esTitle}:</strong> ${en ? PLEDGES_V5.flag.en : PLEDGES_V5.flag.es}</p>
    <p><strong>${en ? PLEDGES_V5.bible.enTitle : PLEDGES_V5.bible.esTitle}:</strong> ${en ? PLEDGES_V5.bible.en : PLEDGES_V5.bible.es}</p>
    <p><strong>Daniel 1:8 · Lamentations 3:22–23 · Philippians 4:1–13 (KJV)</strong></p>
  </body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `chanak-opening-pledges-${STATE.lang}.html`;
  a.click();
}

function renderRadarSvg() {
  const en = STATE.lang === 'en';
  const cx = 240, cy = 200, maxR = 112, n = 7;
  const ang = (i) => (-Math.PI / 2) + (i * 2 * Math.PI / n);
  const pt = (r, i) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const { domain: activeDom } = currentWeek();
  let svg = '';
  [0.25, 0.5, 0.75, 1].forEach((lvl) => {
    const pts = Array.from({ length: n }, (_, i) => pt(maxR * lvl, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    svg += `<polygon points="${pts}" fill="none" stroke="#E6DFD2" stroke-width="${lvl === 1 ? 1.5 : 1}" />`;
  });
  DOMAINS_V5.forEach((d, i) => {
    const [x, y] = pt(maxR, i);
    const [lx, ly] = pt(maxR + 28, i);
    const cos = Math.cos(ang(i));
    const anchor = Math.abs(cos) < 0.2 ? 'middle' : (cos > 0 ? 'start' : 'end');
    svg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E6DFD2" />`;
    svg += `<text x="${lx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="800" fill="${d.code === activeDom.code ? '#B45309' : '#6D28D9'}">${d.code}</text>`;
    svg += `<text x="${lx.toFixed(1)}" y="${(ly + 10).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-weight="600" fill="#16212E">${en ? d.en : d.es}</text>`;
  });
  const vals = radarValues();
  const dataPts = vals.map((v, i) => pt(maxR * (v / 100), i).map((c) => c.toFixed(1)).join(',')).join(' ');
  svg += `<polygon points="${dataPts}" fill="rgba(109,40,217,0.16)" stroke="#6D28D9" stroke-width="2.5" />`;
  return svg;
}

function visibleTabs() {
  const en = STATE.lang === 'en';
  if (STATE.stage === 'dual_diploma') {
    return [
      { id: 'home', label: en ? '🎓 Dual Diploma LMS' : '🎓 LMS Dual Diploma' },
    ];
  }
  if (STATE.stage === 'seeds') {
    return [
      { id: 'home', label: en ? '⭐ Today' : '⭐ Hoy' },
      { id: 'devotional', label: en ? '🌅 Opening & Devotional' : '🌅 Apertura y Devocional' },
      { id: 'k2', label: en ? '🔷 K–2 Progress Card' : '🔷 Tarjeta K–2' },
    ];
  }
  return [
    { id: 'home', label: en ? '⭐ Today' : '⭐ Hoy' },
    { id: 'path', label: en ? '🧭 Learning Path' : '🧭 Ruta de aprendizaje' },
    { id: 'devotional', label: en ? '🌅 Opening & Devotional' : '🌅 Apertura y Devocional' },
    { id: 'map', label: en ? '🗺️ My Map' : '🗺️ Mi Mapa' },
    { id: 'book', label: en ? '📘 Domain Book' : '📘 Libro de Dominio' },
    { id: 'tools', label: en ? '🛠️ Tools' : '🛠️ Herramientas' },
  ];
}

function guideItemHtml(key, en) {
  const g = GUIDE_V5[key]; const t = g[en ? 'en' : 'es'];
  return `<div class="v5-guide-item"><div class="v5-guide-item__h">${g.icon} <strong>${t.t}</strong></div>
    <p><b>${en ? 'What it is' : 'Qué es'}:</b> ${t.what}</p>
    <p><b>${en ? 'Why' : 'Por qué'}:</b> ${t.why}</p>
    <p><b>${en ? 'How it connects' : 'Cómo se conecta'}:</b> ${t.how}</p></div>`;
}

function guideHomeHtml(en) {
  const order = STATE.stage === 'seeds' ? GUIDE_ORDER_SEEDS : GUIDE_ORDER_SPROUTS;
  return `
      <div class="v5-card v5-guide">
        <h2 style="font-size:21px;margin-bottom:4px;">${en ? 'How your space works' : 'Cómo funciona tu espacio'}</h2>
        <p style="font-size:13.5px;color:var(--chanak-ink-muted);margin:0 0 12px;">${en ? 'Everything starts from the trait of the week (Curriculum Plan, Block C: Life Skills, Character & Leadership). Each button below does one thing:' : 'Todo parte del rasgo de la semana (Plan de Estudios, Bloque C: Life Skills, Carácter y Liderazgo). Cada botón hace una sola cosa:'}</p>
        <div class="v5-guide-grid">${order.map((k) => guideItemHtml(k, en)).join('')}</div>
      </div>`;
}

function tabIntroHtml(tab, en) {
  const g = GUIDE_V5[tab];
  if (!g || STATE.tab === 'home') return '';
  const t = g[en ? 'en' : 'es'];
  return `
      <details class="v5-intro" open>
        <summary>ℹ️ ${en ? 'What is this?' : '¿Qué es esto?'} <span>${t.t}</span></summary>
        <p><b>${en ? 'What it is' : 'Qué es'}:</b> ${t.what}</p>
        <p><b>${en ? 'Why' : 'Por qué'}:</b> ${t.why}</p>
        <p><b>${en ? 'How it connects' : 'Cómo se conecta'}:</b> ${t.how}</p>
      </details>`;
}

function renderPanel() {
  const en = STATE.lang === 'en';
  const body = renderPanelBody();
  if (STATE.tab === 'home') return body + whyDanielHtml(en) + guideHomeHtml(en);
  return tabIntroHtml(STATE.tab, en) + body;
}

function renderPanelBody() {
  const en = STATE.lang === 'en';
  const { raw, loc, domain } = currentWeek();
  const dailyWeek = DAILY_DEVOTIONALS[String(raw.week)] || DAILY_DEVOTIONALS['1'];
  const dailyItem = dailyWeek[STATE.day][STATE.lang];

  if (STATE.stage === 'dual_diploma' && STATE.tab === 'home') {
    return `
      <div class="v5-hero">
        <div>
          <span class="v5-badge" style="background:rgba(255,255,255,0.2);color:#fff;margin-bottom:8px;">Dual Diploma · Grades 8–12 (Foundation–Launch)</span>
          <h1 style="font-size:clamp(24px,4vw,34px);margin-bottom:8px;">${en ? 'Continue in Dual Diploma Life Skills' : 'Continuar en Life Skills de Dual Diploma'}</h1>
          <p style="font-size:14px;opacity:0.92;margin-bottom:14px;">${en ? 'Dual Diploma (including Grade 8) and Grades 9–12 work directly in the Dual Diploma LMS without duplicating content here. Off-Campus Grade 8 without Dual stays in Pathfinders.' : 'Dual Diploma (incluido 8.º) y los grados 9.º–12.º trabajan directamente en el LMS de Dual Diploma, sin duplicar contenido aquí. Off-Campus 8.º sin Dual permanece en Pathfinders.'}</p>
          <a class="v5-btn v5-btn-gold" href="${dualDiplomaUrl(STATE.lang)}" target="_blank" rel="noopener noreferrer">${en ? 'Continue in Dual Diploma Life Skills →' : 'Continuar en Life Skills de Dual Diploma →'}</a>
        </div>
        <div class="v5-mascot">${mascotImgHtml(STATE.stage)}</div>
      </div>`;
  }

  if (STATE.tab === 'home') {
    const snap = readExistingProgress(localStorage);
    const story = STATE.stage === 'seeds'
      ? (en ? 'When I was taken to Babylon, I decided in my heart to obey God (Daniel 1:8). Let’s color and keep our 7 shapes today!' : 'Cuando me llevaron a Babilonia decidí obedecer a Dios (Daniel 1:8). ¡Hoy pintemos y cuidemos nuestras 7 figuras!')
      : (en ? 'When I was taken to Babylon, I purposed in my heart not to defile myself (Daniel 1:8). Follow the Treasure Map toward Christ’s character!' : 'Cuando me llevaron a Babilonia decidí en mi corazón no contaminarme (Daniel 1:8). ¡Sigue el Mapa del Tesoro hacia el carácter de Cristo!');

    const actionCards = STATE.stage === 'seeds'
      ? `
        <div class="v5-grid-2" style="margin-bottom:16px;">
          <div class="v5-card" style="margin-bottom:0;border-left:4px solid var(--chanak-local);">
            <strong>🌅 ${en ? 'Today’s Opening & Pledges' : 'Apertura y Pledges de Hoy'}</strong>
            <p style="font-size:13px;color:var(--chanak-ink-muted);margin:6px 0;">${dailyItem.title}</p>
            <button class="v5-btn v5-btn-teal" data-goto="devotional">${en ? 'Open Devotional' : 'Abrir Devocional'}</button>
          </div>
          <div class="v5-card" style="margin-bottom:0;border-left:4px solid var(--chanak-life-gold);">
            <strong>🔷 ${en ? 'My 7 Shapes & Coloring' : 'Mis 7 Figuras y Lámina'}</strong>
            <p style="font-size:13px;color:var(--chanak-ink-muted);margin:6px 0;">${en ? 'New every morning (Lam 3:22–23 KJV)' : 'Nuevas cada mañana (Lam 3:22–23)'}</p>
            <button class="v5-btn v5-btn-gold" data-goto="k2">${en ? 'Open K–2 Card' : 'Abrir Tarjeta K–2'}</button>
          </div>
        </div>`
      : `
        <div class="v5-grid-3" style="margin-bottom:16px;">
          <div class="v5-card" style="margin-bottom:0;border-left:4px solid var(--chanak-life-gold);">
            <span class="v5-badge" style="margin-bottom:6px;">${en ? 'Week' : 'Semana'} ${raw.week}</span>
            <strong style="display:block;">🌅 ${dailyItem.title}</strong>
            <p style="font-size:12.5px;color:var(--chanak-ink-muted);margin:4px 0 8px;">${dailyItem.practice}</p>
            <button class="v5-btn v5-btn-teal" data-goto="devotional">${en ? 'Open Devotional' : 'Ver Devocional'}</button>
          </div>
          <div class="v5-card" style="margin-bottom:0;border-left:4px solid var(--chanak-core-accent);">
            <span class="v5-badge" style="margin-bottom:6px;">${en ? 'Saved Progress' : 'Avance Guardado'}</span>
            <strong style="display:block;">${snap.doneKeys.length} ${en ? 'projects' : 'proyectos'} · ${snap.capsuleKeys.length} ${en ? 'capsules' : 'cápsulas'}</strong>
            <p style="font-size:12.5px;color:var(--chanak-ink-muted);margin:4px 0 8px;">${en ? 'Habit tracker' : 'Tracker'}: ${snap.trackerDoneCount} ${en ? 'days' : 'días'} · ${en ? 'Weekly goals' : 'Metas'}: ${snap.weeklyGoals.length}</p>
            ${snap.savedCoins !== null ? `<p style="font-size:12px;color:var(--chanak-ink-muted);margin:0 0 8px;">🪙 ${snap.savedCoins} ${en ? 'coins saved on this device (official balance is kept by the SIS)' : 'coins guardados en este equipo (el saldo oficial lo lleva el SIS)'}</p>` : ''}
            <button class="v5-btn v5-btn-outline" data-goto="path">${en ? 'Go to Learning Path' : 'Ir a la Ruta'}</button>
          </div>
          <div class="v5-card" style="margin-bottom:0;border-left:4px solid var(--chanak-life-violet);">
            <span class="v5-badge" style="margin-bottom:6px;">ChanakCoins · §6.6</span>
            <strong style="display:block;">${en ? 'How to Earn More' : 'Cómo ganar más'}</strong>
            <p style="font-size:12.5px;color:var(--chanak-ink-muted);margin:4px 0 8px;">+50 (≥80%) · +100 (≥98%) · Flex: ${en ? 'automatic' : 'automático'}</p>
            <button class="v5-btn v5-btn-gold" data-goto="map">${en ? 'My Map →' : 'Mi Mapa →'}</button>
          </div>
        </div>`;

    return `
      <div class="v5-hero">
        <div>
          <span class="v5-badge" style="background:rgba(255,255,255,0.22);color:#fff;margin-bottom:8px;">${domain.code} · ${en ? domain.en : domain.es} · ${en ? 'Week' : 'Semana'} ${raw.week}</span>
          <h1 style="font-size:clamp(24px,4vw,34px);margin-bottom:6px;">${loc.trait || ''}</h1>
          <p style="font-size:13.5px;opacity:0.92;margin-bottom:10px;">${story}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="v5-btn v5-btn-gold" id="v5-speak-story">🔊 ${en ? 'Hear Daniel' : 'Escuchar a Daniel'}</button>
            <button class="v5-btn v5-btn-teal" data-goto="${STATE.stage === 'seeds' ? 'k2' : 'map'}">${STATE.stage === 'seeds' ? (en ? 'Open K–2 Card' : 'Abrir Tarjeta K–2') : (en ? 'Open Treasure Map' : 'Abrir Mapa del Tesoro')}</button>
          </div>
        </div>
        <div class="v5-mascot">${mascotImgHtml(STATE.stage)}</div>
      </div>
      ${liveClassHtml(en)}
      ${weekCardHtml(raw, loc, domain, en)}
      ${actionCards}
      ${STATE.stage === 'seeds' ? '' : coinsStripHtml(en)}`;
  }

  if (STATE.tab === 'path') {
    return `
    <div class="v5-card">
      <h2 style="font-size:22px;margin-bottom:6px;">${en ? 'Learning Path' : 'Ruta de aprendizaje'}</h2>
      <iframe id="v5-tools-frame" class="v5-tools-frame" title="${en ? 'Learning Path' : 'Ruta de aprendizaje'}" src="${frameSrc('juniors')}"></iframe>
    </div>`;
  }

  if (STATE.tab === 'devotional') {
    const dayLabels = [['mon', en ? 'Mon' : 'Lun'], ['tue', en ? 'Tue' : 'Mar'], ['wed', en ? 'Wed' : 'Mié'], ['thu', en ? 'Thu' : 'Jue'], ['fri', en ? 'Fri' : 'Vie']];
    return devotionalHtml({ STATE, en, week: raw.week, loc, domain, dailyItem, PLEDGES: PLEDGES_V5, dayLabels });
  }

  if (STATE.tab === 'k2') {
    return `
      <div class="v5-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
          <div>
            <h2 style="font-size:24px;">${en ? 'K–2 Progress Card · 7 Domain Shapes' : 'Cuadro de Progreso K–2 · 7 Figuras'}</h2>
            <p style="font-size:13px;color:var(--chanak-ink-muted);">${en ? '3 reminders for the same disobedience = 1 shape fades softly. Renewed every morning (Lamentations 3:22–23 KJV).' : '3 recordatorios por lo mismo = 1 figura se apaga suavemente. Cada mañana se renuevan (Lamentaciones 3:22–23).'}</p>
          </div>
          <button class="v5-btn v5-btn-gold" id="v5-dl-coloring">🖍️ ${en ? 'Coloring Page' : 'Lámina para Pintar'}</button>
        </div>
        <div class="v5-shapes-grid">
          ${DOMAINS_V5.map((d, i) => `<div class="v5-shape ${i >= 7 - STATE.faded ? 'is-faded' : ''}"><span style="font-size:32px;color:${d.color};display:block;">${d.glyph}</span><span style="font-size:10.5px;font-weight:800;">${d.code}</span></div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 0;border-top:1px solid var(--chanak-border);">
          <strong>${en ? `Reminders today: ${STATE.reminders}/3` : `Recordatorios hoy: ${STATE.reminders}/3`}</strong>
          <div style="display:flex;gap:8px;">
            <button class="v5-btn v5-btn-outline" id="v5-add-rem">+1</button>
            <button class="v5-btn v5-btn-teal" id="v5-renew-rem">🌅 ${en ? 'New Every Morning!' : '¡Nuevas cada mañana!'}</button>
          </div>
        </div>
        <table class="v5-board">
          <thead><tr><th>${en ? 'Daily Habit' : 'Hábito'}</th><th>${en ? 'Mon' : 'Lun'}</th><th>${en ? 'Tue' : 'Mar'}</th><th>${en ? 'Wed' : 'Mié'}</th><th>${en ? 'Thu' : 'Jue'}</th><th>${en ? 'Fri' : 'Vie'}</th></tr></thead>
          <tbody>
            ${STATE.k2Board.map((row, r) => `<tr><td>${en ? row.en : row.es}</td>${row.d.map((on, c) => `<td><button class="v5-btn v5-btn-outline" style="padding:4px 8px;" data-sticker="${r}:${c}">${on ? '⭐' : '·'}</button></td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  if (STATE.tab === 'map') {
    const cur = TREASURE_MAP_STOPS[STATE.selectedStop];
    return `
      ${whyDanielHtml(en)}
      <div class="v5-card">
        <h2 style="font-size:23px;text-align:center;margin-bottom:8px;">${en ? 'Treasure Map: Christ’s Character' : 'Mapa del Tesoro: Carácter de Cristo'}</h2>
        <svg viewBox="0 0 920 280" style="width:100%;height:auto;display:block;margin:0 auto;">
          <path d="M 70 215 Q 190 70, 310 185 T 560 115 T 760 175 T 845 95" fill="none" stroke="#B45309" stroke-width="9" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.7" />
          ${TREASURE_MAP_STOPS.map((s, i) => `
            <g style="cursor:pointer" data-stop="${i}">
              <circle cx="${s.x}" cy="${s.y}" r="${i === 6 ? 30 : 24}" fill="${i === STATE.selectedStop ? '#FEF3C7' : '#FFFFFF'}" stroke="#0F766E" stroke-width="3.5" />
              <text x="${s.x}" y="${s.y + 8}" text-anchor="middle" font-size="21">${s.icon}</text>
              <text x="${s.x}" y="${s.y + 44}" text-anchor="middle" font-size="11" font-weight="800" fill="#16212E">${en ? s.enT : s.esT}</text>
            </g>`).join('')}
        </svg>
        <div style="margin-top:12px;padding:14px;border-radius:12px;background:var(--chanak-bg);border:1px solid var(--chanak-border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div><span class="v5-badge">${cur.domain}</span><h3 style="font-size:19px;margin:4px 0;">${cur.icon} ${en ? cur.enT : cur.esT}</h3><p style="font-size:13.5px;">${en ? cur.enS : cur.esS}</p></div>
          <button class="v5-btn v5-btn-teal" id="v5-speak-stop">🔊 ${en ? 'Hear Daniel' : 'Escuchar'}</button>
        </div>
      </div>
      ${domainsPanelHtml(STATE, en, domain.code)}
      <div class="v5-card">
        <h2 style="font-size:22px;margin-bottom:12px;">${en ? 'Your balance across the 7 Domains' : 'Tu equilibrio en los 7 Dominios'}</h2>
        <p style="font-size:13px;color:var(--chanak-ink-muted);margin-bottom:10px;">${en ? 'Each time you tap “I practiced this today” in a domain, its area grows. Real data from this device.' : 'Cada vez que tocas «Lo practiqué hoy» en un dominio, su área crece. Datos reales de este dispositivo.'}</p><h2 style="display:none"></h2>
        <div class="v5-radar-wrap">
          <svg class="v5-radar-svg" viewBox="0 0 480 400">${renderRadarSvg()}</svg>
          <div>
            ${DOMAINS_V5.map((d) => `<div style="display:flex;justify-content:space-between;padding:8px 10px;border-bottom:1px solid var(--chanak-border);font-size:13px;"><span><strong>${d.code}</strong> · ${en ? d.en : d.es}</span><span style="color:var(--chanak-ink-muted);">${d.weeks}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  if (STATE.tab === 'book') {
    return `
      <div class="v5-card">
        <span class="v5-badge">${domain.code}${loc.trait ? ` · ${loc.trait}` : ''}</span>
        <h2 style="font-size:23px;margin:8px 0 12px;">${en ? 'Domain Book: Know & Practice' : 'Libro de Dominio: Conocer y Practicar'}</h2>
        <div class="v5-grid-2">
          <div class="v5-card" style="margin-bottom:0;background:var(--chanak-bg);">
            <h4>${en ? '1. Know (Christ → Daniel)' : '1. Conocer (Cristo → Daniel)'}</h4>
            ${loc.definition ? `<p style="font-size:13.5px;margin-top:6px;">${loc.definition}</p>` : ''}
            ${loc.verses ? `<p style="font-size:12.5px;color:var(--chanak-life-gold);margin-top:6px;font-weight:700;">${loc.verses}</p>` : ''}
          </div>
          <div class="v5-card" style="margin-bottom:0;background:var(--chanak-bg);">
            <h4>${en ? '2. Practice' : '2. Practicar'}</h4>
            <p style="font-size:13.5px;margin-top:6px;">${dailyItem.practice || ''}</p>
          </div>
        </div>
      </div>`;
  }

  // herramientas nativas (escriben en las mismas claves de siempre)
  return toolsHtml(en, frameSrc('test-dones', true));
}

function fitToolsFrame() {
  const f = document.getElementById('v5-tools-frame');
  if (!f) return;
  const resize = () => {
    try {
      const d = f.contentDocument;
      if (d && d.body) f.style.height = Math.max(520, d.documentElement.scrollHeight + 8) + 'px';
    } catch (e) { /* mismo origen; si falla, queda la altura mínima */ }
  };
  f.addEventListener('load', () => {
    if (!f.getAttribute('src')) return; resize(); const t = setInterval(() => { if (!document.body.contains(f)) clearInterval(t); else resize(); }, 800); });
}

function render() {
  const root = document.getElementById('v5-app-root');
  if (!root) return;
  const en = STATE.lang === 'en';
  const tabs = visibleTabs();
  if (!tabs.some((t) => t.id === STATE.tab)) STATE.tab = tabs[0].id;
  root.setAttribute('data-v5-skin', STATE.stage);

  root.innerHTML = `
    <header class="v5-header">
      <div class="v5-header-bar">
        <a href="#top" class="v5-brand" data-goto="home">
          <img src="logo-chanak.png" alt="Chanak International Academy" />
          <div class="v5-brand-copy">
            <strong>${en ? 'Life Skills, Character & Leadership' : 'Habilidades para la Vida, Carácter y Liderazgo'}</strong>
            <span class="v5-hdr-pills"><b class="v5-stage-pill">${STATE.stage === 'dual_diploma' ? 'G9–G12 · Dual Diploma' : (en ? STAGE_LABELS_V5[STATE.stage].en : STAGE_LABELS_V5[STATE.stage].es)}</b><b class="v5-week-pill">${en ? 'Week' : 'Semana'} ${currentWeek().raw.week} · ${currentWeek().loc.trait} · ${currentWeek().domain.code}</b></span>
          </div>
        </a>
        <div class="v5-header-right">
          <div class="v5-lang-pill" role="group" aria-label="Language">
            <button data-lang="en" class="${en ? 'is-active' : ''}" aria-pressed="${en}">EN</button>
            <button data-lang="es" class="${!en ? 'is-active' : ''}" aria-pressed="${!en}">ES</button>
          </div>
          <span class="v5-coin-pill ${hasSisSession ? '' : 'is-offline'}" title="${en ? 'Read-only SIS balance' : 'Saldo SIS solo lectura'}">🪙 ${readOnlyCoinsLabel()}</span>
          <button class="v5-menu-btn" id="v5-open-menu" aria-label="${en ? 'Open menu' : 'Abrir menú'}">☰</button>
        </div>
      </div>
    </header>

    <div class="v5-drawer" id="v5-drawer">
      <div class="v5-drawer-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:18px;">${en ? 'Menu' : 'Menú'}</h3>
          <button class="v5-menu-btn" id="v5-close-menu" aria-label="Close">✕</button>
        </div>
        ${studentIdLabel ? `<div style="font-size:12px;color:var(--chanak-ink-muted);">ID: ${studentIdLabel}</div>` : ''}
        <div class="v5-drawer-sec">${en ? 'My space' : 'Mi espacio'}</div>
        ${tabs.map((t) => `<button class="v5-drawer-item ${STATE.tab === t.id ? 'is-current' : ''}" data-goto="${t.id}" data-close-drawer="1"><span>${t.label}</span><span>→</span></button>`).join('')}
        <div class="v5-drawer-sec">${en ? 'Quick links' : 'Accesos rápidos'}</div>
        <a class="v5-drawer-item" href="https://meet.google.com/gye-nzqs-gdd" target="_blank" rel="noopener noreferrer"><span>📹 ${en ? 'Live class (Google Meet)' : 'Clase en vivo (Google Meet)'}</span><span>↗</span></a>
        <a class="v5-drawer-item" href="https://chanak-lms-portal.vercel.app/apps/chanak-flex" target="_blank" rel="noopener noreferrer"><span>🚀 Chanak Flex LMS</span><span>↗</span></a>
        <a class="v5-drawer-item" href="https://sis.chanakacademy.org/" target="_blank" rel="noopener noreferrer"><span>🏫 ${en ? 'Back to my SIS profile' : 'Volver a mi perfil del SIS'}</span><span>↗</span></a>
        <div class="v5-drawer-sec">${en ? 'Settings' : 'Ajustes'}</div>
        <label style="font-size:12px;font-weight:700;">${en ? 'Stage' : 'Etapa'}
          <select id="v5-stage-select" style="width:100%;margin-top:4px;padding:8px;border-radius:10px;border:1px solid var(--chanak-border);">
            <option value="seeds" ${STATE.stage === 'seeds' ? 'selected' : ''}>Seeds (K–2 · Familia)</option>
            <option value="sprouts" ${STATE.stage === 'sprouts' ? 'selected' : ''}>Sprouts (3–5 · App G4+)</option>
            <option value="pathfinders" ${STATE.stage === 'pathfinders' ? 'selected' : ''}>Pathfinders (6–8)</option>
            <option value="dual_diploma" ${STATE.stage === 'dual_diploma' ? 'selected' : ''}>Foundation–Launch (G9–G12 → LMS)</option>
          </select>
        </label>
        <button class="v5-drawer-item" id="v5-backup-save"><span>💾 ${en ? 'Save progress backup (JSON)' : 'Guardar respaldo (JSON)'}</span><span>↓</span></button>
        <label class="v5-drawer-item" style="cursor:pointer;"><span>📂 ${en ? 'Restore backup (JSON)' : 'Restaurar respaldo (JSON)'}</span><span>↑</span><input id="v5-backup-load" type="file" accept="application/json,.json" style="display:none;" /></label>
        <a class="v5-drawer-item" href="/classic.html" style="text-decoration:none;"><span>↩ ${en ? 'Open Classic View' : 'Abrir Vista Clásica'}</span><span>→</span></a>
      </div>
    </div>

    <main class="v5-main" id="top">
      <nav class="v5-tabs" aria-label="Sections">
        ${tabs.map((t) => `<button class="v5-tab ${STATE.tab === t.id ? 'is-active' : ''}" data-goto="${t.id}">${t.label}</button>`).join('')}
      </nav>
      ${renderPanel()}
    </main>
  `;

  // Wire events safely
  root.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
    STATE.lang = b.dataset.lang;
    try { localStorage.setItem('chanak_lang', STATE.lang); } catch {}
    render();
  });
  root.querySelectorAll('[data-goto]').forEach((b) => b.onclick = (e) => {
    e.preventDefault();
    STATE.tab = b.dataset.goto;
    render();
  });
  root.querySelectorAll('[data-day]').forEach((b) => b.onclick = () => { STATE.day = b.dataset.day; render(); });
  root.querySelectorAll('[data-jrtrack]').forEach((b) => b.onclick = () => { STATE.jrTrack = b.dataset.jrtrack; render(); });
  root.querySelectorAll('[data-stop]').forEach((g) => g.onclick = () => { STATE.selectedStop = Number(g.dataset.stop); render(); });
  root.querySelectorAll('[data-sticker]').forEach((b) => b.onclick = () => {
    const [r, c] = b.dataset.sticker.split(':').map(Number);
    STATE.k2Board[r].d[c] = STATE.k2Board[r].d[c] ? 0 : 1;
    render();
  });

  const drawer = document.getElementById('v5-drawer');
  document.getElementById('v5-open-menu')?.addEventListener('click', () => drawer.classList.add('is-open'));
  document.getElementById('v5-close-menu')?.addEventListener('click', () => drawer.classList.remove('is-open'));
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('is-open'); });
  document.getElementById('v5-stage-select')?.addEventListener('change', (e) => { STATE.stage = e.target.value; STATE.tab = 'home'; render(); });
  document.getElementById('v5-backup-save')?.addEventListener('click', () => downloadProgress(localStorage));
  document.getElementById('v5-backup-load')?.addEventListener('change', (e) => { if (e.target.files?.[0]) restoreFromFile(e.target.files[0], localStorage); });

  const { loc } = currentWeek();
  const dailyItem = (DAILY_DEVOTIONALS[String(currentWeek().raw.week)] || DAILY_DEVOTIONALS['1'])[STATE.day][STATE.lang];
  fitToolsFrame();
  document.getElementById('v5-speak-story')?.addEventListener('click', () => speakText(loc.definition || loc.trait || ''));
  document.getElementById('v5-speak-flag')?.addEventListener('click', () => speakText(STATE.lang === 'en' ? PLEDGES_V5.flag.en : PLEDGES_V5.flag.es));
  document.getElementById('v5-speak-bible')?.addEventListener('click', () => speakText(STATE.lang === 'en' ? PLEDGES_V5.bible.en : PLEDGES_V5.bible.es));
  document.getElementById('v5-speak-daily')?.addEventListener('click', () => speakText(`${dailyItem.title}. ${dailyItem.text} ${dailyItem.practice}`));
  document.getElementById('v5-speak-stop')?.addEventListener('click', () => {
    const cur = TREASURE_MAP_STOPS[STATE.selectedStop];
    speakText(STATE.lang === 'en' ? cur.enS : cur.esS);
  });
  document.getElementById('v5-dl-pledges')?.addEventListener('click', downloadPromisesCard);
  document.getElementById('v5-dl-coloring')?.addEventListener('click', downloadColoringSheet);
  document.getElementById('v5-add-rem')?.addEventListener('click', () => {
    STATE.reminders++;
    if (STATE.reminders >= 3) { STATE.reminders = 0; if (STATE.faded < 7) STATE.faded++; }
    render();
  });
  document.getElementById('v5-renew-rem')?.addEventListener('click', () => { STATE.reminders = 0; STATE.faded = 0; render(); });
}

// Acciones interactivas (delegadas; se registran una sola vez)
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act; const en = STATE.lang === 'en';
  const wk = currentWeek().raw.week;
  if (act === 'dom') { STATE.dom = el.dataset.code; render(); }
  else if (act === 'practice') { markPracticed(el.dataset.code); render(); }
  else if (act === 'speak-dom') speakText(domainSpeech(el.dataset.code, en));
  else if (act === 'step') { toggleOpen(wk, STATE.day, Number(el.dataset.i)); render(); }
  else if (act === 'speak') {
    const t = el.dataset.t; const { loc } = currentWeek();
    const di = (DAILY_DEVOTIONALS[String(wk)] || DAILY_DEVOTIONALS['1'])[STATE.day][STATE.lang];
    speakText(t === 'flag' ? (en ? PLEDGES_V5.flag.en : PLEDGES_V5.flag.es) : t === 'bible' ? (en ? PLEDGES_V5.bible.en : PLEDGES_V5.bible.es) : `${di.title}. ${di.text} ${di.practice}`);
  }
  else if (act === 'day') { toggleTrackerDay(Number(el.dataset.i)); render(); }
  else if (act === 'coat-dl') downloadCoat(readCoat(), en);
  else if (act === 'test-open') {
    const w = document.getElementById('v5-test-wrap'); const f = document.getElementById('v5-tools-frame');
    if (w && f) { w.hidden = false; if (!f.getAttribute('src')) f.setAttribute('src', f.dataset.src); w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const wk = currentWeek().raw.week;
  if (el.dataset.act === 'reflect') saveReflection(wk, STATE.day, el.value);
  else if (el.dataset.act === 'habit') saveHabitName(el.value);
  else if (el.dataset.act === 'coat') {
    saveCoat(el.dataset.k, el.value);
    const p = document.getElementById('v5-coat-prev'); if (p) p.innerHTML = coatSvg(readCoat(), STATE.lang === 'en');
  }
});

render();
