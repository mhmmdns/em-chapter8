(function (global) {
  'use strict';

  const M = global.EM8Math;
  const cx = M.cx;

  function fmt(v, sig) {
    return M.formatSmart(v, sig || 4);
  }

  // =========================================================================
  // BÖLÜM 8 İÇİNDEKİ TÜM 11 ÇÖZÜMLÜ ÖRNEK (Örnek 8-1 → Örnek 8-11)
  // Kısıt: Alıştırmalar, tekrar soruları ve bölüm sonu problemleri DAHİL DEĞİLDİR.
  // =========================================================================
  const examples = [
    // =========================================================================
    // ÖRNEK 8-1 (PDF s. 350)
    // =========================================================================
    {
      id: '8-1',
      code: 'Örnek 8-1',
      title: 'Kayıpsız Şerit Hattın Boyutlandırılması (w, L, C ve Faz Hızı)',
      section: '8-4',
      pdfPage: 's. 350',
      visualType: 'companion',
      tags: ['Şerit Hat', 'Öz Empedans', 'Faz Hızı'],
      strategy: '1) Paralel-plaka yaklaştırmasıyla $Z_0 = \\sqrt{L/C} = (d/w)\\sqrt{\\mu/\\epsilon}$ bağıntısından $w$ genişliğini çek. 2) Eş. (8-18) ve (8-17) ile $L = \\mu d/w$ ve $C = \\epsilon w/d$ değerlerini hesapla. 3) $u_p = c/\\sqrt{\\epsilon_r}$ faz hızını bul. 4) $Z_0$ ile $w$ ters orantılı olduğundan $Z\'_0$ için oranlama yap ($u_p$ yalnızca ortama bağlı olduğu için değişmez!).',
      statement: function (p) {
        return `
          <p>Kayıpları ve saçaklanma etkisini ihmal ederek ve bir şerit hattın alttaş kalınlığının <strong>$${p.d_mm}\\text{ (mm)}$</strong> ve dielektrik sabitinin <strong>$${p.eps_r}$</strong> olduğunu kabul ederek:</p>
          <ol type="a">
            <li>Şerit hattın <strong>$${p.Z0_1}\\;(\\Omega)$</strong> öz empedansa sahip olması için gereken metal şerit genişliği $w$'yu belirleyiniz.</li>
            <li>Hattın birim uzunluk başına $L$ ve $C$'sini bulunuz.</li>
            <li>Hattaki faz yayılma hızı $u_p$'yi hesaplayınız.</li>
            <li>(a), (b) ve (c) şıklarını <strong>$${p.Z0_2}\\;(\\Omega)$</strong> öz empedans için tekrar çözünüz.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a) ' + p.Z0_1 + ' Ω İçin Şerit Genişliği w',
            prompt: 'Kayıpsız paralel-plaka bağıntısı $Z_0 = \\sqrt{L/C} = \\dfrac{d}{w}\\sqrt{\\dfrac{\\mu}{\\epsilon}} = \\dfrac{d}{w}\\dfrac{\\eta_0}{\\sqrt{\\epsilon_r}}$ formülünden $w$ şerit genişliğini milimetre (mm) cinsinden bulunuz.',
            fields: [
              {
                key: 'w_mm',
                label: 'Şerit genişliği $w$',
                unit: 'mm',
                expected: r.w_mm,
                altExpected: [r.w_exact_mm],
                relTol: 0.03
              }
            ],
            hint: '$\\eta_0 = \\sqrt{\\mu_0/\\epsilon_0} \\approx 377\\;\\Omega$ ve $\\sqrt{\\epsilon_r} = \\sqrt{' + p.eps_r + '} = ' + fmt(r.sqrtEr, 3) + '$ kullanarak $w = \\dfrac{d \\cdot \\eta_0}{Z_0\\sqrt{\\epsilon_r}}$ hesaplayın.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $w = ${fmt(r.w_mm, 3)}\\text{ mm}$ ($${fmt(r.w_mm * 1e-3, 3)}\\text{ m}$)</div>
              <div>1. Eş. (8-17), (8-18) ve (8-43)'ü birleştirirsek kayıpsız paralel-plaka öz empedansı:</div>
              <div>$$Z_0 = \\sqrt{\\frac{L}{C}} = \\frac{d}{w}\\sqrt{\\frac{\\mu_0}{\\epsilon_0 \\epsilon_r}} = \\frac{d}{w}\\frac{\\eta_0}{\\sqrt{\\epsilon_r}}$$</div>
              <div>2. Buradan $w$ çekilirse ($\\eta_0 \\approx 377\\;\\Omega$):</div>
              <div>$$w = \\frac{d}{Z_0}\\frac{\\eta_0}{\\sqrt{\\epsilon_r}} = \\frac{${p.d_mm}\\times 10^{-3} \\times 377}{${p.Z0_1}\\sqrt{${p.eps_r}}} = ${fmt(r.w_mm * 1e-3, 3)}\\text{ m} = ${fmt(r.w_mm, 3)}\\text{ mm}$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(b) Birim Uzunluk Başına Endüktans L ve Kapasitans C',
            prompt: 'Bulduğunuz $w$ genişliği ile Eş. (8-18) ve (8-17)\'den hattın $L$ ($\\mu\\text{H/m}$) ve $C$ ($\\text{pF/m}$) değerlerini hesaplayınız.',
            fields: [
              {
                key: 'L_uH',
                label: 'Endüktans $L$',
                unit: 'μH/m',
                expected: M.roundTo(r.L_uH_m, 3),
                altExpected: [r.L_exact_uH_m],
                relTol: 0.03
              },
              {
                key: 'C_pF',
                label: 'Kapasitans $C$',
                unit: 'pF/m',
                expected: M.roundTo(r.C_pF_m, 1),
                altExpected: [r.C_exact_pF_m],
                relTol: 0.03
              }
            ],
            hint: '$\\mu_0 = 4\\pi\\times 10^{-7}\\text{ H/m}$ ve $\\epsilon_0 = \\dfrac{10^{-9}}{36\\pi}\\text{ F/m}$ sabitleriyle $L = \\mu_0\\dfrac{d}{w}$ ve $C = \\epsilon_0\\epsilon_r\\dfrac{w}{d}$ yazınız ($1\\;\\mu\\text{H}=10^{-6}\\text{ H}, 1\\;\\text{pF}=10^{-12}\\text{ F}$).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $L = ${fmt(r.L_uH_m, 3)}\\;\\mu\\text{H/m}$, &nbsp; $C = ${fmt(r.C_pF_m, 3)}\\text{ pF/m}$</div>
              <div>1. Birim uzunluk endüktansı (Eş. 8-18):</div>
              <div>$$L = \\mu_0\\frac{d}{w} = 4\\pi\\times 10^{-7}\\times\\frac{${p.d_mm}}{${fmt(r.w_mm, 3)}} = ${fmt(r.L_H_m, 3)}\\text{ H/m} = ${fmt(r.L_uH_m, 3)}\\;\\mu\\text{H/m}$$</div>
              <div>2. Birim uzunluk kapasitansı (Eş. 8-17):</div>
              <div>$$C = \\epsilon_0\\epsilon_r\\frac{w}{d} = \\frac{10^{-9}}{36\\pi}\\times ${p.eps_r}\\times\\frac{${fmt(r.w_mm, 3)}}{${p.d_mm}} = ${fmt(r.C_pF_m, 3)}\\text{ pF/m}$$</div>
              <div><em>Sağlama:</em> $\\sqrt{L/C} = \\sqrt{(${fmt(r.L_uH_m, 3)}\\times 10^{-6})/(${fmt(r.C_pF_m, 3)}\\times 10^{-12})} \\approx ${p.Z0_1}\\;\\Omega$!</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(c) Hattaki Dalga Faz Hızı u_p',
            prompt: 'Hattaki TEM dalganın faz hızını ($\\times 10^8\\text{ m/s}$ biriminde katsayı olarak, örn. $2\\times 10^8$ için `2`) giriniz.',
            fields: [
              {
                key: 'up_e8',
                label: 'Faz hızı $u_p$',
                unit: '× 10⁸ m/s',
                expected: M.roundTo(r.up_e8, 3),
                relTol: 0.025
              }
            ],
            hint: '$LC = \\mu\\epsilon$ evrensel yasası sayesinde $u_p = \\dfrac{1}{\\sqrt{LC}} = \\dfrac{c}{\\sqrt{\\epsilon_r}}$ doğrudan dielektrik sabitinden bulunur!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $u_p = ${fmt(r.up_e8, 3)} \\times 10^8\\text{ m/s}$</div>
              <div>Eş. (8-16) ve (8-42) gereği faz hızı geometriden ($w$ ve $d$'den) bağımsızdır, yalnızca alttaş ortamına bağlıdır:</div>
              <div>$$u_p = \\frac{1}{\\sqrt{LC}} = \\frac{1}{\\sqrt{\\mu\\epsilon}} = \\frac{c}{\\sqrt{\\epsilon_r}} = \\frac{3\\times 10^8}{\\sqrt{${p.eps_r}}} = ${fmt(r.up_e8, 3)}\\times 10^8\\text{ m/s}$$</div>
            `
          },
          {
            id: 's4',
            type: 'numeric',
            title: '(d) Z\'₀ = ' + p.Z0_2 + ' Ω İçin Yeni w\', L\', C\' ve u\'_p',
            prompt: 'Öz empedans $Z\'_0 = ' + p.Z0_2 + '\\;\\Omega$ yapıldığında yeni şerit genişliği $w\'$, endüktans $L\'$, kapasitans $C\'$ ve faz hızı $u\'_p$ değerlerini bulunuz.',
            fields: [
              {
                key: 'w2_mm',
                label: 'Yeni genişlik $w\'$',
                unit: 'mm',
                expected: M.roundTo(r.w2_mm, 2),
                altExpected: [r.w2_exact_mm],
                relTol: 0.03
              },
              {
                key: 'L2_uH',
                label: 'Yeni endüktans $L\'$',
                unit: 'μH/m',
                expected: M.roundTo(r.L2_uH_m, 3),
                relTol: 0.03
              },
              {
                key: 'C2_pF',
                label: 'Yeni kapasitans $C\'$',
                unit: 'pF/m',
                expected: M.roundTo(r.C2_pF_m, 1),
                altExpected: [r.C2_exact_pF_m],
                relTol: 0.03
              },
              {
                key: 'up2_e8',
                label: 'Yeni faz hızı $u\'_p$',
                unit: '× 10⁸ m/s',
                expected: M.roundTo(r.up2_e8, 3),
                relTol: 0.025
              }
            ],
            hint: '$w$, $Z_0$ ile ters orantılıdır: $w\' = (Z_0/Z\'_0)w$. Şerit daralınca $L\'$ aynı oranda büyür, $C\'$ aynı oranda küçülür; dolayısıyla $L\'C\' = LC$ kalır ve $u\'_p = u_p$ hiç değişmez!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $w' = ${fmt(r.w2_mm, 3)}\\text{ mm}$, $L' = ${fmt(r.L2_uH_m, 3)}\\;\\mu\\text{H/m}$, $C' = ${fmt(r.C2_pF_m, 3)}\\text{ pF/m}$, $u'_p = ${fmt(r.up2_e8, 3)}\\times 10^8\\text{ m/s}$</div>
              <div>1. $w$, $Z_0$ ile ters orantılı olduğundan:</div>
              <div>$$w' = \\left(\\frac{Z_0}{Z'_0}\\right)w = \\frac{${p.Z0_1}}{${p.Z0_2}}\\times ${fmt(r.w_mm, 3)} = ${fmt(r.w2_mm, 3)}\\text{ mm}$$</div>
              <div>2. $L$, $w$ ile ters; $C$ ise $w$ ile doğru orantılıdır:</div>
              <div>$$L' = \\left(\\frac{w}{w'}\\right)L = ${fmt(r.L2_uH_m, 3)}\\;\\mu\\text{H/m}, \\qquad C' = \\left(\\frac{w'}{w}\\right)C = ${fmt(r.C2_pF_m, 3)}\\text{ pF/m}$$</div>
              <div>3. <em>Kritik Fiziksel Sonuç:</em> Alttaş malzemesi ($\\epsilon_r = ${p.eps_r}$) değişmediğinden $u'_p = u_p = ${fmt(r.up2_e8, 3)}\\times 10^8\\text{ m/s}$ sabit kalır!</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-2 (PDF s. 351–352)
    // =========================================================================
    {
      id: '8-2',
      code: 'Örnek 8-2',
      title: 'Güç Bağıntılarından Zayıflama Sabiti α Türetimi ve Özelleştirmeler',
      section: '8-4.1',
      pdfPage: 's. 351–352',
      visualType: 'companion',
      tags: ['Zayıflama Sabiti', 'Güç Korunumu', 'Düşük Kayıplı Hat', 'Bozulmasız Hat'],
      strategy: '1) Birim uzunlukta seri direnç $R$ ve paralel iletkenlik $G$ üzerinde harcanan ortalama güç kaybı $P_L(z) = \\frac{1}{2}[|I(z)|^2 R + |V(z)|^2 G]$ ifadesini yaz. 2) $|I(z)| = |V(z)|/|Z_0|$ koyup Eş. (8-57) $\\alpha = P_L(z)/[2P(z)]$ içinde oranla. 3) Düşük kayıplı ($Z_0 \\cong R_0 = \\sqrt{L/C}$), bozulmasız ($R/L = G/C$) ve kayıpsız ($R=0,G=0$) durumlarına indirge.',
      statement: function (p) {
        return `
          <ol type="a">
            <li>Eş. (8-57) $\\alpha = \\dfrac{P_L(z)}{2P(z)}$ bağıntısını kullanarak, $R, L, G$ ve $C$ dağıtılmış parametreleri olan bir kayıplı hattın genel zayıflama sabitini bulunuz.</li>
            <li>(a) şıkkında bulduğunuz sonucu <strong>düşük kayıplı</strong>, <strong>bozulmasız</strong> ve <strong>kayıpsız</strong> hat durumlarına özelleştiriniz; ardından referans bir düşük kayıplı hat ($R = ${p.R}\\;\\Omega/\\text{m}, L = ${p.L_uH}\\;\\mu\\text{H/m}, G = ${p.G_uS}\\;\\mu\\text{S/m}, C = ${p.C_pF}\\text{ pF/m}$) üzerinde sayısal $\\alpha$ değerini doğrulayınız.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'choice',
            title: '(a) Genel Kayıplı Hattın Birim Uzunluk Güç Kaybı ve α İfadesi',
            prompt: '$P(z) = \\dfrac{V_0^2}{2|Z_0|^2}R_0 e^{-2\\alpha z}$ ve $P_L(z) = \\frac{1}{2}[|I(z)|^2 R + |V(z)|^2 G]$ ifadeleri Eş. (8-57) $\\alpha = \\dfrac{P_L(z)}{2P(z)}$\'de yerine konduğunda genel zayıflama sabiti $\\alpha$ ne bulunur?',
            options: [
              { id: 'a', label: '$\\alpha = \\dfrac{1}{2R_0}\\left(R + G|Z_0|^2\\right)\\;\\text{(Np/m)}$' },
              { id: 'b', label: '$\\alpha = \\dfrac{1}{R_0}\\left(R + \\dfrac{G}{|Z_0|^2}\\right)\\;\\text{(Np/m)}$' },
              { id: 'c', label: '$\\alpha = 2R_0(R + G)\\;\\text{(Np/m)}$' },
              { id: 'd', label: '$\\alpha = \\sqrt{RG}\\;\\text{(Np/m)}$' }
            ],
            correctOption: 'a',
            hint: '$|V(z)| = V_0 e^{-\\alpha z}$ ve $|I(z)| = \\dfrac{V_0}{|Z_0|}e^{-\\alpha z}$ olduğundan $P_L(z) = \\dfrac{V_0^2}{2|Z_0|^2}(R + G|Z_0|^2)e^{-2\\alpha z}$ olur; bunu $2P(z)$\'ye bölün.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> Seçenek A — $\\alpha = \\dfrac{1}{2R_0}(R + G|Z_0|^2)\\;\\text{(Np/m)}$ (Eş. 8-59)</div>
              <div>1. Birim uzunluk başına seri $R$ ve paralel $G$'de ısıya dönüşen ortalama güç (Eş. 8-58):</div>
              <div>$$P_L(z) = \\frac{1}{2}\\left[|I(z)|^2 R + |V(z)|^2 G\\right] = \\frac{V_0^2}{2|Z_0|^2}\\left(R + G|Z_0|^2\\right)e^{-2\\alpha z}$$</div>
              <div>2. Eş. (8-56)'daki $P(z) = \\dfrac{V_0^2}{2|Z_0|^2}R_0 e^{-2\\alpha z}$ ile Eş. (8-57)'de bölündüğünde $e^{-2\\alpha z}$ ve genlikler sadeleşir:</div>
              <div>$$\\alpha = \\frac{P_L(z)}{2P(z)} = \\frac{1}{2R_0}\\left(R + G|Z_0|^2\\right) \\quad (\\text{Np/m}) \\qquad (8\\text{-}59)$$</div>
            `
          },
          {
            id: 's2',
            type: 'choice',
            title: '(b-1) Düşük Kayıplı, Bozulmasız ve Kayıpsız Hatlara Özelleştirme',
            prompt: 'Düşük kayıplı bir hatta $Z_0 \\cong R_0 = \\sqrt{L/C}$ yaklaştırması Eş. (8-59)\'da uygulanır ve ardından $R/L = G/C$ bozulmasız hat koşulu konursa hangi ifade çifti elde edilir?',
            options: [
              { id: 'a', label: 'Düşük kayıplı: $\\alpha \\cong R\\sqrt{L/C} + G\\sqrt{C/L}$ ; Bozulmasız: $\\alpha = 0$' },
              { id: 'b', label: 'Düşük kayıplı: $\\alpha \\cong \\dfrac{1}{2}\\!\\left(R\\sqrt{\\dfrac{C}{L}} + G\\sqrt{\\dfrac{L}{C}}\\right)$ ; Bozulmasız: $\\alpha = R\\sqrt{\\dfrac{C}{L}}$ (Kayıpsızda $\\alpha = 0$)' },
              { id: 'c', label: 'Düşük kayıplı: $\\alpha \\cong \\dfrac{R+G}{2}$ ; Bozulmasız: $\\alpha = \\sqrt{RG}$' },
              { id: 'd', label: 'Düşük kayıplı: $\\alpha \\cong \\omega\\sqrt{LC}$ ; Bozulmasız: $\\alpha = G\\sqrt{C/L}$' }
            ],
            correctOption: 'b',
            hint: '$|Z_0|^2 \\cong R_0^2 = L/C$ yerine koyduğunuzda $\\frac{1}{2}(R/R_0 + G R_0)$ çıkar. Bozulmasız hatta $G\\sqrt{L/C} = (RC/L)\\sqrt{L/C} = R\\sqrt{C/L}$ olduğundan iki terim birbirine eşitlenir!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> Seçenek B — Eş. (8-60) ve Eş. (8-61)</div>
              <div>1. <strong>Düşük kayıplı hat:</strong> $Z_0 \\cong R_0 = \\sqrt{L/C}$ olduğundan $|Z_0|^2 \\cong R_0^2$:</div>
              <div>$$\\alpha \\cong \\frac{1}{2}\\left(\\frac{R}{R_0} + G R_0\\right) = \\frac{1}{2}\\left(R\\sqrt{\\frac{C}{L}} + G\\sqrt{\\frac{L}{C}}\\right) \\qquad (8\\text{-}60)$$</div>
              <div>2. <strong>Bozulmasız hat ($R/L = G/C \\implies GL/RC = 1$):</strong> İletken kaybı ile dielektrik kaybı eşitlenir:</div>
              <div>$$\\alpha = \\frac{1}{2}R\\sqrt{\\frac{C}{L}}\\left(1 + \\frac{GL}{RC}\\right) = R\\sqrt{\\frac{C}{L}} \\qquad (8\\text{-}61)$$</div>
              <div>3. <strong>Kayıpsız hat ($R = 0, G = 0$):</strong> Doğrudan $\\alpha = 0\\;\\text{Np/m}$ olur.</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(b-2) Sayısal Pekiştirme: İletken ve Dielektrik Zayıflaması',
            prompt: 'Verilen $R = ' + p.R + '\\;\\Omega/\\text{m}, L = ' + p.L_uH + '\\;\\mu\\text{H/m}, G = ' + p.G_uS + '\\;\\mu\\text{S/m}, C = ' + p.C_pF + '\\text{ pF/m}$ hattı için $R_0 = \\sqrt{L/C}$ öz direncini ve Eş. (8-60) ile toplam düşük-kayıp zayıflama sabiti $\\alpha$\'yı ($\\text{Np/m}$) hesaplayınız.',
            fields: [
              { key: 'R0', label: 'Öz direnç $R_0 = \\sqrt{L/C}$', unit: 'Ω', expected: r.R0, relTol: 0.025 },
              { key: 'alpha', label: 'Zayıflama sabiti $\\alpha$', unit: 'Np/m', expected: r.alpha_lowloss, relTol: 0.03 }
            ],
            hint: 'Önce $R_0 = \\sqrt{(' + p.L_uH + '\\times 10^{-6})/(' + p.C_pF + '\\times 10^{-12})}$ bulun; sonra $\\alpha = \\frac{1}{2}(R/R_0 + G\\cdot R_0)$ hesaplayın ($G = ' + p.G_uS + '\\times 10^{-6}\\text{ S/m}$).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $R_0 = ${fmt(r.R0, 4)}\\;\\Omega$, &nbsp; $\\alpha = ${fmt(r.alpha_lowloss, 4)}\\text{ Np/m}$ ($${fmt(r.alpha_dB_m, 3)}\\text{ dB/m}$)</div>
              <div>1. Yaklaşık öz direnç: $R_0 = \\sqrt{\\dfrac{${p.L_uH}\\times 10^{-6}}{${p.C_pF}\\times 10^{-12}}} = ${fmt(r.R0, 4)}\\;\\Omega$.</div>
              <div>2. Eş. (8-60) ile iletken ve dielektrik katkıları:</div>
              <div>$$\\alpha_c = \\frac{R}{2R_0} = ${fmt(r.alpha_cond, 4)}\\text{ Np/m}, \\qquad \\alpha_d = \\frac{G R_0}{2} = ${fmt(r.alpha_diel, 4)}\\text{ Np/m}$$</div>
              <div>$$\\alpha = \\alpha_c + \\alpha_d = ${fmt(r.alpha_lowloss, 4)}\\text{ Np/m}$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-3 (PDF s. 357–359)
    // =========================================================================
    {
      id: '8-3',
      code: 'Örnek 8-3',
      title: 'Uyumlu Yüklü Sonlu İletim Hattında Anlık Gerilim, Akım ve Güç',
      section: '8-5.2',
      pdfPage: 's. 357–359',
      visualType: 'companion',
      tags: ['Uyumlu Hat', 'Giriş Eşdeğer Devresi', 'Anlık İfadeler', 'Ortalama Güç'],
      strategy: '1) Hat uyumlu yükle sonlandırıldığından $Z_i = R_0$ al ve Şekil 8-5 kaynak eşdeğer gerilim bölücüsünden $V_i, I_i$ bul. 2) $\\beta = \\omega / u_p$ hesaplayarak sadece $+z$ yönünde ilerleyen $v(z,t)$ ve $i(z,t)$ kosinüs ifadelerini yaz. 3) Yükte $z = \\ell$ koy. 4) Kayıpsız hatta yük gücü giriş gücüne eşit olduğundan $P_{av} = \\frac{1}{2}V_i I_i$ hesapla.',
      statement: function (p) {
        return `
          <p>Açık-devre gerilimi $v_g(t) = ${p.Vg}\\cos(${p.omega_pi_e8}\\pi\\times 10^8 t)\\;\\text{(V)}$ ve iç direnci <strong>$${p.Rg}\\;(\\Omega)$</strong> olan bir sinyal kaynağı, kayıpsız <strong>$${p.R0}\\text{-}(\\Omega)$</strong> bir hatta bağlanmıştır. Hat <strong>$${p.ell}\\text{ (m)}$</strong> uzunluğundadır ve hattaki dalga yayılma hızı <strong>$${p.up_e8}\\times 10^8\\text{ (m/s)}$</strong>'dir. <strong>Uyumlu bir yük</strong> için:</p>
          <ol type="a">
            <li>Hat üzerinde gelişigüzel bir $z$ noktasındaki anlık gerilim $v(z,t)$ ve akım $i(z,t)$ ifadelerini,</li>
            <li>Yükteki ($z = ${p.ell}\\text{ m}$) anlık gerilim ve akım ifadelerini,</li>
            <li>Yüke iletilen ortalama gücü bulunuz.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a-1) Giriş Empedansı Z_i ve Giriş Genlikleri (V_i, I_i)',
            prompt: 'Hat uyumlu yükle ($Z_L = R_0 = ' + p.R0 + '\\;\\Omega$) sonlandırıldığına göre kaynaktan görülen $Z_i$ giriş empedansını, giriş gerilimi genliği $V_i$\'yi ve giriş akımı genliği $I_i$\'yi hesaplayınız.',
            fields: [
              { key: 'Zi', label: 'Giriş empedansı $Z_i$', unit: 'Ω', expected: r.Zi, relTol: 0.01 },
              { key: 'Vi', label: 'Giriş gerilimi $V_i$', unit: 'V', expected: M.roundTo(r.Vi, 3), altExpected: [r.Vi], relTol: 0.025 },
              { key: 'Ii', label: 'Giriş akımı $I_i$', unit: 'A', expected: r.Ii_book, altExpected: [r.Ii], relTol: 0.03 }
            ],
            hint: 'Uyumlu hatta $Z_i = R_0$. Şekil 8-5 gerilim bölücüsünden $V_i = \\dfrac{Z_i}{R_g + Z_i}V_g$ ve $I_i = \\dfrac{V_g}{R_g + Z_i}$ bulunur.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $Z_i = ${r.Zi}\\;\\Omega$, &nbsp; $V_i = ${fmt(r.Vi, 3)}\\angle 0^\\circ\\text{ V}$, &nbsp; $I_i = ${fmt(r.Ii_book, 3)}\\angle 0^\\circ\\text{ A}$</div>
              <div>1. Hat uyumlu yükle sonlandırıldığından $\\ell$ uzunluğundan bağımsız olarak $Z_i = Z_0 = ${p.R0}\\;\\Omega$'dur.</div>
              <div>2. Şekil 8-5 kaynak ucundaki toplu eşdeğer devreden ($V_g = ${p.Vg}\\angle 0^\\circ\\text{ V}, Z_g = ${p.Rg}\\;\\Omega$):</div>
              <div>$$V_i = \\frac{Z_i}{Z_g + Z_i}V_g = \\frac{${p.R0}}{${p.Rg} + ${p.R0}}\\times ${p.Vg} = ${fmt(r.Vi, 3)}\\angle 0^\\circ\\text{ V}$$</div>
              <div>$$I_i = \\frac{V_g}{Z_g + Z_i} = \\frac{${p.Vg}}{${p.Rg} + ${p.R0}} = ${fmt(r.Ii_book, 2)}\\angle 0^\\circ\\text{ A}$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(a-2) & (b) Faz Sabiti β ve Yükteki Toplam Faz Gecikmesi βℓ',
            prompt: 'Faz sabiti $\\beta = \\omega / u_p$ değerini (rad/m) ve yük ucundaki ($z = ' + p.ell + '\\text{ m}$) toplam faz gecikmesi $\\beta\\ell$\'yi $\\pi$\'nin katsayısı olarak (ör. $3.2\\pi$ için `3.2`) giriniz.',
            fields: [
              { key: 'beta', label: 'Faz sabiti $\\beta$', unit: 'rad/m', expected: r.beta, altExpected: [M.roundTo(r.beta, 3)], relTol: 0.025 },
              { key: 'bl_pi', label: 'Yük faz gecikmesi ($\\beta\\ell / \\pi$)', unit: '× π rad', expected: r.phase_load_over_pi, relTol: 0.02 }
            ],
            hint: '$\\beta = \\dfrac{' + p.omega_pi_e8 + '\\pi\\times 10^8}{' + p.up_e8 + '\\times 10^8} = ' + fmt(r.beta_over_pi, 3) + '\\pi\\text{ rad/m}$ (`' + fmt(r.beta_over_pi, 3) + '*pi` yazabilirsiniz!). Yükte bunu $\\ell = ' + p.ell + '$ ile çarpın.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\beta = ${fmt(r.beta_over_pi, 3)}\\pi = ${fmt(r.beta, 4)}\\text{ rad/m}$, &nbsp; Yük fazı: $\\beta\\ell = ${fmt(r.phase_load_over_pi, 3)}\\pi\\text{ rad}$</div>
              <div>1. Kayıpsız ve uyumlu hatta $\\alpha = 0$ olup sadece $+z$ yönünde ilerleyen dalga vardır:</div>
              <div>$$\\beta = \\frac{\\omega}{u_p} = \\frac{${p.omega_pi_e8}\\pi\\times 10^8}{${p.up_e8}\\times 10^8} = ${fmt(r.beta_over_pi, 3)}\\pi\\text{ rad/m}$$</div>
              <div>2. Herhangi bir $z$ noktasında anlık ifadeler:</div>
              <div>$$v(z,t) = ${fmt(r.Vi, 3)}\\cos(${p.omega_pi_e8}\\pi 10^8 t - ${fmt(r.beta_over_pi, 3)}\\pi z)\\;\\text{(V)}, \\qquad i(z,t) = ${fmt(r.Ii_book, 2)}\\cos(${p.omega_pi_e8}\\pi 10^8 t - ${fmt(r.beta_over_pi, 3)}\\pi z)\\;\\text{(A)}$$</div>
              <div>3. <strong>(b) Yükte ($z = \\ell = ${p.ell}\\text{ m}$):</strong></div>
              <div>$$v(${p.ell},t) = ${fmt(r.Vi, 3)}\\cos(${p.omega_pi_e8}\\pi 10^8 t - ${fmt(r.phase_load_over_pi, 3)}\\pi)\\;\\text{(V)}, \\qquad i(${p.ell},t) = ${fmt(r.Ii_book, 2)}\\cos(${p.omega_pi_e8}\\pi 10^8 t - ${fmt(r.phase_load_over_pi, 3)}\\pi)\\;\\text{(A)}$$</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(c) Yüke İletilen Ortalama Güç P_av',
            prompt: 'Kayıpsız hatta yüke iletilen zamanda-ortalama gücü miliwatt (mW) cinsinden bulunuz.',
            fields: [
              {
                key: 'Pav_mW',
                label: 'Ortalama güç $(P_{av})_L$',
                unit: 'mW',
                expected: M.roundTo(r.Pav_book_mW, 2),
                altExpected: [r.Pav_mW],
                relTol: 0.035
              }
            ],
            hint: 'Kayıpsız hatta girişe giren ortalama gücün tamamı yüke ulaşır: $(P_{av})_L = (P_{av})_i = \\frac{1}{2}\\mathfrak{Re}[V(z)I^*(z)] = \\frac{1}{2}V_i I_i$ (Watt\'ı mW\'a çevirmek için $1000$ ile çarpın!).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $(P_{av})_L = ${fmt(r.Pav_book_mW, 2)}\\text{ mW}$ ($${fmt(r.Pav_W, 2)}\\text{ W}$)</div>
              <div>Kayıpsız bir hatta hat boyunca güç kaybı olmadığından yüke iletilen ortalama güç giriş terminallerindekine eşittir:</div>
              <div>$$(P_{av})_L = (P_{av})_i = \\frac{1}{2}\\mathfrak{Re}[V(z)I^*(z)] = \\frac{1}{2}(${fmt(r.Vi, 3)}\\times ${fmt(r.Ii_book, 2)}) = ${fmt(r.Pav_book_mW, 2)}\\text{ mW}$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-4 (PDF s. 359–360)
    // =========================================================================
    {
      id: '8-4',
      code: 'Örnek 8-4',
      title: 'Açık/Kısa Devre Giriş Ölçümlerinden Z₀ ve γ Bulunması',
      section: '8-5.2',
      pdfPage: 's. 359–360',
      visualType: 'companion',
      tags: ['Açık/Kısa Devre Ölçümü', 'Reaktans İşaret Değişimi', 'Çeyrek-Dalga Evirici'],
      strategy: '1) Eş. (8-85) $Z_0 = \\sqrt{Z_{io}Z_{is}}$ ve Eş. (8-86) $\\gamma = \\frac{1}{\\ell}\\tanh^{-1}\\sqrt{Z_{is}/Z_{io}} = \\frac{j}{\\ell}\\tan^{-1}\\sqrt{|X_{is}/X_{io}|}$ ile $Z_0$ ve $\\beta$\'yı bul (hat $<\\lambda/4$ olduğu için birinci bölge açısı!). 2) İki kat uzunlukta $Z_{is} = jZ_0\\tan(\\beta\\cdot 2\\ell)$ hesapla. 3) Kısa devrenin girişte açık devre gözükmesi için $\\ell = \\lambda/4 + (n-1)\\lambda/2$ koşulunu uygula.',
      statement: function (p) {
        return `
          <p>Çeyrek dalga boyundan daha kısa olan <strong>$${p.ell1}\\text{ (m)}$</strong> uzunluğundaki kayıpsız bir iletim hattının giriş terminallerinde ölçülen açık-devre ve kısa-devre giriş empedansları, sırasıyla, <strong>$-j${Math.abs(p.Xio)}\\;(\\Omega)$</strong> ve <strong>$j${p.Xis}\\;(\\Omega)$</strong>'dur.</p>
          <ol type="a">
            <li>Hattın $Z_0$ ve $\\gamma$ ($= j\\beta$) değerlerini bulunuz.</li>
            <li>Çalışma frekansını değiştirmeden, verilen hattın iki katı uzunluğundaki ($${2 * p.ell1}\\text{ m}$) kısa-devre bir hattın giriş empedansını bulunuz.</li>
            <li>Giriş terminallerinde bir açık devre olarak gözükmesi için kısa-devre bir hattın uzunluğu ne olmalıdır?</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a) Hattın Öz Empedansı Z₀ ve Yayılma Sabiti γ = jβ',
            prompt: 'Eş. (8-85) ve (8-86)\'yı kullanarak hattın $Z_0$ öz empedansını ve $\\gamma = j\\beta$ yayılma sabitinin sanal kısmı $\\beta$\'yı (rad/m) hesaplayınız.',
            fields: [
              { key: 'Z0', label: 'Öz empedans $Z_0$', unit: 'Ω', expected: r.Z0_book, altExpected: [r.Z0], relTol: 0.025 },
              { key: 'beta', label: 'Faz sabiti $\\beta$ ($\\gamma = j\\beta$)', unit: 'rad/m', expected: r.beta_book, altExpected: [r.beta], relTol: 0.025 }
            ],
            hint: '$Z_0 = \\sqrt{(-j' + Math.abs(p.Xio) + ')(j' + p.Xis + ')} = \\sqrt{' + Math.abs(p.Xio) + '\\times ' + p.Xis + '}$. Hat $\\lambda/4$\'ten kısa olduğundan $\\beta = \\dfrac{1}{' + p.ell1 + '}\\tan^{-1}\\sqrt{\\dfrac{' + p.Xis + '}{' + Math.abs(p.Xio) + '}}$ (radyan modunda!).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $Z_0 = ${fmt(r.Z0_book, 4)}\\;\\Omega$, &nbsp; $\\gamma = j${fmt(r.beta_book, 3)}\\text{ rad/m}$</div>
              <div>1. Eş. (8-85) ile öz empedans:</div>
              <div>$$Z_0 = \\sqrt{Z_{io}Z_{is}} = \\sqrt{(-j${Math.abs(p.Xio)})(j${p.Xis})} = ${fmt(r.Z0_book, 4)}\\;\\Omega$$</div>
              <div>2. Eş. (8-86) ve $\\tanh^{-1}(ju) = j\\tan^{-1}(u)$ özdeşliği ile ($\\ell < \\lambda/4 \\implies 0 < \\beta\\ell < \\pi/2$):</div>
              <div>$$\\gamma = \\frac{1}{${p.ell1}}\\tanh^{-1}\\!\\sqrt{\\frac{j${p.Xis}}{-j${Math.abs(p.Xio)}}} = \\frac{j}{${p.ell1}}\\tan^{-1}(${fmt(r.ratio, 4)}) = j${fmt(r.beta_book, 3)}\\text{ rad/m}$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(b) İki Kat Uzun (ℓ = ' + r.ell2 + ' m) Kısa-Devre Hattın Giriş Reaktansı',
            prompt: 'Uzunluk $\\ell = ' + r.ell2 + '\\text{ m}$ yapıldığında kısa-devre giriş empedansı $Z_{is} = jX_{is}$\'nin reaktans değeri $X_{is}$\'yi (işaretiyle birlikte!) hesaplayınız.',
            fields: [
              {
                key: 'Xis2',
                label: 'Giriş reaktansı $X_{is}$ ($Z_{is} = jX_{is}$)',
                unit: 'Ω',
                expected: M.roundTo(r.Xis2_book, 1),
                altExpected: [r.Xis2],
                relTol: 0.035
              }
            ],
            hint: '$\\beta\\ell = ' + fmt(r.beta_book, 3) + '\\times ' + r.ell2 + ' = ' + fmt(r.beta_ell2_rad, 4) + '\\text{ rad}$ ($\\approx ' + fmt(r.beta_ell2_deg, 3) + '^\\circ > 90^\\circ$!). İkinci bölgede tanjant NEGATİFTİR: $X_{is} = Z_0\\tan(\\beta\\ell) < 0$!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $Z_{is} = -j${Math.abs(M.roundTo(r.Xis2_book, 0))}\\;\\Omega$ ($X_{is} = ${M.roundTo(r.Xis2_book, 0)}\\;\\Omega$, kapasitif!)</div>
              <div>1. İki kat uzun hat için elektriksel açı: $\\gamma\\ell = j(${fmt(r.beta_book, 3)}\\times ${r.ell2}) = j${fmt(r.beta_ell2_rad, 4)}\\text{ rad} \\; (${fmt(r.beta_ell2_deg, 3)}^\\circ)$.</div>
              <div>2. Eş. (8-84b) / (8-82) ile giriş empedansı:</div>
              <div>$$Z_{is} = j${fmt(r.Z0_book, 3)}\\tan(${fmt(r.beta_ell2_deg, 3)}^\\circ) = -j${Math.abs(M.roundTo(r.Xis2_book, 0))}\\;\\Omega$$</div>
              <div><em>Fiziksel Yorum:</em> $1.5\\text{ m}$'lik kısa-devre hat endüktif ($+j103\\;\\Omega$) iken, $\\lambda/4$ sınırını aştığı için $3\\text{ m}$'lik kısa-devre hat artık <strong>kapasitif reaktans</strong> gösterir!</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(c) Girişte Açık Devre Gözüken Kısa-Devre Hat Uzunlukları',
            prompt: 'Önce dalga boyu $\\lambda = 2\\pi/\\beta$\'yı, ardından kısa-devre hattın girişte açık devre ($Z_{is} \\to \\infty$) gözükmesini sağlayan en küçük uzunluğu ($n=1$, $\\lambda/4$) ve ardışık çözümler arasındaki artış miktarını ($\\lambda/2$) bulunuz.',
            fields: [
              { key: 'lambda', label: 'Dalga boyu $\\lambda$', unit: 'm', expected: r.lambda_book, altExpected: [r.lambda], relTol: 0.025 },
              { key: 'ell_min', label: 'En kısa uzunluk ($n=1$)', unit: 'm', expected: r.ell_oc_min, altExpected: [r.lambda / 4], relTol: 0.025 },
              { key: 'ell_step', label: 'Periyodik artış ($\\lambda/2$)', unit: 'm', expected: r.ell_oc_step, altExpected: [r.lambda / 2], relTol: 0.025 }
            ],
            hint: '$\\tan\\beta\\ell \\to \\infty$ olması için hat uzunluğu çeyrek-dalga boyunun tek katları olmalıdır: $\\ell = \\dfrac{\\lambda}{4} + (n-1)\\dfrac{\\lambda}{2}$.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\lambda = ${fmt(r.lambda_book, 3)}\\text{ m}$ &nbsp; $\\Longrightarrow$ &nbsp; $\\ell = ${fmt(r.ell_oc_min, 3)} + ${fmt(r.ell_oc_step, 3)}(n - 1)\\;\\text{(m)}, \\quad n = 1, 2, 3, \\dots$</div>
              <div>1. Dalga boyu: $\\lambda = \\dfrac{2\\pi}{\\beta} = \\dfrac{2\\pi}{${fmt(r.beta_book, 3)}} = ${fmt(r.lambda_book, 3)}\\text{ m}$.</div>
              <div>2. Eş. (8-82)'de $\\tan\\beta\\ell \\to \\infty$ olması için hat çeyrek-dalga boyunun tek katı uzunlukta olmalıdır:</div>
              <div>$$\\ell = \\frac{\\lambda}{4} + (n-1)\\frac{\\lambda}{2} = ${fmt(r.ell_oc_min, 3)} + ${fmt(r.ell_oc_step, 3)}(n-1)\\;\\text{(m)}, \\quad n = 1, 2, 3, \\dots$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-5 (PDF s. 362–363)
    // =========================================================================
    {
      id: '8-5',
      code: 'Örnek 8-5',
      title: 'Duran-Dalga Oranı ve Minimum Konumundan Bilinmeyen Yük Empedansı',
      section: '8-5.3',
      pdfPage: 's. 362–363',
      visualType: 'companion',
      tags: ['Yarıklı Hat Ölçümü', 'SWR', 'Yansıma Katsayısı', 'Bilinmeyen Yük'],
      strategy: '1) Ardışık iki gerilim minimumu arası uzaklık $\\lambda/2$ olduğundan $\\lambda$ ve $\\beta = 2\\pi/\\lambda$\'yı bul. 2) $|\\Gamma| = (S-1)/(S+1)$ genliğini ve ilk minimum koşulu $\\theta_\\Gamma - 2\\beta z\'_m = -\\pi$\'den $\\theta_\\Gamma$ açısını hesapla. 3) Eş. (8-88)\'i ters çözerek $Z_L = R_0(1+\\Gamma)/(1-\\Gamma)$ yük empedansını elde et.',
      statement: function (p) {
        return `
          <p>Bilinmeyen bir yük empedansı ile sonlandırılmış kayıpsız, <strong>$${p.R0}\\text{-}(\\Omega)$</strong> bir hatta duran-dalga oranı <strong>$${p.S.toFixed(1)}$</strong> bulunmuştur. Ardışık gerilim minimumları arasındaki uzaklık <strong>$${p.min_sep_cm}\\text{ (cm)}$</strong>'dir ve ilk minimum yükten <strong>$${p.zm_cm}\\text{ (cm)}$</strong> uzakta oluşmuştur.</p>
          <ol type="a">
            <li>$\\Gamma$ yansıma katsayısını,</li>
            <li>$Z_L$ yük empedansını belirleyiniz.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a-1) Dalga Boyu λ ve Yansıma Katsayısı Genliği |Γ|',
            prompt: 'Ardışık minimumlar arası uzaklıktan dalga boyu $\\lambda$\'yı (metre) ve duran-dalga oranı $S = ' + p.S + '$ değerinden $|\\Gamma|$ genliğini bulunuz.',
            fields: [
              { key: 'lambda', label: 'Dalga boyu $\\lambda$', unit: 'm', expected: r.lambda_m, relTol: 0.02 },
              { key: 'magG', label: 'Yansıma genliği $|\\Gamma|$', unit: 'birimsiz', expected: r.magG, relTol: 0.02 }
            ],
            hint: 'Ardışık iki minimum arası $\\lambda/2 = ' + p.min_sep_cm / 100 + '\\text{ m}$\'dir! Genlik için Eş. (8-91): $|\\Gamma| = (S - 1)/(S + 1)$.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\lambda = ${fmt(r.lambda_m, 3)}\\text{ m}$ ($\\beta = ${fmt(r.beta_over_pi, 3)}\\pi\\text{ rad/m}$), &nbsp; $|\\Gamma| = ${fmt(r.magG, 3)}$</div>
              <div>1. Ardışık gerilim minimumları arası uzaklık yarım dalga boyudur:</div>
              <div>$$\\lambda = 2 \\times ${p.min_sep_cm / 100} = ${fmt(r.lambda_m, 3)}\\text{ m}, \\qquad \\beta = \\frac{2\\pi}{\\lambda} = ${fmt(r.beta_over_pi, 3)}\\pi\\text{ rad/m}$$</div>
              <div>2. Eş. (8-91) ile yansıma katsayısı genliği:</div>
              <div>$$|\\Gamma| = \\frac{S - 1}{S + 1} = \\frac{${p.S} - 1}{${p.S} + 1} = ${fmt(r.magG, 3)}$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(a-2) Yansıma Faz Açısı θ_Γ ve Kompleks Γ',
            prompt: 'İlk gerilim minimumu koşulu $\\theta_\\Gamma - 2\\beta z\'_m = -\\pi$\'den $\\theta_\\Gamma$ faz açısını (derece cinsinden, $-180^\\circ$ ile $+180^\\circ$ arasında) ve $\\Gamma = \\Gamma_r + j\\Gamma_i$ bileşenlerini bulunuz.',
            fields: [
              { key: 'theta_deg', label: 'Faz açısı $\\theta_\\Gamma$', unit: 'derece (°)', expected: r.thetaG_deg, absTol: 1.0 },
              { key: 'Gr', label: 'Reel kısım $\\Gamma_r$', unit: '', expected: r.Gamma.re, absTol: 0.015 },
              { key: 'Gi', label: 'Sanal kısım $\\Gamma_i$', unit: '', expected: r.Gamma.im, absTol: 0.015 }
            ],
            hint: '$z\'_m = ' + r.zm_m + '\\text{ m}$ için $\\theta_\\Gamma = 2\\beta z\'_m - \\pi$ (radyan) hesaplayıp dereceye çevirin; ardından $\\Gamma = |\\Gamma|(\\cos\\theta_\\Gamma + j\\sin\\theta_\\Gamma)$.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\theta_\\Gamma = ${fmt(r.thetaG_rad, 3)}\\text{ rad} = ${fmt(r.thetaG_deg, 3)}^\\circ$, &nbsp; $\\Gamma = ${cx.formatRect(r.Gamma, 3)}$</div>
              <div>Eş. (8-92)'den ilk gerilim minimumu $\\theta_\\Gamma - 2\\beta z'_m = -\\pi$ konumunda oluşur:</div>
              <div>$$\\theta_\\Gamma = 2\\beta z'_m - \\pi = 2(${fmt(r.beta_over_pi, 3)}\\pi)(${r.zm_m}) - \\pi = ${fmt(r.thetaG_rad / Math.PI, 3)}\\pi\\text{ rad} = ${fmt(r.thetaG_deg, 3)}^\\circ$$</div>
              <div>$$\\Gamma = |\\Gamma|e^{j\\theta_\\Gamma} = ${fmt(r.magG, 3)}e^{j(${fmt(r.thetaG_deg, 3)}^\\circ)} = ${cx.formatRect(r.Gamma, 3)}$$</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(b) Bilinmeyen Yük Empedansı Z_L = R_L + jX_L',
            prompt: '$\\dfrac{Z_L - R_0}{Z_L + R_0} = \\Gamma \\implies Z_L = R_0\\dfrac{1 + \\Gamma}{1 - \\Gamma}$ bağıntısından yükün direnç ($R_L$) ve reaktans ($X_L$) kısımlarını hesaplayınız.',
            fields: [
              { key: 'RL', label: 'Yük direnci $R_L$', unit: 'Ω', expected: r.RL, relTol: 0.025, absTol: 0.5 },
              { key: 'XL', label: 'Yük reaktansı $X_L$', unit: 'Ω', expected: r.XL, relTol: 0.025, absTol: 0.5 }
            ],
            hint: 'Pay ve paydayı $(1 - \\Gamma)$\'nın kompleks eşleniğiyle çarpın (veya sağ üstteki 🧮 RF Kompleks Hesaplayıcıyı kullanın!).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $Z_L = ${cx.formatRect(r.ZL, 3)}\\;\\Omega$ ($R_L = ${fmt(r.RL, 3)}\\;\\Omega, \\; X_L = ${fmt(r.XL, 3)}\\;\\Omega$)</div>
              <div>Eş. (8-88)'den $Z_L$ çekilirse:</div>
              <div>$$Z_L = R_0\\frac{1 + \\Gamma}{1 - \\Gamma} = ${p.R0}\\,\\frac{1 + (${cx.formatRect(r.Gamma, 3)})}{1 - (${cx.formatRect(r.Gamma, 3)})} = ${cx.formatRect(r.ZL, 3)}\\;\\Omega$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-6 (PDF s. 364–365)
    // =========================================================================
    {
      id: '8-6',
      code: 'Örnek 8-6',
      title: 'Uyumsuz Yüklü Hava Dielektrikli Sonlu Hatta V(z), Vi, VL, SWR ve Güç',
      section: '8-5.3',
      pdfPage: 's. 364–365',
      visualType: 'companion',
      tags: ['Sonlu Hat Fazör Analizi', 'Giriş ve Yük Gerilimi', 'SWR', 'Ortalama Güç'],
      strategy: '1) Hava dielektrikli hatta $u_p = c$ ile $\\beta = \\omega/c$, $\\beta\\ell$ ve yük yansıma katsayısı $\\Gamma = (Z_L - R_0)/(Z_L + R_0)$ değerlerini bul ($Z_g = R_0$ olduğundan $\\Gamma_g = 0$, yalnızca bir gelen ve bir yansıyan dalga vardır!). 2) Eş. (8-96) ile $V(z) = (V_g/2)e^{-j\\beta z}[1 + \\Gamma e^{-j2\\beta(\\ell-z)}]$ yaz. 3) $z=0$ ve $z=\\ell$ koyarak $V_i, V_L$ bul. 4) $S = (1+|\\Gamma|)/(1-|\\Gamma|)$ ve $P_{av} = \\frac{1}{2}|V_L/Z_L|^2 R_L$ hesapla.',
      statement: function (p) {
        const xlSign = p.XL >= 0 ? `+ j${p.XL}` : `- j${Math.abs(p.XL)}`;
        return `
          <p>$V_g = ${p.Vg}\\angle 0^\\circ\\;\\text{(V)}$ ve iç direnci <strong>$${p.Zg}\\;(\\Omega)$</strong> olan <strong>$${p.f_MHz}\\text{-(MHz)}$</strong> bir kaynak, <strong>$${p.ell}\\text{ (m)}$</strong> uzunluğunda, <strong>$${p.RL} ${xlSign}\\;(\\Omega)$</strong> yükle sonlandırılmış <strong>$${p.R0}\\;(\\Omega)$</strong>'luk hava dielektrikli bir hatta bağlanmıştır.</p>
          <ol type="a">
            <li>Kaynaktan $z$ uzaklıkta $V(z)$ fazör ifadesini,</li>
            <li>Giriş terminallerinde $V_i$'yi ve yükte $V_L$'yi,</li>
            <li>Hattaki duran-dalga oranını ($S$),</li>
            <li>Yüke iletilen ortalama gücü ($P_{av}$) bulunuz.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a) Faz Sabiti β, Yansıma Katsayısı Γ ve Gelen Dalga Genliği',
            prompt: 'Hava dielektrikli ($u_p = c = 3\\times 10^8\\text{ m/s}$) hat için $\\beta$ (rad/m), yük yansıma katsayısı genliği $|\\Gamma|$, açısı $\\theta_\\Gamma$ (derece) ve gelen dalga genliği $V_0^+ = V_g/2$ değerlerini bulunuz.',
            fields: [
              { key: 'beta', label: 'Faz sabiti $\\beta = \\omega/c$', unit: 'rad/m', expected: r.beta, relTol: 0.025 },
              { key: 'magG', label: 'Yansıma genliği $|\\Gamma|$', unit: '', expected: M.roundTo(r.magG, 3), altExpected: [r.magG], relTol: 0.025 },
              { key: 'thG', label: 'Yansıma açısı $\\theta_\\Gamma$', unit: 'derece (°)', expected: M.roundTo(r.thetaG_deg, 1), altExpected: [r.thetaG_deg], absTol: 1.0 },
              { key: 'V0p', label: 'Gelen dalga genliği $V_g/2$', unit: 'V', expected: r.V0_plus, relTol: 0.01 }
            ],
            hint: '$\\Gamma = \\dfrac{Z_L - R_0}{Z_L + R_0}$. Kaynak empedansı $Z_g = R_0 = ' + p.R0 + '\\;\\Omega$ uyumlu olduğundan $\\Gamma_g = 0$\'dır ve gelen gerilim dalgası genliği tam $V_g / 2$ olur (Eş. 8-96).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\beta = ${fmt(r.beta, 4)}\\text{ rad/m}$, &nbsp; $\\Gamma = ${fmt(r.magG, 3)}\\angle ${fmt(r.thetaG_deg, 4)}^\\circ$, &nbsp; $V_g/2 = ${r.V0_plus}\\text{ V}$</div>
              <div>1. $\\beta = \\dfrac{\\omega}{c} = \\dfrac{2\\pi(${p.f_MHz}\\times 10^6)}{3\\times 10^8} = ${fmt(r.beta, 4)}\\text{ rad/m}$ ve $\\beta\\ell = ${fmt(r.beta_ell / Math.PI, 3)}\\pi\\text{ rad}$.</div>
              <div>2. Yük yansıma katsayısı:</div>
              <div>$$\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0} = \\frac{(${cx.formatRect(r.ZL, 3)}) - ${p.R0}}{(${cx.formatRect(r.ZL, 3)}) + ${p.R0}} = ${fmt(r.magG, 3)}\\angle ${fmt(r.thetaG_deg, 4)}^\\circ$$</div>
              <div>3. $Z_g = R_0$ olduğundan $\\Gamma_g = 0$'dır ve Eş. (8-96) doğrudan geçerlidir:</div>
              <div>$$V(z) = \\frac{V_g}{2}e^{-j\\beta z}\\left[1 + \\Gamma e^{-j2\\beta(\\ell - z)}\\right]$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(b) Girişte V_i = V(0) ve Yükte V_L = V(ℓ) Fazörleri',
            prompt: '$V(z)$ ifadesinde $z = 0$ ve $z = ' + p.ell + '\\text{ m}$ koyarak giriş gerilimi $V_i$ ile yük gerilimi $V_L$\'nin genlik ve faz açılarını (derece) hesaplayınız.',
            fields: [
              { key: 'Vi_mag', label: 'Giriş genliği $|V_i|$', unit: 'V', expected: M.roundTo(r.Vi_mag, 2), altExpected: [r.Vi_mag], relTol: 0.025 },
              { key: 'Vi_deg', label: 'Giriş açısı $\\angle V_i$', unit: 'derece (°)', expected: r.Vi_deg_book, altExpected: [r.Vi_deg], absTol: 1.0 },
              { key: 'VL_mag', label: 'Yük genliği $|V_L|$', unit: 'V', expected: M.roundTo(r.VL_mag, 2), altExpected: [r.VL_mag], relTol: 0.025 },
              { key: 'VL_deg', label: 'Yük açısı $\\angle V_L$', unit: 'derece (°)', expected: M.roundTo(r.VL_deg, 1), altExpected: [r.VL_deg], absTol: 1.0 }
            ],
            hint: '$V_i = V(0) = \\dfrac{V_g}{2}(1 + \\Gamma e^{-j2\\beta\\ell})$ ve $V_L = V(\\ell) = \\dfrac{V_g}{2}e^{-j\\beta\\ell}(1 + \\Gamma)$.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $V_i = ${fmt(r.Vi_mag, 3)}\\angle ${fmt(r.Vi_deg_book, 3)}^\\circ\\text{ V}$, &nbsp; $V_L = ${fmt(r.VL_mag, 3)}\\angle ${fmt(r.VL_deg, 3)}^\\circ\\text{ V}$</div>
              <div>1. Giriş terminallerinde ($z = 0$):</div>
              <div>$$V_i = V(0) = ${r.V0_plus}\\left(1 + \\Gamma e^{-j2\\beta\\ell}\\right) = ${r.V0_plus}\\left(${cx.formatRect(cx.scale(r.Vi, 1 / r.V0_plus), 4)}\\right) = ${fmt(r.Vi_mag, 3)}\\angle ${fmt(r.Vi_deg_book, 3)}^\\circ\\text{ V}$$</div>
              <div>2. Yük terminallerinde ($z = \\ell = ${p.ell}\\text{ m}$):</div>
              <div>$$V_L = V(${p.ell}) = ${r.V0_plus}e^{-j\\beta\\ell}(1 + \\Gamma) = ${fmt(r.VL_mag, 3)}\\angle ${fmt(r.VL_deg, 3)}^\\circ\\text{ V}$$</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(c) & (d) Duran-Dalga Oranı S ve Yüke İletilen Ortalama Güç P_av',
            prompt: 'Hattaki duran-dalga oranı $S$\'yi ve yüke iletilen ortalama güç $P_{av}$\'yi (Watt) bulunuz.',
            fields: [
              { key: 'S', label: 'Duran-dalga oranı $S$', unit: 'birimsiz', expected: M.roundTo(r.S, 2), altExpected: [r.S], relTol: 0.025 },
              { key: 'Pav', label: 'Yüke iletilen güç $P_{av}$', unit: 'W', expected: M.roundTo(r.Pav, 2), altExpected: [r.Pav], relTol: 0.03 }
            ],
            hint: '$S = \\dfrac{1 + |\\Gamma|}{1 - |\\Gamma|}$ ve yükte harcanan ortalama güç $P_{av} = \\dfrac{1}{2}|I_L|^2 R_L = \\dfrac{1}{2}\\left|\\dfrac{V_L}{Z_L}\\right|^2 R_L$ (Alternatif kontrol: gelen güç $\\dfrac{(V_g/2)^2}{2R_0}(1 - |\\Gamma|^2)$ aynı sonucu verir!).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $S = ${fmt(r.S, 3)}$, &nbsp; $P_{av} = ${fmt(r.Pav, 3)}\\text{ W}$</div>
              <div>1. Duran-dalga oranı: $S = \\dfrac{1 + |\\Gamma|}{1 - |\\Gamma|} = \\dfrac{1 + ${fmt(r.magG, 3)}}{1 - ${fmt(r.magG, 3)}} = ${fmt(r.S, 3)}$.</div>
              <div>2. Yüke iletilen ortalama güç:</div>
              <div>$$P_{av} = \\frac{1}{2}\\left|\\frac{V_L}{Z_L}\\right|^2 R_L = \\frac{1}{2}\\left(\\frac{${fmt(r.VL_mag, 3)}}{${fmt(r.ZL_mag, 4)}}\\right)^2 \\times ${p.RL} = ${fmt(r.Pav, 3)}\\text{ W}$$</div>
              <div><em>Harika Fiziksel Sağlama:</em> Gelen dalga gücü $P^+ = \\frac{(V_g/2)^2}{2R_0} = \\frac{${r.V0_plus}^2}{${2 * p.R0}} = ${fmt((r.V0_plus * r.V0_plus) / (2 * p.R0), 3)}\\text{ W}$ olup iletilen kısım $P^+(1 - |\\Gamma|^2) = ${fmt(r.Pav, 3)}\\text{ W}$ ile birebir aynıdır!</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-7 (PDF s. 370–371)
    // =========================================================================
    {
      id: '8-7',
      code: 'Örnek 8-7',
      title: 'Smith Grafiği ile Kısa-Devre Hattın Giriş Empedansının Bulunması',
      section: '8-6',
      pdfPage: 's. 370–371',
      visualType: 'smith',
      tags: ['Smith Grafiği', 'Kısa-Devre Hat', 'Kaynağa Doğru Dalga Boyu'],
      strategy: '1) Kısa devre için $z_L = 0$ olduğundan Smith grafiğinin en solundaki $P_{sc}$ ($r=0, x=0$, $\\text{WTG} = 0.000\\lambda$) noktasından gir. 2) $|\\Gamma|=1$ dış çemberi üzerinde saat yönünde ("kaynağa doğru") $\\ell/\\lambda$ kadar ilerle. 3) Ulaşılan $P_1$ noktasında normlanmış $z_i = jx_i$ değerini oku ve $R_0$ ile çarparak $Z_i = R_0 z_i$ bul.',
      statement: function (p) {
        return `
          <p>Smith grafiğini kullanarak, <strong>$${p.len_lambda}$ dalga boyu</strong> uzunluğunda ve <strong>kısa-devre</strong> ile sonlandırılmış kayıpsız <strong>$${p.R0}\\text{-}(\\Omega)$</strong> iletim hattının giriş empedansını bulunuz.</p>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'choice',
            title: '1. Adım: Smith Grafiğine Giriş Noktası ve Dönüş Yönü',
            prompt: 'Kısa-devre yük ($z_L = 0$) için Smith empedans grafiğinde hangi noktadan başlanır ve giriş empedansını bulmak için hangi yönde ilerlenir?',
            options: [
              { id: 'a', label: 'En sağdaki $P_{oc}$ ($0.25\\lambda$) noktasından saat yönü tersine ilerlenir' },
              { id: 'b', label: 'En soldaki $P_{sc}$ ($r=0, x=0$, $\\text{WTG}=0.00\\lambda$) noktasından dış çember üzerinde saat yönünde ("kaynağa doğru") $' + p.len_lambda + '\\lambda$ ilerlenir' },
              { id: 'c', label: 'Tam merkezdeki $O(1,0)$ noktasından yukarı doğru çıkılır' },
              { id: 'd', label: 'En soldaki $P_{sc}$ noktasından saat yönü tersine ("yüke doğru") ilerlenir' }
            ],
            correctOption: 'b',
            hint: 'Empedans grafiğinde $z_L = 0$ en sol uçtaki $(-1,0)$ $P_{sc}$ noktasıdır; yükten girişe (kaynağa) gitmek daima saat yönüdür!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> Seçenek B — $P_{sc}$ ($0.00\\lambda$) noktasından saat yönünde ("kaynağa doğru") $${p.len_lambda}\\lambda$ ilerlenerek $P_1$'e gelinir.</div>
              <div>Yandaki canlı Smith grafiğinde kırmızı $P_{sc}$ noktasından başlayan mavi yayın saat yönünde $P_1$ noktasına gidişini inceleyebilirsiniz.</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '2. Adım: Normlanmış z_i = jx_i Okuması ve Gerçek Giriş Empedansı Z_i',
            prompt: 'Yandaki Smith grafiğinde $P_1$ noktasındaki normlanmış reaktans $x_i$ değerini ve gerçek giriş empedansı $Z_i = jX_i$ için $X_i = R_0 x_i$ değerini bulunuz.',
            fields: [
              { key: 'xi', label: 'Normlanmış reaktans $x_i$', unit: 'birimsiz', expected: r.xi_book, altExpected: [r.xi], relTol: 0.03, absTol: 0.02 },
              { key: 'Xi', label: 'Giriş reaktansı $X_i$ ($Z_i = jX_i$)', unit: 'Ω', expected: r.Xi_book, altExpected: [r.Xi], relTol: 0.03, absTol: 0.6 }
            ],
            hint: 'Dış çember üzerinde $r = 0$\'dır. Analitik kontrol için $x_i = \\tan(2\\pi \\times ' + p.len_lambda + ') = \\tan(' + fmt(r.beta_ell_deg, 3) + '^\\circ)$ ve $X_i = ' + p.R0 + ' \\cdot x_i$ hesaplayabilirsiniz.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $z_i = j${fmt(r.xi_book, 3)}$, &nbsp; $Z_i = j${fmt(r.Xi_book, 3)}\\;\\Omega$</div>
              <div>1. $P_1$ noktasında $r = 0$ ve $x_i \\cong ${fmt(r.xi_book, 3)}$ okunur.</div>
              <div>2. Öz direnç $R_0 = ${p.R0}\\;\\Omega$ ile normlama geri açılırsa:</div>
              <div>$$Z_i = R_0 z_i = ${p.R0}(j${fmt(r.xi_book, 3)}) = j${fmt(r.Xi_book, 3)}\\;\\Omega$$</div>
              <div>3. <em>Analitik Kontrol (Eş. 8-82):</em> $Z_i = jR_0\\tan\\beta\\ell = j${p.R0}\\tan(${fmt(r.beta_ell_deg, 3)}^\\circ) = j${fmt(r.Xi, 3)}\\;\\Omega$.</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-8 (PDF s. 372–373)
    // =========================================================================
    {
      id: '8-8',
      code: 'Örnek 8-8',
      title: 'Smith Grafiğinde Γ, SWR, Giriş Empedansı ve V_max Konumu',
      section: '8-6',
      pdfPage: 's. 372–373',
      visualType: 'smith',
      tags: ['Smith Grafiği Tam Analiz', 'Yansıma Katsayısı', 'SWR', 'Gerilim Maksimumu'],
      strategy: '1) $z_L = Z_L / R_0$ ile normla ve $P_2$\'yi işaretle; $|\\Gamma| = \\overline{OP_2}$ yarıçapını ve çeperdeki $P\'_2$ WTG değerinden $\\theta_\\Gamma = (0.250 - \\text{WTG})\\times 720^\\circ$ açısını bul. 2) $|\\Gamma|$-çemberinin pozitif reel eksen kesişimi $P_M$\'den $S$ değerini oku. 3) Çeperde saat yönünde $\\ell/\\lambda$ ekleyerek $P\'_3 \\to P_3$ noktasında $z_i$ ve $Z_i = R_0 z_i$ bul. 4) $P_2$\'den $P_M$ ($0.250\\lambda$)\'ye saat yönü farkından ilk $V_{\\max}$ konumunu bul.',
      statement: function (p) {
        const xlStr = p.XL >= 0 ? `+ j${p.XL}` : `- j${Math.abs(p.XL)}`;
        return `
          <p>Uzunluğu <strong>$${p.len_lambda}\\lambda$</strong> ve öz empedansı <strong>$${p.R0}\\;(\\Omega)$</strong> olan kayıpsız bir iletim hattı <strong>$${p.RL} ${xlStr}\\;(\\Omega)$</strong> empedansı ile sonlandırılmıştır. Smith grafiğini kullanarak:</p>
          <ol type="a">
            <li>Gerilim yansıma katsayısını ($\\Gamma$),</li>
            <li>Duran-dalga oranını ($S$),</li>
            <li>Giriş empedansını ($Z_i$),</li>
            <li>Yüke en yakın gerilim maksimumunun konumunu bulunuz.</li>
          </ol>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '(a) Normlanmış z_L, Çeper WTG Okuması ve Yansıma Katsayısı Γ',
            prompt: '$z_L = Z_L / R_0$ noktasını ($P_2$) kullanarak $|\\Gamma|$ genliğini, $OP_2$ uzantısının çeperdeki "kaynağa doğru dalga boyları" ($P\'_2$) okumasını ve $\\theta_\\Gamma$ faz açısını (derece) bulunuz.',
            fields: [
              { key: 'magG', label: 'Yansıma genliği $|\\Gamma|$', unit: '', expected: r.magG_book, altExpected: [r.magG], relTol: 0.035, absTol: 0.02 },
              { key: 'wtg2', label: '$P\'_2$ çeper okuması (WTG)', unit: 'λ', expected: r.wtg_P2_book, altExpected: [r.wtg_P2], absTol: 0.004 },
              { key: 'thG', label: 'Faz açısı $\\theta_\\Gamma$', unit: 'derece (°)', expected: r.thetaG_deg_book, altExpected: [r.thetaG_deg], absTol: 1.5 }
            ],
            hint: '$z_L = ' + cx.formatRect(r.zL, 3) + '$. Çeperdeki WTG değerinden açı: $\\theta_\\Gamma = (0.250 - \\text{WTG}_{P\'_2}) \\times 720^\\circ$ (veya radyan olarak $\\times 4\\pi$).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $|\\Gamma| = ${fmt(r.magG_book, 3)}$, &nbsp; $\\text{WTG}(P'_2) = ${r.wtg_P2_book.toFixed(3)}\\lambda$, &nbsp; $\\Gamma = ${fmt(r.magG_book, 3)}\\angle ${fmt(r.thetaG_deg_book, 3)}^\\circ$</div>
              <div>1. Normlanmış yük: $z_L = Z_L / R_0 = ${cx.formatRect(r.zL, 3)}$ ($P_2$ noktası).</div>
              <div>2. Merkezden uzaklık $|\\Gamma| = \\overline{OP_2} \\cong ${fmt(r.magG_book, 3)}$ ve çeper uzantısı $P'_2$'de $\\text{WTG} = ${r.wtg_P2_book.toFixed(3)}\\lambda$ okunur.</div>
              <div>3. Sağ uç $0.250\\lambda$ ($0^\\circ$) referansıyla faz açısı ($1\\lambda \\leftrightarrow 720^\\circ$):</div>
              <div>$$\\theta_\\Gamma = (0.250 - ${r.wtg_P2_book.toFixed(3)})\\times 4\\pi\\text{ rad} = ${fmt(r.thetaG_deg_book, 3)}^\\circ \\implies \\Gamma = ${fmt(r.magG_book, 3)}\\angle ${fmt(r.thetaG_deg_book, 3)}^\\circ$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '(b) Duran-Dalga Oranı S',
            prompt: '$|\\Gamma|$-çemberinin sağ pozitif reel ekseni ($OP_{oc}$) kestiği $P_M$ noktasından duran-dalga oranı $S$\'yi belirleyiniz.',
            fields: [
              { key: 'S', label: 'Duran-dalga oranı $S$', unit: 'birimsiz', expected: r.S_book, altExpected: [r.S], relTol: 0.04, absTol: 0.1 }
            ],
            hint: '$P_M$ noktasından geçen $r$-çemberinin değeri doğrudan $S = (1 + |\\Gamma|)/(1 - |\\Gamma|)$ değeridir!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $S = ${fmt(r.S_book, 3)}$</div>
              <div>$|\\Gamma| = ${fmt(r.magG_book, 3)}$ çemberi pozitif reel ekseni $P_M$'de $r = S = ${fmt(r.S_book, 3)}$ noktasında keser ($\\frac{1+${fmt(r.magG_book, 2)}}{1-${fmt(r.magG_book, 2)}} = ${fmt(r.S_book, 3)}$).</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '(c) Giriş Empedansı Z_i = R_i + jX_i',
            prompt: '$P\'_2$ ($' + r.wtg_P2_book.toFixed(3) + '\\lambda$) konumundan saat yönünde ("kaynağa doğru") $' + p.len_lambda + '\\lambda$ ilerleyerek ulaşılan $P\'_3$ çeper okumasını ve $P_3$ noktasındaki gerçek giriş empedansı $Z_i = R_i + jX_i$ bileşenlerini bulunuz.',
            fields: [
              { key: 'wtg3', label: '$P\'_3$ çeper okuması (WTG)', unit: 'λ', expected: r.wtg_P3_book, altExpected: [r.wtg_P3], absTol: 0.004 },
              { key: 'Ri', label: 'Giriş direnci $R_i$', unit: 'Ω', expected: r.Ri_book, altExpected: [r.Zi.re], relTol: 0.05, absTol: 2.0 },
              { key: 'Xi', label: 'Giriş reaktansı $X_i$', unit: 'Ω', expected: r.Xi_book, altExpected: [r.Zi.im], relTol: 0.05, absTol: 3.0 }
            ],
            hint: 'Dış ölçek $0.500\\lambda$\'da sıfırlanır: $(\\text{WTG}_{P\'_2} + ' + p.len_lambda + ') \\bmod 0.500$. Sonra $P_3$\'teki $z_i = r_i + jx_i$ değerini $R_0 = ' + p.R0 + '$ ile çarpın.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\text{WTG}(P'_3) = ${r.wtg_P3_book.toFixed(3)}\\lambda$, &nbsp; $Z_i = ${fmt(r.Ri_book, 3)} + j${fmt(r.Xi_book, 3)}\\;\\Omega$</div>
              <div>1. Çeperde $0.500\\lambda$ geçişine dikkat ederek kaynağa doğru ilerleme:</div>
              <div>$$\\text{WTG}(P'_3) = (${r.wtg_P2_book.toFixed(3)} + ${p.len_lambda}) \\bmod 0.500 = ${r.wtg_P3_book.toFixed(3)}\\lambda$$</div>
              <div>2. $OP'_3$ doğrusunun $|\\Gamma|$-çemberini kestiği $P_3$ noktasında $z_i \\cong ${cx.formatRect(r.zi, 2)}$ okunur:</div>
              <div>$$Z_i = R_0 z_i = ${p.R0}(${cx.formatRect(r.zi, 2)}) \\cong ${fmt(r.Ri_book, 3)} ${r.Xi_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.Xi_book), 3)}\\;\\Omega$$</div>
            `
          },
          {
            id: 's4',
            type: 'numeric',
            title: '(d) Yüke En Yakın Gerilim Maksimumunun Konumu',
            prompt: '$P_2$ yük noktasından kaynağa doğru (saat yönünde) giderken gerilim maksimumu ekseni $P_M$ ($\\text{WTG} = 0.250\\lambda$) ilk kez kaç $\\lambda$ uzakta kesilir?',
            fields: [
              {
                key: 'dvmax',
                label: 'İlk $V_{\\max}$ uzaklığı ($z\'_{\\max} / \\lambda$)',
                unit: 'λ',
                expected: r.d_vmax_book,
                altExpected: [r.d_vmax_lambda],
                absTol: 0.004
              }
            ],
            hint: 'Pozitif reel eksen $P_M$ daima $\\text{WTG} = 0.250\\lambda$ konumundadır! $P\'_2$\'den saat yönünde $0.250\\lambda$\'ya olan mesafeyi hesaplayın.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $z'_{\\max} = ${r.d_vmax_book.toFixed(3)}\\lambda$</div>
              <div>Gerilim maksimumu pozitif reel eksen üzerindeki $P_M$ ($\\text{WTG} = 0.250\\lambda$) noktasında oluşur. $P'_2$ ($${r.wtg_P2_book.toFixed(3)}\\lambda$)'den saat yönünde $P_M$'ye ilk geçiş uzaklığı:</div>
              <div>$$z'_{\\max} = ${r.d_vmax_book.toFixed(3)}\\lambda$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-9 (PDF s. 375–376)
    // =========================================================================
    {
      id: '8-9',
      code: 'Örnek 8-9',
      title: 'Smith Grafiğinde Çap Karşısı Nokta ile Empedanstan Admitans Bulma',
      section: '8-6.1',
      pdfPage: 's. 375–376',
      visualType: 'smith',
      tags: ['Smith Admitans Dönüşümü', 'Çap Karşısı Nokta', 'Normlama Sabiti'],
      strategy: '1) Uygun bir normlama sabiti (ör. $R_0 = 50\\;\\Omega$) seçerek $z = Z / R_0$ hesapla ve $P_1$ noktasını işaretle. 2) Merkez $O$\'dan eşit uzaklıkta çap üzerindeki tam zıt nokta $P_2$\'den $y = g + jb$ değerini oku. 3) $Y = y / R_0$ ile gerçek admitansı milisiemens ($\\text{mS}$) cinsinden bul.',
      statement: function (p) {
        const xStr = p.X >= 0 ? `+ j${p.X}` : `- j${Math.abs(p.X)}`;
        return `
          <p>$Z = ${p.R} ${xStr}\\;(\\Omega)$ veriliyor. Normlama sabiti olarak $R_0 = ${p.R0_norm}\\;(\\Omega)$ seçip Smith grafiğini kullanarak $Y = 1/Z$ admitansını ($\\text{mS}$ cinsinden) bulunuz.</p>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '1. Adım: R₀ = ' + p.R0_norm + ' Ω İle Normlanmış Empedans z (P₁)',
            prompt: '$z = Z / R_0 = r + jx$ normlanmış empedansının reel ($r$) ve sanal ($x$) bileşenlerini bulunuz.',
            fields: [
              { key: 'r', label: 'Normlanmış direnç $r$', unit: '', expected: r.z.re, relTol: 0.02 },
              { key: 'x', label: 'Normlanmış reaktans $x$', unit: '', expected: r.z.im, relTol: 0.02, absTol: 0.01 }
            ],
            hint: 'Hem reel hem sanal kısmı $R_0 = ' + p.R0_norm + '$ değerine bölün.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $z = ${cx.formatRect(r.z, 3)}$ ($P_1$ noktası)</div>
              <div>Keyfi seçilen $R_0 = ${p.R0_norm}\\;\\Omega$ normlama sabitiyle:</div>
              <div>$$z = \\frac{Z}{R_0} = \\frac{${cx.formatRect(r.Z, 3)}}{${p.R0_norm}} = ${cx.formatRect(r.z, 3)}$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '2. Adım: Çap Karşısı P₂ Noktasından y ve Gerçek Admitans Y (mS)',
            prompt: '$P_1$ ve $O$\'dan geçen doğrunun zıt tarafındaki ($\\overline{OP_2} = \\overline{OP_1}$) $P_2$ noktasından $y = g + jb$ okumasını yaparak $Y = y/R_0 = G + jB$ admitansının bileşenlerini <strong>mS</strong> ($10^{-3}\\text{ S}$) cinsinden giriniz.',
            fields: [
              { key: 'G_mS', label: 'İletkenlik $G$', unit: 'mS', expected: r.G_mS_book, altExpected: [r.Y_mS.re], relTol: 0.05, absTol: 0.3 },
              { key: 'B_mS', label: 'Süseptans $B$', unit: 'mS', expected: r.B_mS_book, altExpected: [r.Y_mS.im], relTol: 0.08, absTol: 0.25 }
            ],
            hint: 'Endüktif (+j) bir empedansın tersi kapasitif (−j) bir admitanstır! $P_2$\'deki $y$ değerini $R_0 = ' + p.R0_norm + '$\'ye bölüp $1000$ ile çarparak mS\'ye çevirin.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $y \\cong ${fmt(r.g_book, 3)} ${r.b_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.b_book), 2)}$, &nbsp; $Y = ${fmt(r.G_mS_book, 3)} ${r.B_mS_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.B_mS_book), 3)}\\text{ mS}$</div>
              <div>1. Yandaki Şekil 8-10 çiziminde $P_1$'in orijin $O$'ya göre çap karşısındaki $P_2$ noktasında $y \\cong ${fmt(r.g_book, 3)} ${r.b_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.b_book), 2)}$ okunur (tam analitik: $${cx.formatRect(r.y, 3)}$).</div>
              <div>2. Normlama sabitine bölünerek gerçek admitans elde edilir:</div>
              <div>$$Y = \\frac{1}{R_0}y = \\frac{1}{${p.R0_norm}}(${fmt(r.g_book, 3)} ${r.b_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.b_book), 2)}) = ${fmt(r.G_mS_book, 3)} ${r.B_mS_book >= 0 ? '+ j' : '- j'}${fmt(Math.abs(r.B_mS_book), 3)}\\text{ mS}$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-10 (PDF s. 376–377)
    // =========================================================================
    {
      id: '8-10',
      code: 'Örnek 8-10',
      title: 'Smith Grafiği ile Açık-Devre Hattın Giriş Admitansının Bulunması',
      section: '8-6.1',
      pdfPage: 's. 376–377',
      visualType: 'smith',
      tags: ['Açık-Devre Admitansı', 'Çap Karşısı Geçiş', 'Admitans Grafiği'],
      strategy: '1) Empedans grafiğinde açık-devre ucu en sağdaki $P_{oc}$ ($\\text{WTG} = 0.25\\lambda$) noktasıdır. 2) Çevrede saat yönünde ("kaynağa doğru") $\\ell/\\lambda$ ilerleyerek $P_3$ ($z_i$) noktasına ulaş. 3) $O$\'dan çap karşısındaki $P\'_3$ noktasına geçerek $y_i = jb_i$ oku ve $Y_i = y_i / R_0$ hesapla.',
      statement: function (p) {
        return `
          <p>Smith grafiği kullanarak, uzunluğu <strong>$${p.len_lambda}\\lambda$</strong>, öz empedansı <strong>$${p.R0}\\;(\\Omega)$</strong> olan <strong>açık devre</strong> bir hattın giriş admitansını ($\\text{mS}$ cinsinden) bulunuz.</p>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '1. Adım: P_oc (0.25λ)\'dan P₃\'e İlerleme ve Çap Karşısı P\'₃ Konumu',
            prompt: 'Empedans grafiğinin en sağındaki $P_{oc}$ ($0.25\\lambda$)\'dan kaynağa doğru $' + p.len_lambda + '\\lambda$ ilerlediğinizde $P_3$\'ün WTG okumasını ve orijin $O$\'dan çap karşısına geçtiğinizde $P\'_3$\'ün WTG okumasını bulunuz.',
            fields: [
              { key: 'wtg3', label: '$P_3$ ($z_i$) WTG okuması', unit: 'λ', expected: r.wtg_P3, absTol: 0.003 },
              { key: 'wtg3p', label: '$P\'_3$ ($y_i$) WTG okuması', unit: 'λ', expected: r.wtg_P3_prime, absTol: 0.003 }
            ],
            hint: '$P_3$ için $(0.25 + ' + p.len_lambda + ') \\bmod 0.50$. Çap karşısına geçmek $0.25\\lambda$ eklemektir; böylece $P\'_3$ doğrudan sol uçtan ($0.00\\lambda$) $' + p.len_lambda + '\\lambda$ saat yönünde ilerlenmiş noktaya düşer!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\text{WTG}(P_3) = ${r.wtg_P3.toFixed(2)}\\lambda$, &nbsp; $\\text{WTG}(P'_3) = ${r.wtg_P3_prime.toFixed(2)}\\lambda$</div>
              <div>1. Açık devre $P_{oc}$ ($0.25\\lambda$)'dan kaynağa doğru $${p.len_lambda}\\lambda$ gidildiğinde $P_3$ ($${r.wtg_P3.toFixed(2)}\\lambda$) noktasına ulaşılır.</div>
              <div>2. Orijin $O$'dan çap karşısına geçildiğinde $P'_3$ ($${r.wtg_P3_prime.toFixed(2)}\\lambda$) elde edilir.</div>
              <div><em>Önemli Kısayol (s. 377):</em> Smith grafiğini baştan doğrudan <strong>admitans grafiği</strong> olarak kullansaydık, açık devre ($y_L=0$) en soldaki $0.00\\lambda$'da olacağından tek adımda $${r.wtg_P3_prime.toFixed(2)}\\lambda$'daki $P'_3$'e ulaşırdık!</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '2. Adım: Normlanmış y_i = jb_i ve Giriş Admitansı Y_i (mS)',
            prompt: '$P\'_3$ noktasındaki normlanmış süseptans $b_i$ ($y_i = 0 + jb_i$) değerini ve gerçek giriş admitansı $Y_i = jB_i$ için $B_i$ değerini <strong>mS</strong> cinsinden bulunuz.',
            fields: [
              { key: 'bi', label: 'Normlanmış süseptans $b_i$', unit: 'birimsiz', expected: r.bi_book, altExpected: [r.bi], relTol: 0.04, absTol: 0.015 },
              { key: 'Bi_mS', label: 'Giriş süseptansı $B_i$ ($Y_i = jB_i$)', unit: 'mS', expected: r.Bi_mS_book, altExpected: [r.Bi_mS], relTol: 0.04, absTol: 0.03 }
            ],
            hint: '$y_i = j\\tan(2\\pi \\times ' + p.len_lambda + ')$ ve $Y_i = \\dfrac{y_i}{' + p.R0 + '}\\text{ S} = \\dfrac{1000\\,y_i}{' + p.R0 + '}\\text{ mS}$. Kısa bir açık-devre hat kapasitiftir ($+jB_i$)!',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $y_i = j${fmt(r.bi_book, 3)}$, &nbsp; $Y_i = j${fmt(r.Bi_mS_book, 3)}\\text{ mS}$</div>
              <div>1. $P'_3$ noktasında $y_i = 0 + j${fmt(r.bi_book, 3)}$ okunur.</div>
              <div>2. $R_0 = ${p.R0}\\;\\Omega$ ile bölündüğünde:</div>
              <div>$$Y_i = \\frac{1}{${p.R0}}(0 + j${fmt(r.bi_book, 3)}) = j${fmt(r.Bi_mS_book, 3)}\\text{ mS}$$</div>
            `
          }
        ];
      }
    },

    // =========================================================================
    // ÖRNEK 8-11 (PDF s. 379–380)
    // =========================================================================
    {
      id: '8-11',
      code: 'Örnek 8-11',
      title: 'Kısa-Devre Tek-Saplama ile Empedans Uyumlama (Konum d ve Uzunluk ℓ)',
      section: '8-7',
      pdfPage: 's. 379–380',
      visualType: 'smith',
      tags: ['Empedans Uyumlama', 'Tek-Saplama (Single-Stub)', 'g = 1 Çemberi', 'Admitans Grafiği'],
      strategy: '1) $z_L = Z_L / R_0$ ($P_1$) noktasından çap karşısındaki $y_L$ ($P_2$) noktasına geç ve çeperdeki $P\'_2$ WTG değerini oku. 2) $|\\Gamma|$-çemberinin $g=1$ çemberiyle kesiştiği $P_3(1 + jb_B)$ ve $P_4(1 - jb_B)$ noktalarından iki saplama konumunu ($d_1, d_2$) bul. 3) Admitans grafiğinin en sağındaki kısa-devre noktası $P_{sc}$ ($0.250\\lambda$)\'dan saat yönünde $-jb_B$ ($P\'\'_3$) ve $+jb_B$ ($P\'\'_4$) noktalarına giderek $\\ell_1, \\ell_2$ saplama uzunluklarını belirle.',
      statement: function (p) {
        const xlStr = p.XL >= 0 ? `+ j${p.XL}` : `- j${Math.abs(p.XL)}`;
        return `
          <p><strong>$${p.R0}\\text{-}(\\Omega)$</strong> bir iletim hattı $Z_L = ${p.RL} ${xlStr}\\;(\\Omega)$ yük empedansına bağlanmıştır. Hattı uyumlayacak paralel <strong>kısa-devre saplamanın</strong> olası iki konumunu ($d_1, d_2$) ve uzunluğunu ($\\ell_1, \\ell_2$) dalga boyu ($\\lambda$) cinsinden bulunuz.</p>
        `;
      },
      steps: function (p, r) {
        return [
          {
            id: 's1',
            type: 'numeric',
            title: '1. Adım: z_L (P₁), Çap Karşısı y_L (P₂) ve g = 1 Kesişim Süseptansı |b_B|',
            prompt: '$z_L = Z_L / R_0$ noktasının çap karşısındaki yük admitansı $P_2$ ($y_L$) için çeperdeki $P\'_2$ WTG okumasını ve $|\\Gamma|$-çemberinin $g = 1$ çemberini kestiği $P_3, P_4$ noktalarındaki süseptans büyüklüğü $|b_B|$\'yi ($y_B = 1 \\pm j|b_B|$) bulunuz.',
            fields: [
              { key: 'wtg_yL', label: '$P\'_2$ ($y_L$) WTG okuması', unit: 'λ', expected: r.wtg_yL_book, altExpected: [r.wtg_yL], absTol: 0.004 },
              { key: 'bAbs', label: 'Kesişim süseptansı $|b_B|$', unit: 'birimsiz', expected: r.bAbs_book, altExpected: [r.bAbs], relTol: 0.04, absTol: 0.05 }
            ],
            hint: 'Yandaki Smith admitans grafiğinde mor $P_2$ noktasının çeper uzantısını ve $|\\Gamma|$-çemberinin yeşil $g=1$ çemberini kestiği $P_3(1 + jb_B)$, $P_4(1 - jb_B)$ noktalarını okuyun.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\text{WTG}(P'_2) = ${r.wtg_yL_book.toFixed(3)}\\lambda$, &nbsp; $y_{B1,2} = 1 \\pm j${fmt(r.bAbs_book, 3)}$</div>
              <div>1. $z_L = Z_L / R_0 = ${cx.formatRect(r.zL, 3)}$ ($P_1$) işaretlenir ve orijin $O$'dan çap karşısındaki $P_2$ ($y_L = ${cx.formatRect(r.yL, 3)}$) noktasına geçilir; çeperde $P'_2 = ${r.wtg_yL_book.toFixed(3)}\\lambda$ okunur.</div>
              <div>2. $|\\Gamma|$-çemberi ile $g = 1$ birim iletkenlik çemberinin iki kesişimi:</div>
              <div>$$P_3:\\; y_{B1} = 1 + j${fmt(r.bAbs_book, 3)} \\; (\\text{WTG } ${r.wtg_B1_book.toFixed(3)}\\lambda), \\qquad P_4:\\; y_{B2} = 1 - j${fmt(r.bAbs_book, 3)} \\; (\\text{WTG } ${r.wtg_B2_book.toFixed(3)}\\lambda)$$</div>
            `
          },
          {
            id: 's2',
            type: 'numeric',
            title: '2. Adım: Saplama Konumları d₁ (P₃ İçin) ve d₂ (P₄ İçin)',
            prompt: '$P\'_2$ ($y_L$)\'den saat yönünde ("kaynağa doğru") $P\'_3$ ve $P\'_4$\'e ilerleyerek iki saplama konumunu ($d_1$ ve $d_2$, $\\lambda$ cinsinden) hesaplayınız.',
            fields: [
              { key: 'd1', label: '1. Çözüm konumu $d_1$ ($P_3$ için)', unit: 'λ', expected: r.d1_book, altExpected: [r.d1], absTol: 0.004 },
              { key: 'd2', label: '2. Çözüm konumu $d_2$ ($P_4$ için)', unit: 'λ', expected: r.d2_book, altExpected: [r.d2], absTol: 0.004 }
            ],
            hint: '$P\'_2 = ' + r.wtg_yL_book.toFixed(3) + '\\lambda$\'dan saat yönünde $P\'_3 = ' + r.wtg_B1_book.toFixed(3) + '\\lambda$ ve $P\'_4 = ' + r.wtg_B2_book.toFixed(3) + '\\lambda$ noktalarına saat yönü farklarını alın ($0.500\\lambda$ aşılırsa $+0.500\\lambda$ eklenir).',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $d_1 = ${r.d1_book.toFixed(3)}\\lambda$, &nbsp; $d_2 = ${r.d2_book.toFixed(3)}\\lambda$</div>
              <div>Yükten kaynağa doğru saat yönünde dalga boyu farkları:</div>
              <div>$$P_3 \\text{ için: } d_1 = ${r.d1_book.toFixed(3)}\\lambda, \\qquad P_4 \\text{ için: } d_2 = ${r.d2_book.toFixed(3)}\\lambda$$</div>
            `
          },
          {
            id: 's3',
            type: 'numeric',
            title: '3. Adım: Kısa-Devre Saplama Uzunlukları ℓ₁ ve ℓ₂',
            prompt: 'Sanal kısımları sıfırlamak için $y_{s1} = -j' + fmt(r.bAbs_book, 3) + '$ ($P\'\'_3$) ve $y_{s2} = +j' + fmt(r.bAbs_book, 3) + '$ ($P\'\'_4$) veren kısa-devre saplama uzunlukları $\\ell_1$ ve $\\ell_2$\'yi ($\\lambda$ cinsinden) bulunuz.',
            fields: [
              { key: 'ell1', label: '1. Saplama uzunluğu $\\ell_1$ ($P_3$ ile eşleşen)', unit: 'λ', expected: r.ell1_book, altExpected: [r.ell1], absTol: 0.004 },
              { key: 'ell2', label: '2. Saplama uzunluğu $\\ell_2$ ($P_4$ ile eşleşen)', unit: 'λ', expected: r.ell2_book, altExpected: [r.ell2], absTol: 0.004 }
            ],
            hint: 'Admitans grafiğinde kısa-devre $P_{sc}$ en sağ uçtadır ($\\text{WTG} = 0.250\\lambda$)! $0.250\\lambda$\'dan saat yönünde $P\'\'_3$ ($' + r.wtg_s1_book.toFixed(3) + '\\lambda$) ve $P\'\'_4$ ($' + r.wtg_s2_book.toFixed(3) + '\\lambda$) noktalarına saat yönü mesafelerini bulun.',
            derivation: `
              <div class="sol-quick">⚡ <strong>Cevap:</strong> $\\ell_1 = ${r.ell1_book.toFixed(3)}\\lambda$ (1. çözüm çifti: $d_1=${r.d1_book.toFixed(3)}\\lambda, \\ell_1=${r.ell1_book.toFixed(3)}\\lambda$), &nbsp; $\\ell_2 = ${r.ell2_book.toFixed(3)}\\lambda$</div>
              <div>1. Admitans grafiğinin en sağındaki kısa-devre noktası $P_{sc}$ ($0.250\\lambda$)'dan başlanır:</div>
              <div>2. $P_3$ ($1 + j${fmt(r.bAbs_book, 3)}$) için gereken $y_{s1} = -j${fmt(r.bAbs_book, 3)}$ alt yarıdaki $P''_3$ ($${r.wtg_s1_book.toFixed(3)}\\lambda$) noktasındadır:</div>
              <div>$$\\ell_1 = (${r.wtg_s1_book.toFixed(3)} - 0.250)\\lambda = ${r.ell1_book.toFixed(3)}\\lambda$$</div>
              <div>3. $P_4$ ($1 - j${fmt(r.bAbs_book, 3)}$) için gereken $y_{s2} = +j${fmt(r.bAbs_book, 3)}$ üst yarıdaki $P''_4$ ($${r.wtg_s2_book.toFixed(3)}\\lambda$) noktasındadır ($0.500\\lambda$'dan dolanarak):</div>
              <div>$$\\ell_2 = (0.250 + ${r.wtg_s2_book.toFixed(3)})\\lambda = ${r.ell2_book.toFixed(3)}\\lambda$$</div>
              <div><em>Mühendislik Seçimi:</em> Başka pratik kısıt yoksa daha kısa hat ve saplama gerektiren $(d_1 = ${r.d1_book.toFixed(3)}\\lambda,\\; \\ell_1 = ${r.ell1_book.toFixed(3)}\\lambda)$ çözümü tercih edilir!</div>
            `
          }
        ];
      }
    }
  ];

  global.EM8Examples = examples;
})(typeof window !== 'undefined' ? window : globalThis);
