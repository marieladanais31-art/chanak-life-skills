// Additive Plan de Estudios v5.0 mapping module.
// Does NOT modify any existing localStorage keys, agenda.js, daily.js, data.js, or projects.js.

export const DOMAINS_V5 = [
  { code: 'D1', id: 'faith',        es: 'Fe y Fundamento',          en: 'Faith & Foundation',       color: '#0EA5E9', glyph: '●', weeks: 'S1–S7' },
  { code: 'D2', id: 'excellence',   es: 'Excelencia Personal',      en: 'Personal Excellence',      color: '#F59E0B', glyph: '★', weeks: 'S8–S14' },
  { code: 'D3', id: 'relationships',es: 'Relaciones y Comunidad',   en: 'Relationships & Community',color: '#EC4899', glyph: '♥', weeks: 'S15–S21' },
  { code: 'D4', id: 'family',       es: 'Pilar de la Familia',      en: 'Family Pillar',            color: '#10B981', glyph: '▲', weeks: 'S22–S28' },
  { code: 'D5', id: 'stewardship',  es: 'Mayordomía y Tecnología',  en: 'Stewardship & Technology', color: '#8B5CF6', glyph: '⬡', weeks: 'S29–S35' },
  { code: 'D6', id: 'influence',    es: 'Influencia en los Ámbitos',en: 'Domain Influence',         color: '#06B6D4', glyph: '◆', weeks: 'S36–S42' },
  { code: 'D7', id: 'mission',      es: 'Misión y Legado',          en: 'Mission & Legacy',         color: '#F97316', glyph: '🛡', weeks: 'S43–S49' },
];

// Additive translation table: old 4 CHARACTER_CLUSTERS (agenda.js) -> official v5.0 Domains D1–D7
// Preserves all previously earned coins & weekly progress without rewriting historical keys.
export const CLUSTER_TO_DOMAIN = {
  1: 'D5', // Mayordomía y Disciplina Personal -> D5 Mayordomía y Tecnología
  2: 'D2', // Rigor Intelectual y Verdad -> D2 Excelencia Personal
  3: 'D3', // Relaciones y Servicio Comunitario -> D3 Relaciones y Comunidad
  4: 'D6', // Liderazgo y Propósito -> D6 Influencia en los Ámbitos
};

export function domainForCluster(clusterId) {
  const code = CLUSTER_TO_DOMAIN[Number(clusterId)] || 'D1';
  return DOMAINS_V5.find((d) => d.code === code) || DOMAINS_V5[0];
}

// Visible stage labels (internal keys seedling-14, junior, highschool remain untouched)
export const STAGE_LABELS_V5 = {
  seeds:       { key: 'seeds',       grades: 'K–2',   es: 'Seeds · K–2 (Familia)',          en: 'Seeds · K–2 (Family)' },
  sprouts:     { key: 'sprouts',     grades: '3–5',   es: 'Sprouts · 3.º–5.º (App G4+)',    en: 'Sprouts · Grades 3–5 (App G4+)' },
  pathfinders: { key: 'pathfinders', grades: '6–8',   es: 'Pathfinders · 6.º–8.º',          en: 'Pathfinders · Grades 6–8' },
  foundation:  { key: 'seedling-14', grades: '9',     es: 'Foundation · Grado 9',           en: 'Foundation · Grade 9' },
  explorer:    { key: 'explorer-15', grades: '10',    es: 'Explorer · Grado 10',            en: 'Explorer · Grade 10' },
  builder:     { key: 'builder-16',  grades: '11',    es: 'Builder · Grado 11',             en: 'Builder · Grade 11' },
  launch:      { key: 'launch-17',   grades: '12',    es: 'Launch · Grado 12',              en: 'Launch · Grade 12' },
};

export const DUAL_DIPLOMA_LMS_BASE = 'https://dualdiploma.chanakacademy.org';
export const dualDiplomaUrl = (lang = 'es') => `${DUAL_DIPLOMA_LMS_BASE}/${lang === 'en' ? 'en' : 'es'}/life-skills`;

// Exact official bilingual pledges provided by Chanak direction
export const PLEDGES_V5 = {
  flag: {
    esTitle: 'Compromiso con la Bandera Cristiana',
    enTitle: 'Pledge to the Christian Flag',
    es: 'Prometo lealtad a la bandera cristiana y al Salvador cuyo Reino representa; un Salvador, crucificado, resucitado y que viene nuevamente con vida y libertad para todos los que creen.',
    en: 'I pledge allegiance to the Christian Flag, and to the Saviour for whose Kingdom it stands; one Saviour, crucified, risen and coming again with life and liberty to all who believe.',
  },
  bible: {
    esTitle: 'Compromiso con la Biblia',
    enTitle: 'Pledge to the Bible',
    es: 'Prometo lealtad a la Biblia, la Santa Palabra de Dios, la haré una lámpara a mis pies y una lumbrera a mi camino y esconderé sus palabras en mi corazón, para no pecar contra Dios.',
    en: 'I pledge allegiance to the Bible, God’s Holy Word, I will make it a lamp unto my feet and a light unto my path and will hide its words in my heart that I might not sin against God.',
  },
};

export const TREASURE_MAP_STOPS = [
  { x: 70,  y: 215, icon: '🌿', domain: 'D1', enT: 'Nature', esT: 'Naturaleza',
    enS: 'In Babylon, I remembered God made everything with order. Observing nature teaches us faith!',
    esS: 'En Babilonia recordé que Dios creó todo con orden. ¡Observar la naturaleza nos enseña fe!' },
  { x: 205, y: 120, icon: '🍳', domain: 'D2', enT: 'Health', esT: 'Salud',
    enS: 'I honored God with healthy food (Daniel 1:8). Taking care of yourself is Personal Excellence!',
    esS: 'Honré a Dios cuidando mi cuerpo (Daniel 1:8). ¡Cuidarte es Excelencia Personal!' },
  { x: 335, y: 185, icon: '🎨', domain: 'D3', enT: 'Arts & Kindness', esT: 'Artes y Bondad',
    enS: 'Use your art, writing, and crafts to bless others with kindness and mercy!',
    esS: '¡Usa tus dibujos, cuentos y manualidades para bendecir a otros con bondad y misericordia!' },
  { x: 470, y: 112, icon: '✍️', domain: 'D4', enT: 'Stories & Family', esT: 'Cuentos y Familia',
    enS: 'Every great story starts at home. Honor your parents every single day!',
    esS: 'Toda gran historia empieza en casa. ¡Honra a tus padres cada día!' },
  { x: 605, y: 155, icon: '🤖', domain: 'D5', enT: 'Robotics & Money', esT: 'Robótica y Ahorro',
    enS: 'Computers and money are tools God trusts us with. Use them wisely and honestly!',
    esS: 'La tecnología y el dinero son herramientas que Dios nos confía. ¡Úsalas sabiamente!' },
  { x: 740, y: 170, icon: '📷', domain: 'D6', enT: 'Photo & Lead', esT: 'Foto y Liderazgo',
    enS: 'Share truth and beauty like a bright light in your school and community!',
    esS: '¡Comparte la verdad y la belleza como una luz en tu escuela y comunidad!' },
  { x: 845, y: 95,  icon: '🏆', domain: 'D7', enT: 'Christ’s Character', esT: 'Carácter de Cristo',
    enS: 'You found the greatest treasure: becoming like Jesus — brave, wise, kind, and faithful!',
    esS: '¡Encontraste el mayor tesoro: ser como Jesús, valiente, sabio, amable y fiel!' },
];
