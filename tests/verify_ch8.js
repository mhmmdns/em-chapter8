'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

// 1. Tüm dosyaların sözdizimi kontrolü
const filesToCheck = [
  'engine/math_engine.js',
  'engine/smith_engine.js',
  'engine/wave_3d_sims.js',
  'data/lessons.js',
  'data/examples.js',
  'app.js'
];

filesToCheck.forEach(function (rel) {
  const full = path.join(rootDir, rel);
  const src = fs.readFileSync(full, 'utf8');
  new vm.Script(src, { filename: rel });
  console.log('[SYNTAX OK]', rel);
});

// 2. Veri ve Matematik Motorunu Yükle
const sandbox = { window: {}, globalThis: {}, console: console };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

['engine/math_engine.js', 'data/lessons.js', 'data/examples.js'].forEach(function (rel) {
  const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  vm.runInContext(src, sandbox, { filename: rel });
});

const M = sandbox.EM8Math;
const Lessons = sandbox.EM8Lessons;
const Examples = sandbox.EM8Examples;

assert.strictEqual(Lessons.length, 11, '11 konu modülü bulunmalı');
assert.strictEqual(Examples.length, 11, 'Tam olarak bölüm içindeki 11 çözümlü örnek bulunmalı');

// 3. Kısıt Kontrolü: Alıştırma 8.x, Tekrar Sorusu S.8-x veya Bölüm Sonu Problemi P.8-x olmamalı
['data/lessons.js', 'data/examples.js'].forEach(function (rel) {
  const txt = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  assert(!/ALIŞTIRMA\s+8\./i.test(txt), rel + ' içinde Alıştırma olmamalı');
  assert(!/\bS\.8-\d+/i.test(txt), rel + ' içinde Tekrar Sorusu S.8-x olmamalı');
  assert(!/\bP\.8-\d+/i.test(txt), rel + ' içinde Bölüm Sonu Problemi P.8-x olmamalı');
});
console.log('[SCOPE OK] Yalnızca konu anlatımı ve 11 çözümlü örnek mevcut (Alıştırma / S.8 / P.8 yok).');

// 4. Kitaptaki Basılı Cevapların Adım Adım Doğrulanması
const bookAnswers = {
  '8-1': {
    s1: { w_mm: '2' },
    s2: { L_uH: '0.251', C_pF: '99.5' },
    s3: { up_e8: '2' },
    s4: { w2_mm: '1.33', L2_uH: '0.377', C2_pF: '66.2', up2_e8: '2' }
  },
  '8-2': {
    s1: 'a',
    s2: 'b',
    s3: { R0: '50', alpha: '0.0075' }
  },
  '8-3': {
    s1: { Zi: '50', Vi: '0.294', Ii: '0.0059' },
    s2: { beta: '0.8*pi', bl_pi: '3.2' },
    s3: { Pav_mW: '0.87' }
  },
  '8-4': {
    s1: { Z0: '75', beta: '0.628' },
    s2: { Xis2: '-231' },
    s3: { lambda: '10', ell_min: '2.5', ell_step: '5' }
  },
  '8-5': {
    s1: { lambda: '0.4', magG: '0.5' },
    s2: { theta_deg: '-90', Gr: '0', Gi: '-0.5' },
    s3: { RL: '30', XL: '-40' }
  },
  '8-6': {
    s1: { beta: '2*pi/3', magG: '0.447', thG: '116.6', V0p: '5' },
    s2: { Vi_mag: '7.06', Vi_deg: '-8.43', VL_mag: '4.47', VL_deg: '-45.5' },
    s3: { S: '2.62', Pav: '0.20' }
  },
  '8-7': {
    s1: 'b',
    s2: { xi: '0.725', Xi: '36.3' }
  },
  '8-8': {
    s1: { magG: '0.60', wtg2: '0.220', thG: '21.6' },
    s2: { S: '4' },
    s3: { wtg3: '0.154', Ri: '69', Xi: '120' },
    s4: { dvmax: '0.030' }
  },
  '8-9': {
    s1: { r: '1.9', x: '0.4' },
    s2: { G_mS: '10', B_mS: '-2' }
  },
  '8-10': {
    s1: { wtg3: '0.29', wtg3p: '0.04' },
    s2: { bi: '0.26', Bi_mS: '0.87' }
  },
  '8-11': {
    s1: { wtg_yL: '0.109', bAbs: '1.2' },
    s2: { d1: '0.059', d2: '0.223' },
    s3: { ell1: '0.111', ell2: '0.389' }
  }
};

Examples.forEach(function (ex) {
  const mathEx = M.examples[ex.id];
  assert(mathEx, 'Matematik tanımı eksik: ' + ex.id);
  const p = mathEx.originalParams();
  const r = mathEx.compute(p);
  const steps = ex.steps(p, r);
  const expectedMap = bookAnswers[ex.id];

  steps.forEach(function (st) {
    const ans = expectedMap[st.id];
    assert(ans !== undefined, `Test verisi eksik: ${ex.id} -> ${st.id}`);
    if (st.type === 'choice') {
      assert.strictEqual(st.correctOption, ans, `${ex.id}:${st.id} seçenek uyuşmazlığı`);
    } else {
      st.fields.forEach(function (f) {
        const rawBook = ans[f.key];
        assert(rawBook !== undefined, `Alan test verisi eksik: ${ex.id}:${st.id}:${f.key}`);
        const checkBook = M.checkNumeric(rawBook, f.expected, f.relTol, f.absTol, f.altExpected);
        assert(
          checkBook.ok,
          `Kitap cevabı reddedildi! ${ex.id}:${st.id}:${f.key} -> girilen="${rawBook}", beklenen=${f.expected}`
        );
        // Aynı zamanda otomatik doldurma değerinin de geçtiğini doğrula
        const autoFill = String(M.roundTo(f.expected, 4));
        const checkAuto = M.checkNumeric(autoFill, f.expected, f.relTol, f.absTol, f.altExpected);
        assert(checkAuto.ok, `Otomatik doldurma reddedildi! ${ex.id}:${st.id}:${f.key}`);
      });
    }
  });

  // 25 rastgele varyasyon stres testi
  for (let k = 0; k < 25; k++) {
    const vp = mathEx.generateVariation();
    const vr = mathEx.compute(vp);
    const vSteps = ex.steps(vp, vr);
    vSteps.forEach(function (st) {
      if (st.type === 'numeric') {
        st.fields.forEach(function (f) {
          assert(Number.isFinite(f.expected), `Varyasyon NaN/Inf üretti: ${ex.id}:${st.id}:${f.key}`);
        });
      }
    });
  }

  console.log(`[EXAMPLE ${ex.id} OK] Kitap cevapları + otomatik doldurma + 25 varyasyon doğrulandı.`);
});

console.log('\n✅ TÜM BÖLÜM 8 DOĞRULAMA TESTLERİ BAŞARIYLA GEÇTİ!');
