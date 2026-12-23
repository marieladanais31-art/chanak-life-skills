import assert from 'node:assert/strict';
import { AGENDA_2026_2027, CHARACTER_CLUSTERS } from './agenda.js';
import { JUNIOR_TRACKS, JUNIOR_PROJECTS } from './projects.js';
import { VOCATIONAL_TRACKS } from './data.js';
import { JUNIOR_CAPSULES_G } from './junior_capsules_grade.js';
import { DOMAINS_V5, CLUSTER_TO_DOMAIN, domainForCluster, dualDiplomaUrl } from './domains_v5.js';

// Exact invariant counts required by Plan v5.0 & regression guard
assert.equal(JUNIOR_TRACKS.length, 10, `Expected 10 Junior tracks, got ${JUNIOR_TRACKS.length}`);
assert.equal(JUNIOR_PROJECTS.length, 80, `Expected 80 Junior projects, got ${JUNIOR_PROJECTS.length}`);
assert.equal(Object.keys(VOCATIONAL_TRACKS).length, 6, `Expected 6 Vocational tracks, got ${Object.keys(VOCATIONAL_TRACKS).length}`);

const capsuleThemes = new Set(JUNIOR_CAPSULES_G.map((c) => c.theme));
assert.equal(capsuleThemes.size, 11, `Expected 11 capsule themes, got ${capsuleThemes.size}`);

assert.equal(AGENDA_2026_2027.length, 42, `Expected 42 agenda weeks, got ${AGENDA_2026_2027.length}`);
assert.equal(DOMAINS_V5.length, 7, `Expected 7 official domains (D1–D7), got ${DOMAINS_V5.length}`);

// Every legacy CHARACTER_CLUSTER (1..4) must map cleanly to a valid v5.0 domain (D1–D7)
for (const cid of Object.keys(CHARACTER_CLUSTERS)) {
  assert.ok(CLUSTER_TO_DOMAIN[cid], `Missing domain mapping for legacy cluster ${cid}`);
  const dom = domainForCluster(cid);
  assert.ok(DOMAINS_V5.some((d) => d.code === dom.code), `Invalid domain code ${dom.code}`);
}

assert.equal(dualDiplomaUrl('es'), 'https://dualdiploma.chanakacademy.org/es/life-skills');
assert.equal(dualDiplomaUrl('en'), 'https://dualdiploma.chanakacademy.org/en/life-skills');

console.log('PASS v5_integrity: 10 Jr tracks, 80 Jr projects, 6 Voc tracks, 11 capsule themes, 42 weeks, 7 domains, 4->7 additive cluster map.');
