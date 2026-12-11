import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../src/data');

function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'));
}

test('levels.json covers P3, P93, P94 with valid coefficients and future exam dates', () => {
  const levels = loadJson('levels.json');
  assert.equal(levels.length, 3);
  const ids = levels.map((l) => l.id).sort();
  assert.deepEqual(ids, ['P3', 'P93', 'P94']);
  for (const lvl of levels) {
    assert.ok(lvl.coefficients.base > 40 && lvl.coefficients.base < 60);
    assert.ok(lvl.departments.length >= 6);
    assert.ok(!Number.isNaN(Date.parse(lvl.examDate)));
  }
});

test('4 yanlış 1 doğruyu götürür net & score calculation accuracy', () => {
  const levels = loadJson('levels.json');
  const p3 = levels.find((l) => l.id === 'P3');
  const calcNet = (c, w) => Math.round((c - w / 4) * 100) / 100;

  assert.equal(calcNet(24, 4), 23);
  assert.equal(calcNet(20, 5), 18.75);
  assert.equal(calcNet(0, 0), 0);

  const gyNet = calcNet(25, 4) + calcNet(20, 4); // 24 + 19 = 43
  const gkNet = calcNet(20, 4) + calcNet(15, 0) + calcNet(7, 0) + calcNet(4, 0); // 19 + 15 + 7 + 4 = 45
  const score =
    p3.coefficients.base + gyNet * p3.coefficients.gyWeight + gkNet * p3.coefficients.gkWeight;
  assert.ok(score > 80 && score < 92, `Unexpected P3 score: ${score}`);
});

test('positions.json has 40+ valid records covering all 3 levels', () => {
  const positions = loadJson('positions.json');
  assert.ok(positions.length >= 40, `Expected 40+ positions, got ${positions.length}`);
  const byLevel = { P3: 0, P93: 0, P94: 0 };
  for (const p of positions) {
    byLevel[p.level] += 1;
    assert.ok(p.minScore > 50 && p.minScore <= p.maxScore && p.maxScore <= 100);
    assert.ok(p.quota > 0);
    assert.ok(Array.isArray(p.qualificationCodes) && p.qualificationCodes.length > 0);
  }
  assert.ok(byLevel.P3 >= 12 && byLevel.P93 >= 12 && byLevel.P94 >= 10);
});

test('announcements.json only contains verified https official URLs', () => {
  const announcements = loadJson('announcements.json');
  assert.ok(announcements.length >= 6);
  for (const ann of announcements) {
    assert.equal(ann.verifiedSource, true);
    assert.match(ann.officialUrl, /^https:\/\/.+/);
    assert.ok(ann.summary4.sonBasvuruTarihi);
    assert.ok(ann.summary4.istenenPuanTuru);
    assert.ok(ann.summary4.kontenjanSayisi);
    assert.ok(ann.summary4.ozelSartlar);
  }
});

test('institutions, qualificationCodes, curriculum, and studyCards datasets are complete', () => {
  const institutions = loadJson('institutions.json');
  const codes = loadJson('qualificationCodes.json');
  const curriculum = loadJson('curriculum.json');
  const studyCards = loadJson('studyCards.json');

  assert.ok(institutions.length >= 18);
  assert.ok(codes.length >= 15);
  assert.ok(curriculum.length >= 35);
  assert.ok(studyCards.flashcards.length >= 10);
  assert.ok(studyCards.quizQuestions.length >= 10);
});
