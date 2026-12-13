(function (global) {
  'use strict';

  const C0 = 3e8; // Kitap standardı: c = 3 x 10^8 m/s
  const MU0 = 4 * Math.PI * 1e-7; // H/m
  const EPS0 = 1e-9 / (36 * Math.PI); // Kitap standardı: 10^-9 / (36*pi) F/m
  const ETA0 = 120 * Math.PI; // ~376.9911 Ohm (kitapta bazı adımlarda 377)
  const RAD2DEG = 180 / Math.PI;
  const DEG2RAD = Math.PI / 180;

  function roundTo(val, digits) {
    if (!Number.isFinite(val)) return val;
    const f = Math.pow(10, digits);
    return Math.round(val * f) / f;
  }

  function formatSmart(val, sig) {
    if (!Number.isFinite(val)) return String(val);
    if (Math.abs(val) < 1e-14) return '0';
    const abs = Math.abs(val);
    const digits = sig || 4;
    if (abs >= 1e5 || abs < 1e-3) {
      return val.toExponential(digits - 1);
    }
    return Number(val.toPrecision(digits)).toString();
  }

  function formatTexSci(val, sig) {
    if (!Number.isFinite(val)) return String(val);
    if (Math.abs(val) < 1e-14) return '0';
    const abs = Math.abs(val);
    const digits = sig || 3;
    if (abs >= 1e5 || abs < 1e-3) {
      const expStr = val.toExponential(digits - 1);
      const parts = expStr.split('e');
      const mantissa = parseFloat(parts[0]);
      const exp = parseInt(parts[1], 10);
      return `${mantissa} \\times 10^{${exp}}`;
    }
    return Number(val.toPrecision(digits)).toString();
  }

  // =========================================================================
  // KOMPLEKS ARİTMETİK VE HİPERBOLİK FONKSİYONLAR
  // =========================================================================
  const cx = {
    make: function (re, im) {
      return { re: Number(re) || 0, im: Number(im) || 0 };
    },
    fromPolar: function (mag, angRad) {
      return { re: mag * Math.cos(angRad), im: mag * Math.sin(angRad) };
    },
    fromPolarDeg: function (mag, angDeg) {
      return cx.fromPolar(mag, angDeg * DEG2RAD);
    },
    add: function (a, b) {
      return { re: a.re + b.re, im: a.im + b.im };
    },
    sub: function (a, b) {
      return { re: a.re - b.re, im: a.im - b.im };
    },
    mul: function (a, b) {
      return {
        re: a.re * b.re - a.im * b.im,
        im: a.re * b.im + a.im * b.re
      };
    },
    scale: function (a, k) {
      return { re: a.re * k, im: a.im * k };
    },
    conj: function (a) {
      return { re: a.re, im: -a.im };
    },
    abs: function (a) {
      return Math.hypot(a.re, a.im);
    },
    abs2: function (a) {
      return a.re * a.re + a.im * a.im;
    },
    arg: function (a) {
      return Math.atan2(a.im, a.re);
    },
    argDeg: function (a) {
      return Math.atan2(a.im, a.re) * RAD2DEG;
    },
    div: function (a, b) {
      const d = b.re * b.re + b.im * b.im;
      if (d === 0) return { re: Infinity, im: Infinity };
      return {
        re: (a.re * b.re + a.im * b.im) / d,
        im: (a.im * b.re - a.re * b.im) / d
      };
    },
    inv: function (a) {
      return cx.div({ re: 1, im: 0 }, a);
    },
    exp: function (a) {
      const ea = Math.exp(a.re);
      return { re: ea * Math.cos(a.im), im: ea * Math.sin(a.im) };
    },
    sqrt: function (a) {
      const r = Math.hypot(a.re, a.im);
      const ang = Math.atan2(a.im, a.re) * 0.5;
      const sr = Math.sqrt(r);
      return { re: sr * Math.cos(ang), im: sr * Math.sin(ang) };
    },
    sinh: function (a) {
      return {
        re: Math.sinh(a.re) * Math.cos(a.im),
        im: Math.cosh(a.re) * Math.sin(a.im)
      };
    },
    cosh: function (a) {
      return {
        re: Math.cosh(a.re) * Math.cos(a.im),
        im: Math.sinh(a.re) * Math.sin(a.im)
      };
    },
    tanh: function (a) {
      return cx.div(cx.sinh(a), cx.cosh(a));
    },
    formatRect: function (a, sig) {
      const d = sig || 3;
      const rStr = formatSmart(a.re, d);
      const absIm = Math.abs(a.im);
      if (absIm < 1e-10) return rStr;
      const iStr = formatSmart(absIm, d);
      const sign = a.im >= 0 ? ' + j' : ' - j';
      if (Math.abs(a.re) < 1e-10) {
        return (a.im >= 0 ? 'j' : '-j') + iStr;
      }
      return rStr + sign + iStr;
    },
    formatPolarDeg: function (a, sig) {
      const d = sig || 3;
      return `${formatSmart(cx.abs(a), d)} ∠ ${formatSmart(cx.argDeg(a), d)}°`;
    }
  };

  // =========================================================================
  // SMİTH GRAFİĞİ GEOMETRİK DÖNÜŞÜMLERİ
  // =========================================================================
  const smith = {
    // Normlanmış z (veya admitans grafiğinde y) -> Grafiğin birim disk koordinatı W = (u + jv)
    normToDisk: function (uNorm) {
      return cx.div(cx.sub(uNorm, { re: 1, im: 0 }), cx.add(uNorm, { re: 1, im: 0 }));
    },
    diskToNorm: function (W) {
      return cx.div(cx.add({ re: 1, im: 0 }, W), cx.sub({ re: 1, im: 0 }, W));
    },
    // Disk açısı theta (derece, -180..180) -> "Kaynağa doğru dalga boyları" (WTG: 0.000 sol uçta, saat yönünde artar, 0.250 sağ uçta)
    angleDegToWTG: function (deg) {
      let w = (0.25 - deg / 720) % 0.5;
      if (w < 0) w += 0.5;
      if (Math.abs(w - 0.5) < 1e-12) w = 0;
      return w;
    },
    wtgToAngleDeg: function (wtg) {
      let deg = (0.25 - wtg) * 720;
      while (deg <= -180) deg += 360;
      while (deg > 180) deg -= 360;
      return deg;
    },
    diskToWTG: function (W) {
      if (cx.abs(W) < 1e-12) return 0;
      return smith.angleDegToWTG(cx.argDeg(W));
    },
    // Saat yönünde (kaynağa doğru) deltaLambda kadar döndür
    rotateTowardGenerator: function (W, deltaLambda) {
      const dPhi = -4 * Math.PI * deltaLambda;
      return cx.mul(W, cx.fromPolar(1, dPhi));
    },
    // Saat yönü tersine (yüke doğru) deltaLambda kadar döndür
    rotateTowardLoad: function (W, deltaLambda) {
      const dPhi = 4 * Math.PI * deltaLambda;
      return cx.mul(W, cx.fromPolar(1, dPhi));
    },
    // wtg1'den saat yönünde (kaynağa doğru) wtg2'ye gidilen dalga boyu mesafesi [0, 0.5)
    cwDistanceLambda: function (wtgFrom, wtgTo) {
      let d = (wtgTo - wtgFrom) % 0.5;
      if (d < -1e-12) d += 0.5;
      if (Math.abs(d) < 1e-12) d = 0;
      return d;
    },
    // Tek-saplama (kısa-devre paralel saplama) analitik/Smith tam çözümü
    solveSingleStubShort: function (Z0, ZL) {
      const zL = cx.scale(ZL, 1 / Z0);
      const gammaZ = smith.normToDisk(zL);
      const magG = cx.abs(gammaZ);
      const swr = magG >= 0.999999 ? Infinity : (1 + magG) / (1 - magG);
      const yL = cx.inv(zL);
      // Admitans grafiğinde W_y = (yL - 1)/(yL + 1) = -gammaZ
      const WyL = cx.scale(gammaZ, -1);
      const wtg_yL = smith.diskToWTG(WyL);

      // g = 1 çemberi kesişimleri: yB = 1 +/- j bB, burada bB = 2|Gamma| / sqrt(1 - |Gamma|^2)
      const bAbs = magG >= 0.999999 ? Infinity : (2 * magG) / Math.sqrt(Math.max(1e-15, 1 - magG * magG));

      const yB1 = { re: 1, im: bAbs };   // P3: 1 + j bB1
      const yB2 = { re: 1, im: -bAbs };  // P4: 1 - j bB2
      const WB1 = smith.normToDisk(yB1);
      const WB2 = smith.normToDisk(yB2);
      const wtg_B1 = smith.diskToWTG(WB1);
      const wtg_B2 = smith.diskToWTG(WB2);

      const d1 = smith.cwDistanceLambda(wtg_yL, wtg_B1);
      const d2 = smith.cwDistanceLambda(wtg_yL, wtg_B2);

      // Kısa-devre saplama: admitans grafiğinde P_sc (y -> inf, W = +1, WTG = 0.250) noktasından ys = -j bB noktasına saat yönü uzaklık
      const ys1 = { re: 0, im: -bAbs };
      const ys2 = { re: 0, im: bAbs };
      const Ws1 = smith.normToDisk(ys1);
      const Ws2 = smith.normToDisk(ys2);
      const wtg_s1 = smith.diskToWTG(Ws1);
      const wtg_s2 = smith.diskToWTG(Ws2);
      const wtg_Psc_admittance = 0.25;

      const ell1 = smith.cwDistanceLambda(wtg_Psc_admittance, wtg_s1);
      const ell2 = smith.cwDistanceLambda(wtg_Psc_admittance, wtg_s2);

      return {
        zL: zL,
        yL: yL,
        gammaZ: gammaZ,
        WyL: WyL,
        magG: magG,
        thetaG_deg: cx.argDeg(gammaZ),
        swr: swr,
        wtg_zL: smith.diskToWTG(gammaZ),
        wtg_yL: wtg_yL,
        bAbs: bAbs,
        yB1: yB1,
        yB2: yB2,
        WB1: WB1,
        WB2: WB2,
        wtg_B1: wtg_B1,
        wtg_B2: wtg_B2,
        d1: d1,
        d2: d2,
        ys1: ys1,
        ys2: ys2,
        Ws1: Ws1,
        Ws2: Ws2,
        wtg_s1: wtg_s1,
        wtg_s2: wtg_s2,
        ell1: ell1,
        ell2: ell2
      };
    }
  };

  // =========================================================================
  // İLETİM HATTI DAĞITILMIŞ PARAMETRE HESAPLAYICISI (Tablo 8-1)
  // =========================================================================
  function computeLineParameters(type, geom, medium) {
    // medium: { eps_r, mu_r, sigma_d, sigma_c, mu_rc, f_Hz }
    const eps = (medium.eps_r || 1) * EPS0;
    const mu = (medium.mu_r || 1) * MU0;
    const sigma_d = medium.sigma_d || 0;
    const sigma_c = medium.sigma_c || 5.8e7;
    const mu_c = (medium.mu_rc || 1) * MU0;
    const f = medium.f_Hz || 1e8;
    const omega = 2 * Math.PI * f;

    const delta = 1 / Math.sqrt(Math.PI * f * mu_c * sigma_c);
    const Rs = Math.sqrt((Math.PI * f * mu_c) / sigma_c);

    let R = 0;
    let L = 0;
    let G = 0;
    let C = 0;

    if (type === 'parallel-plate' || type === 'microstrip' || type === 'stripline') {
      const w = geom.w || 2e-3;
      const d = geom.d || 0.4e-3;
      if (type === 'microstrip') {
        // Yarı-TEM saçaklanma etkisi (Kısım 8-3.1): alanların bir kısmı havadadır (eps_eff < eps_r)
        const er = medium.eps_r || 1;
        const epsEff = 0.5 * (er + 1) + 0.5 * (er - 1) / Math.sqrt(1 + (12 * d) / w);
        const wEff = w + 1.25 * d;
        C = epsEff * EPS0 * (wEff / d);
        L = MU0 * (d / wEff);
        G = sigma_d * (wEff / d) * (epsEff / er);
        R = (2 / w) * Rs;
      } else {
        const factor = type === 'stripline' ? 2 : 1; // Üç-plakalı hattın öz empedansı şerit hattın yarısıdır
        C = factor * eps * (w / d);
        L = (mu / factor) * (d / w);
        G = factor * sigma_d * (w / d);
        R = ((2 / w) * Rs) / (type === 'stripline' ? 1.5 : 1);
      }
    } else if (type === 'two-wire') {
      const a = geom.a || 0.5e-3;
      const D = Math.max(2.05 * a, geom.D || 5e-3);
      const ac = Math.acosh(D / (2 * a));
      C = (Math.PI * eps) / ac;
      L = (mu / Math.PI) * ac;
      G = (Math.PI * sigma_d) / ac;
      R = Rs / (Math.PI * a);
    } else {
      // coaxial
      const a = geom.a || 0.5e-3;
      const b = Math.max(1.05 * a, geom.b || 2.0e-3);
      const lnb = Math.log(b / a);
      C = (2 * Math.PI * eps) / lnb;
      L = (mu / (2 * Math.PI)) * lnb;
      G = (2 * Math.PI * sigma_d) / lnb;
      R = (Rs / (2 * Math.PI)) * (1 / a + 1 / b);
    }

    const Z_series = { re: R, im: omega * L };
    const Y_shunt = { re: G, im: omega * C };
    const gamma = cx.sqrt(cx.mul(Z_series, Y_shunt));
    const Z0 = cx.sqrt(cx.div(Z_series, Y_shunt));
    const Z0_lossless = Math.sqrt(L / C);
    const up_lossless = 1 / Math.sqrt(L * C);
    const up = gamma.im > 0 ? omega / gamma.im : up_lossless;

    return {
      R: R,
      L: L,
      G: G,
      C: C,
      Rs: Rs,
      delta: delta,
      alpha: gamma.re,
      beta: gamma.im,
      gamma: gamma,
      Z0: Z0,
      Z0_lossless: Z0_lossless,
      up: up,
      up_lossless: up_lossless,
      LC: L * C,
      mu_eps: mu * eps
    };
  }

  // =========================================================================
  // KULLANICI GİRİŞ ÇÖZÜMLEYİCİSİ (Sayısal İfadeler + Fonksiyonlar)
  // =========================================================================
  function parseUserNumber(raw) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    if (typeof raw !== 'string') return NaN;
    let s = raw.trim().replace(/,/g, '.');
    if (!s) return NaN;
    s = s.replace(/×/g, '*').replace(/−/g, '-').replace(/÷/g, '/');
    s = s.replace(/\bpi\b/gi, '(Math.PI)').replace(/π/g, '(Math.PI)');
    s = s.replace(/\bsqrt\s*\(/gi, 'Math.sqrt(');
    s = s.replace(/\bln\s*\(/gi, 'Math.log(');
    s = s.replace(/\blog10\s*\(/gi, 'Math.log10(');
    s = s.replace(/\bacosh\s*\(/gi, 'Math.acosh(');
    s = s.replace(/\batanh\s*\(/gi, 'Math.atanh(');
    s = s.replace(/\btanh\s*\(/gi, 'Math.tanh(');
    s = s.replace(/\bcosh\s*\(/gi, 'Math.cosh(');
    s = s.replace(/\bsinh\s*\(/gi, 'Math.sinh(');
    s = s.replace(/\btand\s*\(([^)]+)\)/gi, 'Math.tan(($1)*Math.PI/180)');
    s = s.replace(/\bsind\s*\(([^)]+)\)/gi, 'Math.sin(($1)*Math.PI/180)');
    s = s.replace(/\bcosd\s*\(([^)]+)\)/gi, 'Math.cos(($1)*Math.PI/180)');
    s = s.replace(/\batand\s*\(([^)]+)\)/gi, '(Math.atan($1)*180/Math.PI)');
    s = s.replace(/\btan\s*\(/gi, 'Math.tan(');
    s = s.replace(/\bsin\s*\(/gi, 'Math.sin(');
    s = s.replace(/\bcos\s*\(/gi, 'Math.cos(');
    s = s.replace(/\batan\s*\(/gi, 'Math.atan(');
    s = s.replace(/\s+/g, '');
    s = s.replace(/10\^\(?([+-]?\d+(?:\.\d+)?)\)?/g, 'Math.pow(10,$1)');
    s = s.replace(/\^/g, '**');
    if (!/^[0-9+\-*/().eEMathPIpowsqrtlgacinhd,]+$/.test(s)) return NaN;
    try {
      // eslint-disable-next-line no-new-func
      const val = Function('"use strict"; return (' + s + ');')();
      return typeof val === 'number' && Number.isFinite(val) ? val : NaN;
    } catch (e) {
      return NaN;
    }
  }

  function checkNumeric(actualInput, expected, relTol, absTol, altExpectedList) {
    const actual = parseUserNumber(actualInput);
    if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
      return { ok: false, actual: actual, expected: expected, relError: Infinity };
    }
    const tol = typeof relTol === 'number' ? relTol : 0.025;
    const aTol = typeof absTol === 'number' ? absTol : 1e-6;
    const candidates = [expected].concat(Array.isArray(altExpectedList) ? altExpectedList : []);

    let bestErr = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const target = candidates[i];
      if (!Number.isFinite(target)) continue;
      if (Math.abs(target) < 1e-12) {
        const diff = Math.abs(actual - target);
        if (diff <= aTol) {
          return { ok: true, actual: actual, expected: expected, relError: 0 };
        }
      } else {
        const relError = Math.abs(actual - target) / Math.abs(target);
        const absDiff = Math.abs(actual - target);
        if (relError < bestErr) bestErr = relError;
        if (relError <= tol || absDiff <= aTol) {
          return { ok: true, actual: actual, expected: expected, relError: relError };
        }
      }
    }
    return {
      ok: false,
      actual: actual,
      expected: expected,
      relError: bestErr
    };
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // =========================================================================
  // BÖLÜM 8 İÇİNDEKİ TÜM 11 ÇÖZÜMLÜ ÖRNEK (Örnek 8-1 → Örnek 8-11)
  // (Alıştırmalar, tekrar soruları ve bölüm sonu problemleri KESİNLİKLE dahil değildir)
  // =========================================================================
  const examples = {
    // -----------------------------------------------------------------------
    // ÖRNEK 8-1 (PDF s. 350): Şerit Hat Tasarımı (50 Ω ve 75 Ω)
    // -----------------------------------------------------------------------
    '8-1': {
      id: '8-1',
      title: 'Kayıpsız Şerit Hattın Boyutlandırılması (w, L, C ve Faz Hızı)',
      section: '8-4',
      originalParams: function () {
        return {
          d_mm: 0.4,
          eps_r: 2.25,
          Z0_1: 50,
          Z0_2: 75,
          isOriginal: true
        };
      },
      generateVariation: function () {
        return {
          d_mm: pickRandom([0.4, 0.5, 0.6, 0.8, 1.0, 1.2]),
          eps_r: pickRandom([2.25, 2.56, 4.0, 6.25, 9.0]),
          Z0_1: pickRandom([50, 60]),
          Z0_2: pickRandom([75, 90, 100]),
          isOriginal: false
        };
      },
      compute: function (p) {
        const d = p.d_mm * 1e-3;
        const sqrtEr = Math.sqrt(p.eps_r);
        // Kitap a şıkkında eta_0 = 377 kullanarak 2.01e-3 -> 2 mm yuvarlıyor
        const w_exact_m = (d * ETA0) / (p.Z0_1 * sqrtEr);
        const w_book_mm = p.isOriginal ? 2.0 : w_exact_m * 1e3;
        const w_m_used = p.isOriginal ? 2.0e-3 : w_exact_m;

        const L_H_m = MU0 * (d / w_m_used);
        const L_uH_m = L_H_m * 1e6; // 0.2513 uH/m
        const C_F_m = EPS0 * p.eps_r * (w_m_used / d);
        const C_pF_m = C_F_m * 1e12; // 99.47 pF/m

        const up = C0 / sqrtEr;

        const ratioZ = p.Z0_1 / p.Z0_2;
        const w2_mm = w_book_mm * ratioZ; // 1.333 mm
        const L2_uH_m = L_uH_m / ratioZ;  // 0.377 uH/m
        const C2_pF_m = C_pF_m * ratioZ;  // 66.3 pF/m (kitap 1.33/2 * 99.5 = 66.17 -> 66.2)
        const up2 = up;

        return {
          d: d,
          sqrtEr: sqrtEr,
          w_mm: w_book_mm,
          w_exact_mm: w_exact_m * 1e3,
          L_H_m: L_H_m,
          L_uH_m: L_uH_m,
          L_exact_uH_m: (MU0 * d / w_exact_m) * 1e6,
          C_F_m: C_F_m,
          C_pF_m: C_pF_m,
          C_exact_pF_m: (EPS0 * p.eps_r * w_exact_m / d) * 1e12,
          up: up,
          up_e8: up / 1e8,
          w2_mm: w2_mm,
          w2_exact_mm: w_exact_m * 1e3 * ratioZ,
          L2_uH_m: L2_uH_m,
          C2_pF_m: p.isOriginal ? 66.2 : C2_pF_m,
          C2_exact_pF_m: C2_pF_m,
          up2_e8: up2 / 1e8
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-2 (PDF s. 351–352): Güç Bağıntılarından Zayıflama Sabiti
    // -----------------------------------------------------------------------
    '8-2': {
      id: '8-2',
      title: 'Güç Kaybı Bağıntısından Zayıflama Sabiti α Türetimi ve Özelleştirmeler',
      section: '8-4.1',
      originalParams: function () {
        // Sembolik türetim örneği + somut sayısal pekiştirme için referans düşük-kayıplı hat değerleri
        return {
          R: 0.5,       // Ohm/m
          L_uH: 0.25,   // uH/m
          G_uS: 100,    // uS/m
          C_pF: 100,    // pF/m
          isOriginal: true
        };
      },
      generateVariation: function () {
        return {
          R: pickRandom([0.2, 0.4, 0.5, 0.8, 1.0]),
          L_uH: pickRandom([0.25, 0.36, 0.50]),
          G_uS: pickRandom([50, 100, 200, 400]),
          C_pF: pickRandom([64, 100]),
          isOriginal: false
        };
      },
      compute: function (p) {
        const L = p.L_uH * 1e-6;
        const C = p.C_pF * 1e-12;
        const G = p.G_uS * 1e-6;
        const R0 = Math.sqrt(L / C);
        const alpha_cond = 0.5 * (p.R / R0);
        const alpha_diel = 0.5 * (G * R0);
        const alpha_lowloss = alpha_cond + alpha_diel; // Np/m
        // Bozulmasız olması için gereken G_dist = R * C / L
        const G_dist = (p.R * C) / L;
        const alpha_dist = p.R * Math.sqrt(C / L);
        return {
          L: L,
          C: C,
          G: G,
          R0: R0,
          alpha_cond: alpha_cond,
          alpha_diel: alpha_diel,
          alpha_lowloss: alpha_lowloss,
          alpha_dB_m: alpha_lowloss * 8.68589,
          G_dist_uS: G_dist * 1e6,
          alpha_dist: alpha_dist
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-3 (PDF s. 357–359): Uyumlu Sonlu İletim Hattında Anlık İfadeler ve Güç
    // -----------------------------------------------------------------------
    '8-3': {
      id: '8-3',
      title: 'Uyumlu Yüklü Sonlu İletim Hattında Gerilim, Akım ve İletilen Güç',
      section: '8-5.2',
      originalParams: function () {
        return {
          Vg: 0.3,
          omega_pi_e8: 2, // omega = 2 * pi * 10^8 rad/s
          Rg: 1,
          R0: 50,
          ell: 4,
          up_e8: 2.5,
          isOriginal: true
        };
      },
      generateVariation: function () {
        return {
          Vg: pickRandom([0.3, 0.5, 1.0, 1.2, 2.0]),
          omega_pi_e8: pickRandom([1, 2, 4, 5]),
          Rg: pickRandom([1, 2, 5, 10]),
          R0: pickRandom([50, 75, 100]),
          ell: pickRandom([2, 3, 4, 5, 6]),
          up_e8: pickRandom([2.0, 2.5, 3.0]),
          isOriginal: false
        };
      },
      compute: function (p) {
        const omega = p.omega_pi_e8 * Math.PI * 1e8;
        const up = p.up_e8 * 1e8;
        const Zi = p.R0; // Uyumlu yük: ZL = R0 => Zi = R0
        const Vi = (Zi / (p.Rg + Zi)) * p.Vg;
        const Ii = p.Vg / (p.Rg + Zi);
        const Ii_mA = Ii * 1e3;
        const beta_over_pi = p.omega_pi_e8 / p.up_e8; // 0.8 (yani beta = 0.8*pi)
        const beta = beta_over_pi * Math.PI;
        const phase_load_over_pi = beta_over_pi * p.ell; // 3.2 (yani 3.2*pi)
        const phase_load_rad = beta * p.ell;
        const Pav_W = 0.5 * Vi * Ii;
        const Pav_mW = Pav_W * 1e3;
        const Pav_book_mW = p.isOriginal ? 0.87 : Pav_mW;

        return {
          omega: omega,
          up: up,
          Zi: Zi,
          Vi: Vi,
          Ii: Ii,
          Ii_book: p.isOriginal ? 0.0059 : Ii,
          Ii_mA: Ii_mA,
          beta_over_pi: beta_over_pi,
          beta: beta,
          phase_load_over_pi: phase_load_over_pi,
          phase_load_rad: phase_load_rad,
          Pav_W: Pav_W,
          Pav_mW: Pav_mW,
          Pav_book_mW: Pav_book_mW
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-4 (PDF s. 359–360): Açık ve Kısa Devre Giriş Ölçümlerinden Z0 ve γ
    // -----------------------------------------------------------------------
    '8-4': {
      id: '8-4',
      title: 'Açık/Kısa Devre Giriş Ölçümlerinden Z₀ ve γ Bulunması',
      section: '8-5.2',
      originalParams: function () {
        return {
          ell1: 1.5,
          Xio: -54.6, // Zio = -j 54.6 Ohm
          Xis: 103.0, // Zis = +j 103 Ohm
          isOriginal: true
        };
      },
      generateVariation: function () {
        const Z0_target = pickRandom([50, 60, 75, 100]);
        const lam = pickRandom([8, 10, 12, 16]);
        const ell1 = roundTo(lam * pickRandom([0.12, 0.14, 0.15, 0.16, 0.18]), 2);
        const beta = (2 * Math.PI) / lam;
        const tanBL = Math.tan(beta * ell1);
        const Xis = roundTo(Z0_target * tanBL, 1);
        const Xio = roundTo(-Z0_target / tanBL, 1);
        return {
          ell1: ell1,
          Xio: Xio,
          Xis: Xis,
          isOriginal: false
        };
      },
      compute: function (p) {
        // Zio * Zis = (-j |Xio|)(+j Xis) = |Xio| * Xis
        const Z0 = Math.sqrt(Math.abs(p.Xio) * p.Xis);
        const ratio = Math.sqrt(p.Xis / Math.abs(p.Xio));
        const beta = Math.atan(ratio) / p.ell1;
        const ell2 = 2 * p.ell1;
        const beta_ell2_rad = beta * ell2;
        const beta_ell2_deg = beta_ell2_rad * RAD2DEG;
        const Xis2 = Z0 * Math.tan(beta_ell2_rad);
        const Xis2_book = p.isOriginal ? -231 : Xis2;
        const lambda = (2 * Math.PI) / beta;
        const ell_oc_min = lambda / 4;
        const ell_oc_step = lambda / 2;

        return {
          Z0: Z0,
          Z0_book: p.isOriginal ? 75 : Z0,
          ratio: ratio,
          beta: beta,
          beta_book: p.isOriginal ? 0.628 : beta,
          ell2: ell2,
          beta_ell2_rad: beta_ell2_rad,
          beta_ell2_deg: beta_ell2_deg,
          Xis2: Xis2,
          Xis2_book: Xis2_book,
          lambda: lambda,
          lambda_book: p.isOriginal ? 10 : lambda,
          ell_oc_min: p.isOriginal ? 2.5 : ell_oc_min,
          ell_oc_step: p.isOriginal ? 5.0 : ell_oc_step
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-5 (PDF s. 362–363): Duran-Dalga Ölçümlerinden Bilinmeyen Yük ZL
    // -----------------------------------------------------------------------
    '8-5': {
      id: '8-5',
      title: 'Duran-Dalga Oranı (SWR) ve Minimum Konumundan Bilinmeyen Yük Empedansı',
      section: '8-5.3',
      originalParams: function () {
        return {
          R0: 50,
          S: 3.0,
          min_sep_cm: 20,
          zm_cm: 5,
          isOriginal: true
        };
      },
      generateVariation: function () {
        const min_sep_cm = pickRandom([15, 20, 25, 30, 40]);
        const zm_cm = pickRandom([
          roundTo(min_sep_cm * 0.25, 2),
          roundTo(min_sep_cm * 0.5, 2),
          roundTo(min_sep_cm * 0.75, 2),
          roundTo(min_sep_cm * 0.2, 2)
        ]);
        return {
          R0: pickRandom([50, 75, 100]),
          S: pickRandom([2.0, 2.5, 3.0, 4.0, 5.0]),
          min_sep_cm: min_sep_cm,
          zm_cm: zm_cm,
          isOriginal: false
        };
      },
      compute: function (p) {
        const lambda_m = 2 * (p.min_sep_cm / 100);
        const beta = (2 * Math.PI) / lambda_m;
        const magG = (p.S - 1) / (p.S + 1);
        const zm_m = p.zm_cm / 100;
        let thetaG_rad = 2 * beta * zm_m - Math.PI;
        while (thetaG_rad <= -Math.PI) thetaG_rad += 2 * Math.PI;
        while (thetaG_rad > Math.PI) thetaG_rad -= 2 * Math.PI;
        const thetaG_deg = thetaG_rad * RAD2DEG;
        const Gamma = cx.fromPolar(magG, thetaG_rad);
        const zL = smith.diskToNorm(Gamma);
        const ZL = cx.scale(zL, p.R0);

        return {
          lambda_m: lambda_m,
          beta: beta,
          beta_over_pi: beta / Math.PI,
          magG: magG,
          zm_m: zm_m,
          thetaG_rad: thetaG_rad,
          thetaG_deg: thetaG_deg,
          Gamma: Gamma,
          ZL: ZL,
          RL: ZL.re,
          XL: ZL.im
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-6 (PDF s. 364–365): Uyumsuz Yüklü Hava Dielektrikli Sonlu Hat Analizi
    // -----------------------------------------------------------------------
    '8-6': {
      id: '8-6',
      title: 'Uyumsuz Yüklü Sonlu İletim Hattında V(z), Vi, VL, SWR ve İletilen Güç',
      section: '8-5.3',
      originalParams: function () {
        return {
          Vg: 10,
          Zg: 50,
          f_MHz: 100,
          ell: 3.6,
          RL: 25,
          XL: 25,
          R0: 50,
          isOriginal: true
        };
      },
      generateVariation: function () {
        const R0 = pickRandom([50, 75]);
        return {
          Vg: pickRandom([10, 12, 20, 24]),
          Zg: R0, // Kaynak uyumlu (Gamma_g = 0) — örnek 8-6 yapısı
          f_MHz: pickRandom([100, 150, 200, 300]),
          ell: pickRandom([1.8, 2.4, 3.6, 4.2]),
          RL: pickRandom([25, 30, 40, 75, 100]),
          XL: pickRandom([-30, -25, 25, 35, 50]),
          R0: R0,
          isOriginal: false
        };
      },
      compute: function (p) {
        const f = p.f_MHz * 1e6;
        const omega = 2 * Math.PI * f;
        const beta = omega / C0;
        const beta_ell = beta * p.ell;
        const ZL = { re: p.RL, im: p.XL };
        const Gamma = cx.div(cx.sub(ZL, { re: p.R0, im: 0 }), cx.add(ZL, { re: p.R0, im: 0 }));
        const magG = cx.abs(Gamma);
        const thetaG_deg = cx.argDeg(Gamma);
        const thetaG_rad = cx.arg(Gamma);
        const V0_plus = p.Vg / 2; // Zg = R0 olduğundan gelen dalga genliği Vg / 2

        // V(z) = (Vg/2) * e^{-j beta z} * [1 + Gamma * e^{-j 2 beta (ell - z)}]
        function V_at(z) {
          const fwd = cx.fromPolar(V0_plus, -beta * z);
          const reflFactor = cx.add(
            { re: 1, im: 0 },
            cx.mul(Gamma, cx.fromPolar(1, -2 * beta * (p.ell - z)))
          );
          return cx.mul(fwd, reflFactor);
        }

        const Vi = V_at(0);
        const VL = V_at(p.ell);
        const S = (1 + magG) / (1 - magG);
        const IL_mag = cx.abs(VL) / cx.abs(ZL);
        const Pav = 0.5 * IL_mag * IL_mag * p.RL;

        return {
          f: f,
          omega: omega,
          lambda: C0 / f,
          beta: beta,
          beta_ell: beta_ell,
          ZL: ZL,
          ZL_mag: cx.abs(ZL),
          ZL_deg: cx.argDeg(ZL),
          Gamma: Gamma,
          magG: magG,
          thetaG_deg: thetaG_deg,
          thetaG_rad: thetaG_rad,
          V0_plus: V0_plus,
          Vi: Vi,
          Vi_mag: cx.abs(Vi),
          Vi_deg: cx.argDeg(Vi),
          Vi_deg_book: p.isOriginal ? -8.43 : cx.argDeg(Vi),
          VL: VL,
          VL_mag: cx.abs(VL),
          VL_deg: cx.argDeg(VL),
          S: S,
          Pav: Pav
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-7 (PDF s. 370–371): Smith Grafiğinde Kısa-Devre Hattın Giriş Empedansı
    // -----------------------------------------------------------------------
    '8-7': {
      id: '8-7',
      title: 'Smith Grafiği ile Kısa-Devre Hattın Giriş Empedansının Bulunması',
      section: '8-6',
      originalParams: function () {
        return {
          len_lambda: 0.1,
          R0: 50,
          isOriginal: true
        };
      },
      generateVariation: function () {
        return {
          len_lambda: pickRandom([0.08, 0.1, 0.125, 0.15, 0.2, 0.3, 0.35, 0.4]),
          R0: pickRandom([50, 75, 100]),
          isOriginal: false
        };
      },
      compute: function (p) {
        const beta_ell_rad = 2 * Math.PI * p.len_lambda;
        const beta_ell_deg = 360 * p.len_lambda;
        const xi = Math.tan(beta_ell_rad);
        const xi_book = p.isOriginal ? 0.725 : xi;
        const Xi = p.R0 * xi;
        const Xi_book = p.isOriginal ? 36.3 : Xi;
        const wtg_P1 = p.len_lambda % 0.5;
        const W_P1 = cx.fromPolarDeg(1, smith.wtgToAngleDeg(wtg_P1));

        return {
          beta_ell_rad: beta_ell_rad,
          beta_ell_deg: beta_ell_deg,
          xi: xi,
          xi_book: xi_book,
          Xi: Xi,
          Xi_book: Xi_book,
          wtg_P1: wtg_P1,
          W_P1: W_P1
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-8 (PDF s. 372–373): Smith Grafiği ile Γ, SWR, Zi ve Vmax Konumu
    // -----------------------------------------------------------------------
    '8-8': {
      id: '8-8',
      title: 'Smith Grafiğinde Γ, Duran-Dalga Oranı, Giriş Empedansı ve Vmax Konumu',
      section: '8-6',
      originalParams: function () {
        return {
          len_lambda: 0.434,
          R0: 100,
          RL: 260,
          XL: 180,
          isOriginal: true
        };
      },
      generateVariation: function () {
        const R0 = pickRandom([50, 75, 100]);
        const zPair = pickRandom([
          [2.0, 1.0],
          [1.8, -1.2],
          [2.6, 1.8],
          [0.5, 0.8],
          [1.5, 1.5],
          [0.6, -0.8]
        ]);
        return {
          len_lambda: pickRandom([0.18, 0.28, 0.35, 0.434]),
          R0: R0,
          RL: roundTo(zPair[0] * R0, 1),
          XL: roundTo(zPair[1] * R0, 1),
          isOriginal: false
        };
      },
      compute: function (p) {
        const zL = { re: p.RL / p.R0, im: p.XL / p.R0 };
        const Gamma = smith.normToDisk(zL);
        const magG = cx.abs(Gamma);
        const thetaG_deg = cx.argDeg(Gamma);
        const wtg_P2 = smith.diskToWTG(Gamma);
        const S = (1 + magG) / (1 - magG);

        const Gamma_i = smith.rotateTowardGenerator(Gamma, p.len_lambda);
        const wtg_P3 = (wtg_P2 + p.len_lambda) % 0.5;
        const zi = smith.diskToNorm(Gamma_i);
        const Zi = cx.scale(zi, p.R0);

        // Pozitif reel eksen PM noktası WTG = 0.250'dedir
        const d_vmax_lambda = smith.cwDistanceLambda(wtg_P2, 0.25);

        return {
          zL: zL,
          Gamma: Gamma,
          magG: magG,
          magG_book: p.isOriginal ? 0.60 : magG,
          thetaG_deg: thetaG_deg,
          thetaG_deg_book: p.isOriginal ? 21.6 : thetaG_deg,
          wtg_P2: wtg_P2,
          wtg_P2_book: p.isOriginal ? 0.220 : wtg_P2,
          S: S,
          S_book: p.isOriginal ? 4.0 : S,
          Gamma_i: Gamma_i,
          wtg_P3: wtg_P3,
          wtg_P3_book: p.isOriginal ? 0.154 : wtg_P3,
          zi: zi,
          Zi: Zi,
          Ri_book: p.isOriginal ? 69 : Zi.re,
          Xi_book: p.isOriginal ? 120 : Zi.im,
          d_vmax_lambda: d_vmax_lambda,
          d_vmax_book: p.isOriginal ? 0.030 : d_vmax_lambda
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-9 (PDF s. 375–376): Smith Grafiği ile Empedanstan Admitans Bulma
    // -----------------------------------------------------------------------
    '8-9': {
      id: '8-9',
      title: 'Smith Grafiğinde Çap Karşısı Nokta ile Empedanstan Admitans Bulunması',
      section: '8-6.1',
      originalParams: function () {
        return {
          R: 95,
          X: 20,
          R0_norm: 50,
          isOriginal: true
        };
      },
      generateVariation: function () {
        const R0_norm = 50;
        const pair = pickRandom([
          [100, 50],
          [75, -50],
          [60, 80],
          [40, -30],
          [125, 75]
        ]);
        return {
          R: pair[0],
          X: pair[1],
          R0_norm: R0_norm,
          isOriginal: false
        };
      },
      compute: function (p) {
        const Z = { re: p.R, im: p.X };
        const z = cx.scale(Z, 1 / p.R0_norm);
        const W_P1 = smith.normToDisk(z);
        const W_P2 = cx.scale(W_P1, -1); // Çap karşısı
        const y = cx.inv(z);
        const Y_S = cx.scale(y, 1 / p.R0_norm);
        const Y_mS = cx.scale(Y_S, 1e3);

        return {
          Z: Z,
          z: z,
          W_P1: W_P1,
          W_P2: W_P2,
          y: y,
          g_book: p.isOriginal ? 0.5 : y.re,
          b_book: p.isOriginal ? -0.1 : y.im,
          Y_mS: Y_mS,
          G_mS_book: p.isOriginal ? 10 : Y_mS.re,
          B_mS_book: p.isOriginal ? -2 : Y_mS.im
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-10 (PDF s. 376–377): Açık-Devre Hattın Giriş Admitansı
    // -----------------------------------------------------------------------
    '8-10': {
      id: '8-10',
      title: 'Smith Grafiği ile Açık-Devre Hattın Giriş Admitansının Bulunması',
      section: '8-6.1',
      originalParams: function () {
        return {
          len_lambda: 0.04,
          R0: 300,
          isOriginal: true
        };
      },
      generateVariation: function () {
        return {
          len_lambda: pickRandom([0.04, 0.06, 0.08, 0.10, 0.125, 0.15, 0.20]),
          R0: pickRandom([50, 75, 150, 300]),
          isOriginal: false
        };
      },
      compute: function (p) {
        const wtg_Poc = 0.25;
        const wtg_P3 = (wtg_Poc + p.len_lambda) % 0.5; // 0.29
        const wtg_P3_prime = (wtg_P3 + 0.25) % 0.5;   // 0.04
        const beta_ell_rad = 2 * Math.PI * p.len_lambda;
        const bi = Math.tan(beta_ell_rad); // y_i = +j tan(beta*ell)
        const bi_book = p.isOriginal ? 0.26 : bi;
        const Bi_mS = (bi / p.R0) * 1e3;
        const Bi_mS_book = p.isOriginal ? 0.87 : Bi_mS;

        const W_P3 = cx.fromPolarDeg(1, smith.wtgToAngleDeg(wtg_P3));
        const W_P3_prime = cx.scale(W_P3, -1);

        return {
          wtg_Poc: wtg_Poc,
          wtg_P3: wtg_P3,
          wtg_P3_prime: wtg_P3_prime,
          W_P3: W_P3,
          W_P3_prime: W_P3_prime,
          bi: bi,
          bi_book: bi_book,
          Bi_mS: Bi_mS,
          Bi_mS_book: Bi_mS_book
        };
      }
    },

    // -----------------------------------------------------------------------
    // ÖRNEK 8-11 (PDF s. 379–380): Tek-Saplama ile Empedans Uyumlama
    // -----------------------------------------------------------------------
    '8-11': {
      id: '8-11',
      title: 'Kısa-Devre Tek-Saplama ile Empedans Uyumlama (Konum d ve Uzunluk ℓ)',
      section: '8-7',
      originalParams: function () {
        return {
          R0: 50,
          RL: 35,
          XL: -47.5,
          isOriginal: true
        };
      },
      generateVariation: function () {
        const R0 = pickRandom([50, 75, 100]);
        const zPair = pickRandom([
          [0.70, -0.95],
          [0.50, 0.50],
          [1.40, 0.80],
          [0.60, -0.80],
          [2.00, -1.00],
          [0.40, 0.60]
        ]);
        return {
          R0: R0,
          RL: roundTo(zPair[0] * R0, 2),
          XL: roundTo(zPair[1] * R0, 2),
          isOriginal: false
        };
      },
      compute: function (p) {
        const ZL = { re: p.RL, im: p.XL };
        const sol = smith.solveSingleStubShort(p.R0, ZL);
        return Object.assign({}, sol, {
          ZL: ZL,
          wtg_yL_book: p.isOriginal ? 0.109 : sol.wtg_yL,
          bAbs_book: p.isOriginal ? 1.2 : sol.bAbs,
          wtg_B1_book: p.isOriginal ? 0.168 : sol.wtg_B1,
          wtg_B2_book: p.isOriginal ? 0.332 : sol.wtg_B2,
          d1_book: p.isOriginal ? 0.059 : sol.d1,
          d2_book: p.isOriginal ? 0.223 : sol.d2,
          wtg_s1_book: p.isOriginal ? 0.361 : sol.wtg_s1,
          wtg_s2_book: p.isOriginal ? 0.139 : sol.wtg_s2,
          ell1_book: p.isOriginal ? 0.111 : sol.ell1,
          ell2_book: p.isOriginal ? 0.389 : sol.ell2
        });
      }
    }
  };

  const api = {
    constants: { C0: C0, MU0: MU0, EPS0: EPS0, ETA0: ETA0, RAD2DEG: RAD2DEG, DEG2RAD: DEG2RAD },
    cx: cx,
    smith: smith,
    computeLineParameters: computeLineParameters,
    roundTo: roundTo,
    formatSmart: formatSmart,
    formatTexSci: formatTexSci,
    parseUserNumber: parseUserNumber,
    checkNumeric: checkNumeric,
    pickRandom: pickRandom,
    examples: examples
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.EM8Math = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
