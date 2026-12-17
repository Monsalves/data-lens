import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,topics} from '../src/lib/vertical.ts';
import {measurements} from '../src/lib/vertical-mediciones.ts';
test('cuatro áreas, 18 temas con rutas únicas y fuentes',()=>{assert.equal(areas.length,4);assert.equal(topics.length,18);assert.equal(new Set(topics.map(t=>t.slug)).size,18);for(const t of topics){assert.ok(t.lead);assert.ok(t.sources.length);assert.ok(t.cards.length||t.slug==='mediciones');}});
test('18 identificadores E6, cinco pilares, fichas completas',()=>{assert.equal(measurements.length,18);assert.equal(new Set(measurements.map(m=>m.id)).size,18);assert.equal(new Set(measurements.map(m=>m.pillar)).size,5);for(const m of measurements)for(const v of Object.values(m))assert.ok(v);});

import {details,evidenceStates} from '../src/lib/vertical-aplicar.ts';
test('las 18 fichas E6 tienen alcance, indicadores y fuentes',()=>{assert.deepEqual(Object.keys(details).sort(),measurements.map(m=>m.id).sort());for(const d of Object.values(details)){assert.ok(d.scope&&d.method&&d.example&&d.action&&d.practice&&d.module);assert.ok(d.indicators.length>=2);assert.match(d.source,/^https:\/\/docs\.aws\.amazon\.com\//);}});
test('estados E6 separados del cumplimiento',()=>{assert.deepEqual(evidenceStates.slice(0,4).map(s=>s[1]),['MEASURED','PARTIALLY_MEASURED','NOT_MEASURED','NOT_APPLICABLE']);});
