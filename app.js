(function () {
  'use strict';

  const STORAGE_KEY = 'em_ch8_studio_state_v1';

  const M = window.EM8Math;
  const cx = M.cx;
  const smith = M.smith;
  const SmithUI = window.EM8Smith;
  const Sims = window.EM8Sims;
  const Lessons = window.EM8Lessons || [];
  const Examples = window.EM8Examples || [];
  const DualityPairs = window.EM8DualityPairs || [];
  const Flashcards = window.EM8Flashcards || [];
  const FormulaSheet = window.EM8FormulaSheet || [];

  let savedState = loadState();
  applyTheme(savedState.theme || 'dark');

  let activeTab = 'lessons'; // 'lessons' | 'examples' | 'workbench' | 'arena' | 'formulas'
  let activeLessonId = Lessons.length ? Lessons[0].id : null;
  let activeExampleId = Examples.length ? Examples[0].id : null;
  let navFilter = '';
  let formulaQuery = '';

  // Arena alt sekmesi: 'tuner' | 'duality' | 'flashcards'
  let arenaMode = 'tuner';
  let fcIdx = 0;
  let fcFlipped = false;
  let fcOnlyUnmastered = false;

  // İkizlik oyunu durumu
  let dualityState = {
    selectedCh7: null,
    matchedIds: {},
    lastInsight: 'Soldan bir 7. Bölüm (Düzlem Dalga) büyüklüğü, sağdan onun 8. Bölüm (İletim Hattı) ikizini seçin!'
  };

  // Kör Saplama Ayarlayıcı Oyunu durumu
  let tunerGame = {
    R0: 50,
    RL: 35,
    XL: -47.5, // Başlangıç: Örnek 8-11!
    d_lam: 0.14,
    ell_lam: 0.20,
    showTargetHint: false,
    solvedCount: 0
  };

  // Canlı Smith VNA Tezgâhı durumu
  let vnaState = {
    R0: 50,
    zL: { re: 0.70, im: -0.95 }, // Varsayılan: Örnek 8-11 / genel
    len_lambda: 0.18,
    showSWR: true,
    showAdmittanceChord: true,
    showRotatedGrid: false,
    showStubMatch: true
  };

  // Örnek oturum durumları (parametreler, girilen cevaplar, açık çözümler, Smith adım indeksi)
  const exampleSessions = {};
  const lessonQuizAnswers = {};
  let activeCleanups = [];

  // Hesaplayıcı durumu
  let lastFocusedInput = null;
  let lastCalcVal = null;
  const calcHistory = [];

  function runCleanups() {
    activeCleanups.forEach(function (fn) {
      try {
        if (typeof fn === 'function') fn();
      } catch (e) {
        // yoksay
      }
    });
    activeCleanups = [];
  }

  function defaultState() {
    return {
      theme: 'dark',
      completedLessons: {},
      completedExamples: {},
      masteredCards: {},
      notes: {},
      mistakes: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      return {
        theme: p.theme === 'light' ? 'light' : 'dark',
        completedLessons: p.completedLessons || {},
        completedExamples: p.completedExamples || {},
        masteredCards: p.masteredCards || {},
        notes: p.notes || {},
        mistakes: Array.isArray(p.mistakes) ? p.mistakes : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
    } catch (e) {
      // yoksay
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
      btn.textContent = theme === 'light' ? '🌙 Gece VNA' : '☀️ Aydınlık';
    }
  }

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false
      });
    } catch (e) {
      // yoksay
    }
  }

  function recordMistake(id, title, hint, target) {
    const now = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const found = savedState.mistakes.find(function (m) {
      return m.id === id;
    });
    if (found) {
      found.count += 1;
      found.lastAt = now;
    } else {
      savedState.mistakes.unshift({
        id: id,
        title: title,
        hint: hint,
        count: 1,
        lastAt: now,
        target: target || null
      });
    }
    saveState();
    updateTopBadges();
  }

  function updateTopBadges() {
    const lDone = Object.keys(savedState.completedLessons).length;
    const eDone = Object.keys(savedState.completedExamples).length;
    const cDone = Object.keys(savedState.masteredCards).length;

    const bL = document.getElementById('badge-lessons');
    const bE = document.getElementById('badge-examples');
    const bC = document.getElementById('badge-cards');
    const sL = document.getElementById('stat-lessons');
    const sE = document.getElementById('stat-examples');
    const mP = document.getElementById('mistake-count-pill');

    if (bL) bL.textContent = `${lDone}/${Lessons.length}`;
    if (bE) bE.textContent = `${eDone}/${Examples.length}`;
    if (bC) bC.textContent = `${cDone}/${Flashcards.length}`;
    if (sL) sL.textContent = `${lDone}/${Lessons.length}`;
    if (sE) sE.textContent = `${eDone}/${Examples.length}`;
    if (mP) mP.textContent = String(savedState.mistakes.length);
  }

  // =========================================================================
  // SOL KENAR ÇUBUĞU NAVİGASYONU
  // =========================================================================
  function renderSidebar() {
    document.querySelectorAll('.mode-tab').forEach(function (btn) {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    const navEl = document.getElementById('nav-list');
    const searchWrap = document.getElementById('sidebar-search-wrap');
    const q = navFilter.trim().toLowerCase();

    if (activeTab === 'lessons') {
      searchWrap.classList.remove('hidden');
      const list = Lessons.filter(function (l) {
        return !q || l.title.toLowerCase().includes(q) || l.code.toLowerCase().includes(q);
      });
      navEl.innerHTML = list
        .map(function (l) {
          const done = !!savedState.completedLessons[l.id];
          const act = l.id === activeLessonId;
          return `
            <button type="button" class="nav-item ${act ? 'active' : ''}" data-nav-lesson="${l.id}">
              <span class="nav-code">${l.code}</span>
              <div class="nav-title-wrap">
                <div class="nav-title">${l.title}</div>
                <div class="nav-meta">${l.pdfPages} • ${l.readTime}${l.labType ? ' • 🔬 Canlı Lab' : ''}</div>
              </div>
              ${done ? '<span class="nav-check">✓</span>' : ''}
            </button>
          `;
        })
        .join('');

      navEl.querySelectorAll('[data-nav-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeLessonId = btn.getAttribute('data-nav-lesson');
          closeMobileSidebar();
          renderSidebar();
          renderMain();
        });
      });
    } else if (activeTab === 'examples') {
      searchWrap.classList.remove('hidden');
      const list = Examples.filter(function (ex) {
        return (
          !q ||
          ex.title.toLowerCase().includes(q) ||
          ex.code.toLowerCase().includes(q) ||
          (ex.tags || []).some(function (t) {
            return t.toLowerCase().includes(q);
          })
        );
      });
      navEl.innerHTML = list
        .map(function (ex) {
          const done = !!savedState.completedExamples[ex.id];
          const act = ex.id === activeExampleId;
          return `
            <button type="button" class="nav-item ${act ? 'active' : ''}" data-nav-ex="${ex.id}">
              <span class="nav-code">${ex.id}</span>
              <div class="nav-title-wrap">
                <div class="nav-title">${ex.title}</div>
                <div class="nav-meta">${ex.pdfPage} • Bölüm ${ex.section}${ex.visualType === 'smith' ? ' • 🧭 Canlı Smith' : ''}</div>
              </div>
              ${done ? '<span class="nav-check">✓</span>' : ''}
            </button>
          `;
        })
        .join('');

      navEl.querySelectorAll('[data-nav-ex]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeExampleId = btn.getAttribute('data-nav-ex');
          closeMobileSidebar();
          renderSidebar();
          renderMain();
        });
      });
    } else if (activeTab === 'workbench') {
      searchWrap.classList.add('hidden');
      const presets = [
        { label: 'Örnek 8-11: Tek-Saplama (35 − j47.5 Ω)', r0: 50, rl: 35, xl: -47.5, len: 0.059, stub: true },
        { label: 'Örnek 8-8: Tam Smith Analizi (260 + j180 Ω)', r0: 100, rl: 260, xl: 180, len: 0.434, stub: false },
        { label: 'Örnek 8-7: Kısa-Devre Hat (0.10λ)', r0: 50, rl: 0, xl: 0, len: 0.10, stub: false },
        { label: 'Örnek 8-9: Empedans → Admitans (95 + j20 Ω)', r0: 50, rl: 95, xl: 20, len: 0.25, stub: false },
        { label: 'Örnek 8-5: Yarıklı Hat Yükü (30 − j40 Ω)', r0: 50, rl: 30, xl: -40, len: 0.125, stub: true },
        { label: 'Örnek 8-6: Hava Hattı (25 + j25 Ω)', r0: 50, rl: 25, xl: 25, len: 0.20, stub: true }
      ];
      navEl.innerHTML = `
        <div style="padding:6px 6px 4px;font-size:11.5px;font-weight:700;color:var(--accent)">HIZLI KİTAP ÖRNEĞİ YÜKLE</div>
        ${presets
          .map(function (p, i) {
            return `
              <button type="button" class="nav-item" data-vna-preset="${i}">
                <span class="nav-code">🧭</span>
                <div class="nav-title-wrap">
                  <div class="nav-title">${p.label}</div>
                  <div class="nav-meta">R₀=${p.r0}Ω • ℓ=${p.len}λ</div>
                </div>
              </button>
            `;
          })
          .join('')}
      `;
      navEl.querySelectorAll('[data-vna-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const p = presets[parseInt(btn.getAttribute('data-vna-preset'), 10)];
          vnaState.R0 = p.r0;
          vnaState.zL = { re: p.rl / p.r0, im: p.xl / p.r0 };
          vnaState.len_lambda = p.len;
          vnaState.showStubMatch = p.stub;
          closeMobileSidebar();
          renderMain();
        });
      });
    } else if (activeTab === 'arena') {
      searchWrap.classList.add('hidden');
      const modes = [
        { id: 'tuner', code: '🎛️', title: 'Kör Saplama Ayarlayıcı', meta: 'Canlı SWR = 1.00 Uyumlama Oyunu' },
        { id: 'duality', code: '🌉', title: 'Bölüm 7 ↔ 8 İkizlik Köprüsü', meta: 'Düzlem Dalga ↔ İletim Hattı Eşleştirme' },
        { id: 'flashcards', code: '🃏', title: '24 Akıllı Kavram Kartı', meta: 'Ters Çevir & Pekiştir' }
      ];
      navEl.innerHTML = modes
        .map(function (m) {
          return `
            <button type="button" class="nav-item ${arenaMode === m.id ? 'active' : ''}" data-arena-nav="${m.id}">
              <span class="nav-code">${m.code}</span>
              <div class="nav-title-wrap">
                <div class="nav-title">${m.title}</div>
                <div class="nav-meta">${m.meta}</div>
              </div>
            </button>
          `;
        })
        .join('');
      navEl.querySelectorAll('[data-arena-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          arenaMode = btn.getAttribute('data-arena-nav');
          closeMobileSidebar();
          renderSidebar();
          renderMain();
        });
      });
    } else {
      // formulas
      searchWrap.classList.add('hidden');
      navEl.innerHTML = FormulaSheet.map(function (g, idx) {
        return `
          <button type="button" class="nav-item" data-fgroup="${idx}">
            <span class="nav-code">📐</span>
            <div class="nav-title-wrap">
              <div class="nav-title">${g.group}</div>
              <div class="nav-meta">${g.items.length} temel bağıntı</div>
            </div>
          </button>
        `;
      }).join('');
      navEl.querySelectorAll('[data-fgroup]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const el = document.getElementById('fgroup-' + btn.getAttribute('data-fgroup'));
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          closeMobileSidebar();
        });
      });
    }

    updateTopBadges();
  }

  function closeMobileSidebar() {
    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('open');
  }

  // =========================================================================
  // ANA İÇERİK YÖNLENDİRİCİSİ
  // =========================================================================
  function renderMain() {
    runCleanups();
    const area = document.getElementById('content-area');
    const bc = document.getElementById('breadcrumb');

    if (activeTab === 'lessons') {
      renderLessonView(area, bc);
    } else if (activeTab === 'examples') {
      renderExampleView(area, bc);
    } else if (activeTab === 'workbench') {
      renderWorkbenchView(area, bc);
    } else if (activeTab === 'arena') {
      renderArenaView(area, bc);
    } else {
      renderFormulasView(area, bc);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // =========================================================================
  // 1. GÖRÜNÜM: KONU ANLATIMI + GÖMÜLÜ CANLI LABORATUVARLAR
  // =========================================================================
  function renderLessonView(area, bc) {
    const idx = Math.max(
      0,
      Lessons.findIndex(function (l) {
        return l.id === activeLessonId;
      })
    );
    const lesson = Lessons[idx];
    if (!lesson) return;
    activeLessonId = lesson.id;
    bc.textContent = `8. Bölüm • Kısım ${lesson.code} — ${lesson.title}`;

    const isDone = !!savedState.completedLessons[lesson.id];
    const prevL = idx > 0 ? Lessons[idx - 1] : null;
    const nextL = idx < Lessons.length - 1 ? Lessons[idx + 1] : null;
    const noteVal = savedState.notes[lesson.id] || '';

    const exChips = (lesson.relatedExamples || [])
      .map(function (exId) {
        return `<button type="button" class="btn btn-sm btn-purple" data-goto-ex="${exId}">✍️ Örnek ${exId}'i Çöz →</button>`;
      })
      .join('');

    area.innerHTML = `
      <section class="lesson-header-card">
        <div class="lesson-kicker-row">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="sec-pill">KISIM ${lesson.code}</span>
            <span class="dim-note">📄 Kitap ${lesson.pdfPages} • ⏱️ ${lesson.readTime}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${exChips}
            <button type="button" class="btn btn-sm ${isDone ? 'btn-emerald' : 'btn-primary'}" id="btn-mark-lesson">
              ${isDone ? '✓ Tamamlandı' : 'Konuyu Tamamla ✓'}
            </button>
          </div>
        </div>
        <h2 class="lesson-title">${lesson.title}</h2>
        <div class="core-idea-banner"><strong>💡 Tek Cümlede Öz:</strong> ${lesson.coreIdea}</div>
      </section>

      <article class="lesson-body-card">
        ${lesson.html}
      </article>

      ${lesson.labType ? '<div id="lesson-lab-mount"></div>' : ''}

      ${
        lesson.quiz
          ? `
        <section class="quiz-card" id="lesson-quiz-card">
          <div class="hero-kicker">HIZLI KAVRAMA KONTROLÜ</div>
          <h4 style="margin:4px 0 6px">${lesson.quiz.question}</h4>
          <div class="quiz-options" id="lesson-quiz-opts">
            ${lesson.quiz.options
              .map(function (opt, oi) {
                return `<button type="button" class="quiz-opt-btn" data-qopt="${oi}">${opt}</button>`;
              })
              .join('')}
          </div>
          <div class="hidden" id="lesson-quiz-exp" style="margin-top:12px"></div>
        </section>
      `
          : ''
      }

      <section class="quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <strong>📝 Kişisel Çalışma Notum (${lesson.code})</strong>
          <span class="dim-note">Tarayıcıda otomatik kaydedilir</span>
        </div>
        <textarea id="lesson-note-area" class="calc-input" rows="2" placeholder="Bu kısımla ilgili kendi ipucunuzu veya özetinizi buraya not düşebilirsiniz...">${noteVal}</textarea>
      </section>

      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:18px">
        ${
          prevL
            ? `<button type="button" class="btn" id="btn-prev-lesson">← ${prevL.code}: ${prevL.title}</button>`
            : '<span></span>'
        }
        ${
          nextL
            ? `<button type="button" class="btn btn-primary" id="btn-next-lesson">${nextL.code}: ${nextL.title} →</button>`
            : `<button type="button" class="btn btn-primary" id="btn-go-examples-end">✍️ Çözümlü Örneklere Geç →</button>`
        }
      </div>
    `;

    // Canlı laboratuvar bağlama
    if (lesson.labType) {
      const mountEl = document.getElementById('lesson-lab-mount');
      let cleanup = null;
      if (lesson.labType === '3d-line') cleanup = Sims.mount3DTransmissionLineLab(mountEl);
      else if (lesson.labType === 'dispersion') cleanup = Sims.mountDistortionDispersionLab(mountEl);
      else if (lesson.labType === 'open-short') cleanup = Sims.mountOpenShortReactanceLab(mountEl);
      else if (lesson.labType === 'slotted-line') cleanup = Sims.mountSlottedLineOscilloscope(mountEl);
      if (cleanup) activeCleanups.push(cleanup);
    }

    renderMath(area);

    document.getElementById('btn-mark-lesson').addEventListener('click', function () {
      if (savedState.completedLessons[lesson.id]) {
        delete savedState.completedLessons[lesson.id];
      } else {
        savedState.completedLessons[lesson.id] = true;
      }
      saveState();
      renderSidebar();
      renderLessonView(area, bc);
    });

    area.querySelectorAll('[data-goto-ex]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeExampleId = btn.getAttribute('data-goto-ex');
        activeTab = 'examples';
        renderSidebar();
        renderMain();
      });
    });

    if (lesson.quiz) {
      const expEl = document.getElementById('lesson-quiz-exp');
      area.querySelectorAll('[data-qopt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const picked = parseInt(btn.getAttribute('data-qopt'), 10);
          lessonQuizAnswers[lesson.id] = picked;
          area.querySelectorAll('[data-qopt]').forEach(function (b, bi) {
            b.classList.remove('correct', 'wrong');
            if (bi === lesson.quiz.correctIndex) b.classList.add('correct');
            else if (bi === picked) b.classList.add('wrong');
          });
          expEl.classList.remove('hidden');
          const ok = picked === lesson.quiz.correctIndex;
          expEl.className = 'callout ' + (ok ? 'callout-tip' : 'callout-warn');
          expEl.innerHTML = `<strong>${ok ? '✓ Harika!' : '💡 Açıklama:'}</strong> ${lesson.quiz.explanation}`;
          renderMath(expEl);
        });
      });
    }

    const noteArea = document.getElementById('lesson-note-area');
    noteArea.addEventListener('input', function () {
      savedState.notes[lesson.id] = noteArea.value;
      saveState();
    });

    const prevBtn = document.getElementById('btn-prev-lesson');
    if (prevBtn && prevL) {
      prevBtn.addEventListener('click', function () {
        activeLessonId = prevL.id;
        renderSidebar();
        renderMain();
      });
    }
    const nextBtn = document.getElementById('btn-next-lesson');
    if (nextBtn && nextL) {
      nextBtn.addEventListener('click', function () {
        savedState.completedLessons[lesson.id] = true;
        saveState();
        activeLessonId = nextL.id;
        renderSidebar();
        renderMain();
      });
    }
    const goExBtn = document.getElementById('btn-go-examples-end');
    if (goExBtn) {
      goExBtn.addEventListener('click', function () {
        savedState.completedLessons[lesson.id] = true;
        saveState();
        activeTab = 'examples';
        renderSidebar();
        renderMain();
      });
    }
  }

  // =========================================================================
  // 2. GÖRÜNÜM: 11 ÇÖZÜMLÜ ÖRNEK (ESNEK, KİLİTSİZ, ANINDA ÇÖZÜM + CANLI GÖRSEL)
  // =========================================================================
  function getExampleSession(exId) {
    const mathDef = M.examples[exId];
    if (!exampleSessions[exId]) {
      const p = mathDef.originalParams();
      exampleSessions[exId] = {
        params: p,
        computed: mathDef.compute(p),
        inputs: {},
        choices: {},
        stepStatus: {},   // 'solved' | 'revealed'
        openHints: {},
        openSol: {},
        smithStep: 99     // 99 = tam çizim
      };
    }
    return exampleSessions[exId];
  }

  function renderExampleView(area, bc) {
    const exIdx = Math.max(
      0,
      Examples.findIndex(function (e) {
        return e.id === activeExampleId;
      })
    );
    const ex = Examples[exIdx];
    if (!ex) return;
    activeExampleId = ex.id;
    bc.textContent = `8. Bölüm • Çözümlü ${ex.code} (${ex.pdfPage}) — ${ex.title}`;

    const sess = getExampleSession(ex.id);
    const steps = ex.steps(sess.params, sess.computed);
    const allOpen = steps.every(function (s) {
      return !!sess.openSol[s.id];
    });
    const prevEx = exIdx > 0 ? Examples[exIdx - 1] : null;
    const nextEx = exIdx < Examples.length - 1 ? Examples[exIdx + 1] : null;

    area.innerHTML = `
      <div class="ex-toolbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="sec-pill">${ex.code} • ${ex.pdfPage}</span>
          <span class="dim-note">${sess.params.isOriginal ? '📕 Kitaptaki Orijinal Değerler' : '🎲 Rastgele Pekiştirme Varyasyonu'}</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-warn" id="btn-ex-toggle-all">
            ${allOpen ? '🙈 Tüm Çözümleri Gizle' : '⚡ Tüm Cevapları & Çözümleri Gör'}
          </button>
          <button type="button" class="btn btn-sm btn-purple" id="btn-ex-variation">
            🎲 Yeni Sayılarla Dene
          </button>
          ${
            !sess.params.isOriginal
              ? `<button type="button" class="btn btn-sm" id="btn-ex-original">📕 Kitap Değerlerine Dön</button>`
              : ''
          }
          ${
            ['8-5', '8-6', '8-7', '8-8', '8-9', '8-10', '8-11'].indexOf(ex.id) >= 0
              ? `<button type="button" class="btn btn-sm btn-emerald" id="btn-ex-open-vna">🧭 Smith Tezgâhında Aç</button>`
              : ''
          }
        </div>
      </div>

      <div class="example-layout">
        <!-- Sol Sütun: Problem Metni + Kilitsiz Esnek Adımlar -->
        <div>
          <section class="ex-statement-card">
            <h2 style="margin:0 0 10px;font-size:21px">${ex.code}: ${ex.title}</h2>
            <div class="ex-statement-body">${ex.statement(sess.params)}</div>
            <details style="margin-top:10px">
              <summary style="cursor:pointer;font-weight:700;color:var(--purple);font-size:13.5px">🧭 Çözüm Yol Haritasını Gör (Strateji)</summary>
              <div class="strategy-box">${ex.strategy}</div>
            </details>
          </section>

          <div id="ex-steps-container">
            ${steps
              .map(function (st, sIndex) {
                const status = sess.stepStatus[st.id] || '';
                const statusTxt =
                  status === 'solved'
                    ? '✓ Doğru Çözüldü'
                    : status === 'revealed'
                    ? '👁️ Çözüm İncelendi'
                    : `Adım ${sIndex + 1} / ${steps.length}`;
                const hintOpen = !!sess.openHints[st.id];
                const solOpen = !!sess.openSol[st.id];

                let bodyHtml = '';
                if (st.type === 'choice') {
                  const curPick = sess.choices[st.id] || '';
                  bodyHtml = `
                    <div class="choice-list" data-choice-step="${st.id}">
                      ${st.options
                        .map(function (opt) {
                          return `
                            <label class="choice-option ${curPick === opt.id ? 'selected' : ''}" data-opt-id="${opt.id}">
                              <input type="radio" name="ch_${ex.id}_${st.id}" value="${opt.id}" ${curPick === opt.id ? 'checked' : ''} />
                              <span>${opt.label}</span>
                            </label>
                          `;
                        })
                        .join('')}
                    </div>
                  `;
                } else {
                  bodyHtml = `
                    <div class="fields-grid">
                      ${st.fields
                        .map(function (f) {
                          const fKey = st.id + ':' + f.key;
                          const val = sess.inputs[fKey] !== undefined ? sess.inputs[fKey] : '';
                          return `
                            <div class="field-item" id="fwrap-${st.id}-${f.key}">
                              <label class="field-label" for="finp-${st.id}-${f.key}">${f.label}</label>
                              <div class="field-input-row">
                                <input
                                  type="text"
                                  class="ans-input"
                                  id="finp-${st.id}-${f.key}"
                                  data-step-id="${st.id}"
                                  data-field-key="${f.key}"
                                  value="${val}"
                                  placeholder="Değer veya ifade..."
                                  autocomplete="off"
                                />
                                ${f.unit ? `<span class="field-unit">${f.unit}</span>` : ''}
                              </div>
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  `;
                }

                return `
                  <section class="step-card ${status}" id="step-card-${st.id}" data-step-index="${sIndex}">
                    <div class="step-header">
                      <h3 class="step-title">${st.title}</h3>
                      <span class="step-status-pill">${statusTxt}</span>
                    </div>
                    <div style="font-size:14px">${st.prompt}</div>
                    ${bodyHtml}
                    <div class="step-actions">
                      <button type="button" class="btn btn-sm btn-primary" data-check-step="${st.id}">✓ Kontrol Et</button>
                      <button type="button" class="btn btn-sm" data-hint-step="${st.id}">💡 İpucu</button>
                      <button type="button" class="btn btn-sm btn-warn" data-reveal-step="${st.id}">
                        ${solOpen ? '🙈 Çözümü Gizle' : '⚡ Cevabı Doldur & Çözümü Gör'}
                      </button>
                    </div>
                    <div id="fb-${st.id}"></div>
                    <div class="hint-drawer ${hintOpen ? '' : 'hidden'}" id="hint-${st.id}">
                      <strong>💡 İpucu:</strong> ${st.hint}
                    </div>
                    <div class="derivation-drawer ${solOpen ? '' : 'hidden'}" id="sol-${st.id}">
                      ${st.derivation}
                    </div>
                  </section>
                `;
              })
              .join('')}
          </div>

          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px">
            ${prevEx ? `<button type="button" class="btn" id="btn-prev-ex">← ${prevEx.code}</button>` : '<span></span>'}
            ${nextEx ? `<button type="button" class="btn btn-primary" id="btn-next-ex">Sonraki: ${nextEx.code} →</button>` : '<span></span>'}
          </div>
        </div>

        <!-- Sağ Sütun: Canlı Etkileşimli Smith Grafiği / Görsel Eşlikçi -->
        <aside class="example-visual-sticky">
          ${
            ex.visualType === 'smith'
              ? `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
                  <div>
                    <span class="lab-badge">CANLI SMİTH ÇİZİM OYNATICISI</span>
                    <h4 style="margin:3px 0 0;font-size:14.5px">${ex.code} Adım Adım Grafik</h4>
                  </div>
                  <div class="lab-type-pills" id="ex-smith-step-pills">
                    ${steps
                      .map(function (_, si) {
                        return `<button type="button" class="pill-btn ${sess.smithStep === si ? 'active' : ''}" data-sstep="${si}">Adım ${si + 1}</button>`;
                      })
                      .join('')}
                    <button type="button" class="pill-btn ${sess.smithStep === 99 ? 'active' : ''}" data-sstep="99">Tümü</button>
                  </div>
                </div>
                <canvas class="smith-canvas" id="ex-smith-canvas"></canvas>
                <div class="hover-readout-bar" id="ex-smith-hover">🖱️ Grafiğin üzerinde gezinerek herhangi bir noktanın (z, y, |Γ|, WTG) değerlerini canlı okuyabilirsiniz.</div>
              `
              : `
                <div style="margin-bottom:10px">
                  <span class="lab-badge">CANLI FİZİKSEL GÖRSELLEŞTİRME</span>
                  <h4 style="margin:3px 0 0;font-size:14.5px">${ex.code} Parametrik Diyagramı</h4>
                </div>
                <div class="lab-canvas-wrap">
                  <canvas class="lab-canvas" id="ex-comp-canvas" style="height:230px"></canvas>
                </div>
                <div class="dim-note" style="margin-top:10px">
                  💡 <strong>Esnek Çalışma İpucu:</strong> Kutulara doğrudan sayı veya matematiksel ifade (ör. <code>2*pi/3</code>, <code>50/51*0.3</code>) yazabilirsiniz. Takıldığınız anda <strong>⚡ Cevabı Doldur &amp; Çözümü Gör</strong> düğmesiyle hiç vakit kaybetmeden adımı açıp devam edebilirsiniz.
                </div>
              `
          }
        </aside>
      </div>
    `;

    renderMath(area);

    // Sağ görsel bağlama
    let exSmithCtrl = null;
    if (ex.visualType === 'smith') {
      const sCanvas = document.getElementById('ex-smith-canvas');
      const hoverBar = document.getElementById('ex-smith-hover');
      exSmithCtrl = SmithUI.createSmithCanvasController(sCanvas, {
        interactive: true,
        onHoverDiskPoint: function (W) {
          const z = smith.diskToNorm(W);
          const y = cx.inv(z);
          const wtg = smith.diskToWTG(W);
          hoverBar.textContent = `İmleç: z = ${cx.formatRect(z, 2)} | y = ${cx.formatRect(y, 2)} | |Γ| = ${cx.abs(W).toFixed(2)} | WTG = ${wtg.toFixed(3)}λ`;
        }
      });
      exSmithCtrl.setOverlays(SmithUI.buildExampleSmithOverlay(ex.id, sess.params, sess.computed, sess.smithStep));
      activeCleanups.push(exSmithCtrl.destroy);

      area.querySelectorAll('#ex-smith-step-pills .pill-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          sess.smithStep = parseInt(btn.getAttribute('data-sstep'), 10);
          area.querySelectorAll('#ex-smith-step-pills .pill-btn').forEach(function (b) {
            b.classList.remove('active');
          });
          btn.classList.add('active');
          exSmithCtrl.setOverlays(SmithUI.buildExampleSmithOverlay(ex.id, sess.params, sess.computed, sess.smithStep));
        });
      });
    } else {
      const cCanvas = document.getElementById('ex-comp-canvas');
      const drawComp = function () {
        Sims.mountExampleCompanionCanvas(cCanvas, ex.id, sess.params, sess.computed);
      };
      setTimeout(drawComp, 0);
      window.addEventListener('resize', drawComp);
      activeCleanups.push(function () {
        window.removeEventListener('resize', drawComp);
      });
    }

    function checkAllCompleted() {
      const doneAll = steps.every(function (s) {
        return sess.stepStatus[s.id] === 'solved' || sess.stepStatus[s.id] === 'revealed';
      });
      if (doneAll) {
        savedState.completedExamples[ex.id] = true;
        saveState();
        updateTopBadges();
        renderSidebar();
      }
    }

    function fillStepAnswers(st) {
      if (st.type === 'choice') {
        sess.choices[st.id] = st.correctOption;
        const wrap = area.querySelector(`[data-choice-step="${st.id}"]`);
        if (wrap) {
          wrap.querySelectorAll('.choice-option').forEach(function (lbl) {
            const oid = lbl.getAttribute('data-opt-id');
            const inp = lbl.querySelector('input');
            lbl.classList.toggle('selected', oid === st.correctOption);
            if (inp) inp.checked = oid === st.correctOption;
          });
        }
      } else {
        st.fields.forEach(function (f) {
          const valStr = String(M.roundTo(f.expected, 4));
          sess.inputs[st.id + ':' + f.key] = valStr;
          const inp = document.getElementById(`finp-${st.id}-${f.key}`);
          if (inp) inp.value = valStr;
        });
      }
    }

    // Giriş olayları
    area.querySelectorAll('.ans-input').forEach(function (inp) {
      inp.addEventListener('focus', function () {
        lastFocusedInput = inp;
      });
      inp.addEventListener('input', function () {
        const sid = inp.getAttribute('data-step-id');
        const fk = inp.getAttribute('data-field-key');
        sess.inputs[sid + ':' + fk] = inp.value;
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          const sid = inp.getAttribute('data-step-id');
          const btn = area.querySelector(`[data-check-step="${sid}"]`);
          if (btn) btn.click();
        }
      });
    });

    area.querySelectorAll('[data-choice-step]').forEach(function (wrap) {
      const sid = wrap.getAttribute('data-choice-step');
      wrap.querySelectorAll('.choice-option').forEach(function (lbl) {
        lbl.addEventListener('click', function () {
          const oid = lbl.getAttribute('data-opt-id');
          sess.choices[sid] = oid;
          wrap.querySelectorAll('.choice-option').forEach(function (l) {
            l.classList.toggle('selected', l.getAttribute('data-opt-id') === oid);
          });
        });
      });
    });

    // Kontrol Et butonu
    area.querySelectorAll('[data-check-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.getAttribute('data-step-id') || btn.getAttribute('data-check-step');
        const sIdx = steps.findIndex(function (s) {
          return s.id === sid;
        });
        const st = steps[sIdx];
        if (!st) return;

        const fbEl = document.getElementById('fb-' + sid);
        const cardEl = document.getElementById('step-card-' + sid);
        let allOk = true;

        if (st.type === 'choice') {
          const picked = sess.choices[sid];
          allOk = picked === st.correctOption;
        } else {
          st.fields.forEach(function (f) {
            const raw = sess.inputs[sid + ':' + f.key] || '';
            const res = M.checkNumeric(raw, f.expected, f.relTol, f.absTol, f.altExpected);
            const fWrap = document.getElementById(`fwrap-${sid}-${f.key}`);
            if (fWrap) {
              fWrap.classList.toggle('field-ok', res.ok);
              fWrap.classList.toggle('field-err', !res.ok);
            }
            if (!res.ok) allOk = false;
          });
        }

        if (allOk) {
          sess.stepStatus[sid] = 'solved';
          sess.openSol[sid] = true;
          cardEl.classList.remove('revealed');
          cardEl.classList.add('solved');
          cardEl.querySelector('.step-status-pill').textContent = '✓ Doğru Çözüldü';
          document.getElementById('sol-' + sid).classList.remove('hidden');
          btn.parentElement.querySelector(`[data-reveal-step="${sid}"]`).textContent = '🙈 Çözümü Gizle';
          fbEl.innerHTML = `<div class="feedback-banner feedback-ok">✓ Doğru! Adım adım çözümü aşağıdan inceleyip devam edebilirsiniz.</div>`;
          if (exSmithCtrl) {
            sess.smithStep = sIdx + 1 >= steps.length ? 99 : sIdx + 1;
            exSmithCtrl.setOverlays(SmithUI.buildExampleSmithOverlay(ex.id, sess.params, sess.computed, sess.smithStep));
          }
          checkAllCompleted();
        } else {
          sess.openHints[sid] = true;
          document.getElementById('hint-' + sid).classList.remove('hidden');
          fbEl.innerHTML = `<div class="feedback-banner feedback-err">Henüz tam eşleşmedi — aşağıdaki ipucuna göz atabilir veya hiç vakit kaybetmeden <strong>⚡ Cevabı Doldur &amp; Çözümü Gör</strong> butonuna tıklayabilirsiniz.</div>`;
          recordMistake(`${ex.id}:${sid}`, `${ex.code} — ${st.title}`, st.hint, { tab: 'examples', id: ex.id });
        }
      });
    });

    // İpucu butonu
    area.querySelectorAll('[data-hint-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.getAttribute('data-hint-step');
        sess.openHints[sid] = !sess.openHints[sid];
        document.getElementById('hint-' + sid).classList.toggle('hidden', !sess.openHints[sid]);
      });
    });

    // Tek tıkla Cevabı Doldur & Çözümü Gör butonu (Sıfır Bekleme!)
    area.querySelectorAll('[data-reveal-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.getAttribute('data-reveal-step');
        const sIdx = steps.findIndex(function (s) {
          return s.id === sid;
        });
        const st = steps[sIdx];
        if (!st) return;

        const nextOpen = !sess.openSol[sid];
        sess.openSol[sid] = nextOpen;
        const solEl = document.getElementById('sol-' + sid);
        const cardEl = document.getElementById('step-card-' + sid);

        if (nextOpen) {
          fillStepAnswers(st);
          if (sess.stepStatus[sid] !== 'solved') {
            sess.stepStatus[sid] = 'revealed';
            cardEl.classList.add('revealed');
            cardEl.querySelector('.step-status-pill').textContent = '👁️ Çözüm İncelendi';
          }
          solEl.classList.remove('hidden');
          btn.textContent = '🙈 Çözümü Gizle';
          if (exSmithCtrl) {
            sess.smithStep = sIdx + 1 >= steps.length ? 99 : sIdx + 1;
            exSmithCtrl.setOverlays(SmithUI.buildExampleSmithOverlay(ex.id, sess.params, sess.computed, sess.smithStep));
          }
          checkAllCompleted();
        } else {
          solEl.classList.add('hidden');
          btn.textContent = '⚡ Cevabı Doldur & Çözümü Gör';
        }
      });
    });

    // Üst araç çubuğu: Tüm Çözümleri Aç / Kapat
    document.getElementById('btn-ex-toggle-all').addEventListener('click', function () {
      const targetOpen = !steps.every(function (s) {
        return !!sess.openSol[s.id];
      });
      steps.forEach(function (st) {
        sess.openSol[st.id] = targetOpen;
        if (targetOpen) {
          fillStepAnswers(st);
          if (sess.stepStatus[st.id] !== 'solved') sess.stepStatus[st.id] = 'revealed';
        }
      });
      sess.smithStep = 99;
      if (targetOpen) checkAllCompleted();
      renderExampleView(area, bc);
    });

    // Yeni Varyasyon Üret
    document.getElementById('btn-ex-variation').addEventListener('click', function () {
      const mathDef = M.examples[ex.id];
      const newP = mathDef.generateVariation();
      exampleSessions[ex.id] = {
        params: newP,
        computed: mathDef.compute(newP),
        inputs: {},
        choices: {},
        stepStatus: {},
        openHints: {},
        openSol: {},
        smithStep: 99
      };
      renderExampleView(area, bc);
    });

    const origBtn = document.getElementById('btn-ex-original');
    if (origBtn) {
      origBtn.addEventListener('click', function () {
        delete exampleSessions[ex.id];
        renderExampleView(area, bc);
      });
    }

    const vnaBtn = document.getElementById('btn-ex-open-vna');
    if (vnaBtn) {
      vnaBtn.addEventListener('click', function () {
        const p = sess.params;
        const r = sess.computed;
        if (ex.id === '8-5') {
          vnaState.R0 = p.R0;
          vnaState.zL = cx.scale(r.ZL, 1 / p.R0);
          vnaState.len_lambda = r.zm_m / r.lambda_m;
        } else if (ex.id === '8-6') {
          vnaState.R0 = p.R0;
          vnaState.zL = { re: p.RL / p.R0, im: p.XL / p.R0 };
          vnaState.len_lambda = (p.ell / r.lambda) % 0.5;
        } else if (ex.id === '8-7') {
          vnaState.R0 = p.R0;
          vnaState.zL = { re: 0, im: 0 };
          vnaState.len_lambda = p.len_lambda;
        } else if (ex.id === '8-8') {
          vnaState.R0 = p.R0;
          vnaState.zL = r.zL;
          vnaState.len_lambda = p.len_lambda;
        } else if (ex.id === '8-9') {
          vnaState.R0 = p.R0_norm;
          vnaState.zL = r.z;
          vnaState.len_lambda = 0.25;
        } else if (ex.id === '8-10') {
          vnaState.R0 = p.R0;
          vnaState.zL = { re: 1e6, im: 0 };
          vnaState.len_lambda = p.len_lambda;
        } else if (ex.id === '8-11') {
          vnaState.R0 = p.R0;
          vnaState.zL = r.zL;
          vnaState.len_lambda = r.d1;
          vnaState.showStubMatch = true;
        }
        activeTab = 'workbench';
        renderSidebar();
        renderMain();
      });
    }

    const prevExBtn = document.getElementById('btn-prev-ex');
    if (prevExBtn && prevEx) {
      prevExBtn.addEventListener('click', function () {
        activeExampleId = prevEx.id;
        renderSidebar();
        renderMain();
      });
    }
    const nextExBtn = document.getElementById('btn-next-ex');
    if (nextExBtn && nextEx) {
      nextExBtn.addEventListener('click', function () {
        activeExampleId = nextEx.id;
        renderSidebar();
        renderMain();
      });
    }
  }

  // =========================================================================
  // 3. GÖRÜNÜM: CANLI SMİTH & VNA TEZGÂHI (TAM EKRAN RF SANDBOX)
  // =========================================================================
  function renderWorkbenchView(area, bc) {
    bc.textContent = '8. Bölüm • Canlı Dijital Smith Grafiği & VNA Duran-Dalga Tezgâhı';

    area.innerHTML = `
      <div class="vna-grid">
        <!-- Sol: Büyük Yüksek-DPI Etkileşimli Smith Grafiği -->
        <div class="smith-box-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">
            <div>
              <span class="lab-badge">ETKİLEŞİMLİ SMİTH GRAFİĞİ</span>
              <h3 style="margin:3px 0 0;font-size:16.5px">Yükü Sürükleyin veya Kaydırıcılarla Ayarlayın</h3>
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="pill-btn" id="vna-btn-sc">Kısa Devre</button>
              <button type="button" class="pill-btn" id="vna-btn-match">Uyumlu</button>
              <button type="button" class="pill-btn" id="vna-btn-oc">Açık Devre</button>
            </div>
          </div>
          <canvas class="smith-canvas" id="vna-smith-canvas"></canvas>
          <div class="hover-readout-bar" id="vna-hover-bar">🖱️ Grafik içine tıklayıp sürükleyerek $z_L$ yük noktasını gerçek zamanlı taşıyabilirsiniz!</div>
        </div>

        <!-- Sağ: Canlı Kontroller, Okumalar ve Tek-Saplama Uyumlama + Duran Dalga Karşılaştırması -->
        <div>
          <div class="lesson-body-card" style="padding:18px 20px;margin-bottom:14px">
            <h4 style="margin-top:0">🎛️ Hat &amp; Yük Parametreleri</h4>
            <div class="lab-controls-grid" style="margin-top:8px">
              <label class="ctrl-item">
                <span>Öz Direnç $R_0$: <strong id="vna-r0-lbl">${vnaState.R0} Ω</strong></span>
                <input type="range" id="vna-r0" min="25" max="300" step="5" value="${vnaState.R0}" />
              </label>
              <label class="ctrl-item">
                <span>Normlanmış Direnç $r_L$: <strong id="vna-rl-lbl">${vnaState.zL.re.toFixed(2)}</strong></span>
                <input type="range" id="vna-rl" min="0" max="5" step="0.05" value="${Math.min(5, vnaState.zL.re)}" />
              </label>
              <label class="ctrl-item">
                <span>Normlanmış Reaktans $x_L$: <strong id="vna-xl-lbl">${vnaState.zL.im.toFixed(2)}</strong></span>
                <input type="range" id="vna-xl" min="-4" max="4" step="0.05" value="${Math.max(-4, Math.min(4, vnaState.zL.im))}" />
              </label>
              <label class="ctrl-item">
                <span>Hat Uzunluğu ($z' / \\lambda$): <strong id="vna-len-lbl">${vnaState.len_lambda.toFixed(3)} λ</strong></span>
                <input type="range" id="vna-len" min="0" max="0.5" step="0.002" value="${vnaState.len_lambda}" />
              </label>
            </div>

            <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;font-size:12.8px">
              <label style="cursor:pointer"><input type="checkbox" id="vna-chk-swr" ${vnaState.showSWR ? 'checked' : ''} /> $|\\Gamma|$ (SWR) Çemberi</label>
              <label style="cursor:pointer"><input type="checkbox" id="vna-chk-chord" ${vnaState.showAdmittanceChord ? 'checked' : ''} /> $z_L \\leftrightarrow y_L$ Çap Kirişi ($\\lambda/4$)</label>
              <label style="cursor:pointer"><input type="checkbox" id="vna-chk-grid" ${vnaState.showRotatedGrid ? 'checked' : ''} /> 180° Admitans Izgarası</label>
              <label style="cursor:pointer"><input type="checkbox" id="vna-chk-stub" ${vnaState.showStubMatch ? 'checked' : ''} /> Tek-Saplama Uyumlama ($g=1$)</label>
            </div>

            <div class="metrics-strip" id="vna-metrics" style="margin-top:14px"></div>
          </div>

          <div class="lab-card" style="margin:0">
            <div class="lab-header" style="margin-bottom:8px">
              <div>
                <span class="lab-badge">DURAN DALGA ZARFI KARŞILAŞTIRMASI</span>
                <h4>Uyumsuz Hat $|V(z')|$ (Kehribar) vs Tek-Saplama İle Uyumlanmış Hat (Yeşil)</h4>
              </div>
            </div>
            <div class="lab-canvas-wrap">
              <canvas class="lab-canvas" id="vna-wave-canvas" style="height:195px"></canvas>
            </div>
            <div class="dim-note" id="vna-stub-summary" style="margin-top:8px"></div>
          </div>
        </div>
      </div>
    `;

    renderMath(area);

    const sCanvas = document.getElementById('vna-smith-canvas');
    const wCanvas = document.getElementById('vna-wave-canvas');
    const hoverBar = document.getElementById('vna-hover-bar');
    const metricsEl = document.getElementById('vna-metrics');
    const stubSumEl = document.getElementById('vna-stub-summary');

    const ctrl = SmithUI.createSmithCanvasController(sCanvas, {
      interactive: true,
      showRotatedAdmittanceOverlay: vnaState.showRotatedGrid,
      onHoverDiskPoint: function (W) {
        const z = smith.diskToNorm(W);
        const y = cx.inv(z);
        hoverBar.textContent = `İmleç → z = ${cx.formatRect(z, 2)} | y = ${cx.formatRect(y, 2)} | |Γ| = ${cx.abs(W).toFixed(3)} ∠ ${cx.argDeg(W).toFixed(1)}° | WTG = ${smith.diskToWTG(W).toFixed(3)}λ`;
      },
      onSelectDiskPoint: function (W) {
        const z = smith.diskToNorm(W);
        vnaState.zL = {
          re: Math.max(0, M.roundTo(z.re, 2)),
          im: Math.max(-15, Math.min(15, M.roundTo(z.im, 2)))
        };
        document.getElementById('vna-rl').value = Math.min(5, vnaState.zL.re);
        document.getElementById('vna-xl').value = Math.max(-4, Math.min(4, vnaState.zL.im));
        refreshVNA();
      }
    });
    activeCleanups.push(ctrl.destroy);

    function drawWaveComparison(ZL, stubSol) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wCanvas.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width || 560));
      const h = 195;
      if (wCanvas.width !== Math.round(w * dpr) || wCanvas.height !== Math.round(h * dpr)) {
        wCanvas.width = Math.round(w * dpr);
        wCanvas.height = Math.round(h * dpr);
      }
      const ctx = wCanvas.getContext('2d');
      const cols = SmithUI.getThemeColors();

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = cols.bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 42;
      const padR = 42;
      const pw = w - padL - padR;
      const botY = h - 28;
      const topY = 24;
      const ph = botY - topY;
      const spanLam = 0.75; // 0.75 lambda uzunluk gösterimi

      ctx.strokeStyle = cols.axis;
      ctx.beginPath();
      ctx.moveTo(padL, botY);
      ctx.lineTo(w - padR, botY);
      ctx.stroke();

      const G = stubSol.gammaZ;
      // 1) Uyumsuz duran dalga zarfı (Kehribar)
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const zP = (1 - i / 200) * spanLam;
        const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * zP));
        const vEnv = cx.abs(cx.add({ re: 1, im: 0 }, rot));
        const px = padL + (i / 200) * pw;
        const py = botY - (vEnv / 2.15) * ph;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = cols.amber;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 2) Tek-saplama (d1, ell1) bağlandığında: z' > d1 kaynak tarafında SWR = 1.00 düz çizgi!
      if (vnaState.showStubMatch && Number.isFinite(stubSol.d1) && stubSol.magG < 0.995) {
        const d1 = stubSol.d1;
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const zP = (1 - i / 200) * spanLam;
          let vEnv = 1.0;
          if (zP < d1) {
            const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * zP));
            vEnv = cx.abs(cx.add({ re: 1, im: 0 }, rot));
          }
          const px = padL + (i / 200) * pw;
          const py = botY - (vEnv / 2.15) * ph;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = cols.emerald;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Saplama bağlantı konumu dikmesi
        if (d1 <= spanLam) {
          const sx = padL + (1 - d1 / spanLam) * pw;
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = cols.emerald;
          ctx.beginPath();
          ctx.moveTo(sx, topY);
          ctx.lineTo(sx, botY);
          ctx.stroke();
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillStyle = cols.emerald;
          ctx.fillText(`Saplama d₁=${d1.toFixed(3)}λ (Sol taraf S=1.00!)`, Math.max(padL, sx - 190), topY + 10);
          ctx.restore();
        }
      }

      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = cols.rimSub;
      ctx.fillText('Kaynak Tarafı (z\' = 0.75λ)', padL, h - 8);
      ctx.textAlign = 'right';
      ctx.fillText('Yük Ucu (z\' = 0)', w - padR, h - 8);

      ctx.restore();
    }

    function refreshVNA() {
      const ZL = cx.scale(vnaState.zL, vnaState.R0);
      const sol = smith.solveSingleStubShort(vnaState.R0, ZL);
      const Wi = smith.rotateTowardGenerator(sol.gammaZ, vnaState.len_lambda);
      const zi = smith.diskToNorm(Wi);
      const Zi = cx.scale(zi, vnaState.R0);
      const cols = SmithUI.getThemeColors();

      document.getElementById('vna-r0-lbl').textContent = `${vnaState.R0} Ω`;
      document.getElementById('vna-rl-lbl').textContent = vnaState.zL.re > 500 ? '∞' : vnaState.zL.re.toFixed(2);
      document.getElementById('vna-xl-lbl').textContent = vnaState.zL.im.toFixed(2);
      document.getElementById('vna-len-lbl').textContent = `${vnaState.len_lambda.toFixed(3)} λ`;

      const pts = [
        { W: { re: 0, im: 0 }, label: 'O', color: cols.rimText, radius: 3.5, ring: false },
        { W: sol.gammaZ, label: 'z_L', subLabel: vnaState.zL.re > 500 ? '∞' : cx.formatRect(vnaState.zL, 2), color: cols.accent }
      ];
      const circles = [];
      const rays = [{ fromW: { re: 0, im: 0 }, toW: sol.gammaZ, extendToRim: true, color: cols.accent, dash: [4, 3] }];
      const arcs = [];

      if (vnaState.showSWR) {
        circles.push({ radius: sol.magG, color: cols.amber, dash: [5, 4], width: 2 });
        if (sol.magG > 0.02 && sol.magG < 0.995) {
          pts.push({
            W: { re: sol.magG, im: 0 },
            label: 'P_M',
            subLabel: `S=${sol.swr.toFixed(2)}`,
            color: cols.amber,
            offsetX: 8,
            offsetY: 14
          });
        }
      }

      if (vnaState.len_lambda > 0.001) {
        arcs.push({
          radius: sol.magG,
          wtgFrom: sol.wtg_zL,
          wtgTo: smith.diskToWTG(Wi),
          clockwise: true,
          color: cols.emerald,
          width: 2.8,
          label: `+${vnaState.len_lambda.toFixed(3)}λ`
        });
        pts.push({
          W: Wi,
          label: 'z_i',
          subLabel: cx.abs(zi) > 500 ? '∞' : cx.formatRect(zi, 2),
          color: cols.emerald
        });
      }

      if (vnaState.showAdmittanceChord) {
        rays.push({ fromW: sol.gammaZ, toW: sol.WyL, color: cols.purple, dash: [3, 3], width: 1.8 });
        pts.push({
          W: sol.WyL,
          label: 'y_L',
          subLabel: cx.abs(sol.yL) > 500 ? '∞' : cx.formatRect(sol.yL, 2),
          color: cols.purple
        });
      }

      if (vnaState.showStubMatch && sol.magG > 0.01 && sol.magG < 0.998) {
        pts.push({
          W: sol.WB1,
          label: 'P₃(g=1)',
          subLabel: `1+j${sol.bAbs.toFixed(2)}`,
          color: cols.rose
        });
      }

      ctrl.setOverlays({
        points: pts,
        circles: circles,
        rays: rays,
        arcs: arcs,
        highlightG1: vnaState.showStubMatch,
        admittanceLabels: false
      });

      metricsEl.innerHTML = `
        <div class="metric-box"><span class="m-lbl">Gerçek Yük $Z_L$</span><strong class="m-val accent">${vnaState.zL.re > 500 ? '∞ (Açık)' : cx.formatRect(ZL, 3) + ' Ω'}</strong></div>
        <div class="metric-box"><span class="m-lbl">Yansıma $\\Gamma$ (WTG: ${sol.wtg_zL.toFixed(3)}λ)</span><strong class="m-val">${sol.magG.toFixed(3)} ∠ ${sol.thetaG_deg.toFixed(1)}°</strong></div>
        <div class="metric-box"><span class="m-lbl">Duran-Dalga Oranı $S$</span><strong class="m-val amber">${!Number.isFinite(sol.swr) ? '∞' : sol.swr.toFixed(2)}</strong></div>
        <div class="metric-box"><span class="m-lbl">Yük Admitansı $y_L$</span><strong class="m-val purple">${cx.abs(sol.yL) > 500 ? '∞' : cx.formatRect(sol.yL, 3)}</strong></div>
        <div class="metric-box"><span class="m-lbl">Giriş Empedansı $Z_i(${vnaState.len_lambda.toFixed(2)}\\lambda)$</span><strong class="m-val emerald">${cx.abs(Zi) > 1e5 ? '→ ∞' : cx.formatRect(Zi, 3) + ' Ω'}</strong></div>
      `;
      renderMath(metricsEl);

      if (Number.isFinite(sol.d1) && sol.magG < 0.998) {
        stubSumEl.innerHTML = `<strong>🔧 Kısa-Devre Tek-Saplama Uyumlama Çözümleri:</strong> 1. Çözüm: <code>d₁ = ${sol.d1.toFixed(3)}λ, ℓ₁ = ${sol.ell1.toFixed(3)}λ</code> &nbsp;|&nbsp; 2. Çözüm: <code>d₂ = ${sol.d2.toFixed(3)}λ, ℓ₂ = ${sol.ell2.toFixed(3)}λ</code>`;
      } else {
        stubSumEl.textContent = 'Saf reaktif / açık / kısa devre yüklerde (|Γ| = 1) sonlu güce uyumlama yapılamaz.';
      }

      drawWaveComparison(ZL, sol);
    }

    document.getElementById('vna-r0').addEventListener('input', function (e) {
      vnaState.R0 = parseFloat(e.target.value);
      refreshVNA();
    });
    document.getElementById('vna-rl').addEventListener('input', function (e) {
      vnaState.zL.re = parseFloat(e.target.value);
      refreshVNA();
    });
    document.getElementById('vna-xl').addEventListener('input', function (e) {
      vnaState.zL.im = parseFloat(e.target.value);
      refreshVNA();
    });
    document.getElementById('vna-len').addEventListener('input', function (e) {
      vnaState.len_lambda = parseFloat(e.target.value);
      refreshVNA();
    });

    document.getElementById('vna-chk-swr').addEventListener('change', function (e) {
      vnaState.showSWR = e.target.checked;
      refreshVNA();
    });
    document.getElementById('vna-chk-chord').addEventListener('change', function (e) {
      vnaState.showAdmittanceChord = e.target.checked;
      refreshVNA();
    });
    document.getElementById('vna-chk-grid').addEventListener('change', function (e) {
      vnaState.showRotatedGrid = e.target.checked;
      renderWorkbenchView(area, bc);
    });
    document.getElementById('vna-chk-stub').addEventListener('change', function (e) {
      vnaState.showStubMatch = e.target.checked;
      refreshVNA();
    });

    document.getElementById('vna-btn-sc').addEventListener('click', function () {
      vnaState.zL = { re: 0, im: 0 };
      refreshVNA();
    });
    document.getElementById('vna-btn-match').addEventListener('click', function () {
      vnaState.zL = { re: 1, im: 0 };
      refreshVNA();
    });
    document.getElementById('vna-btn-oc').addEventListener('click', function () {
      vnaState.zL = { re: 9999, im: 0 };
      refreshVNA();
    });

    setTimeout(refreshVNA, 0);
  }

  // =========================================================================
  // 4. GÖRÜNÜM: RF USTALIK MEYDANI (KÖR SAPLAMA OYUNU + İKİZLİK + KAVRAM KARTLARI)
  // =========================================================================
  function renderArenaView(area, bc) {
    bc.textContent = '8. Bölüm • RF Ustalık Meydanı & Sezgisel Pekiştirme';

    const headerTabs = `
      <div class="arena-subtabs">
        <button type="button" class="btn ${arenaMode === 'tuner' ? 'btn-primary' : ''}" data-amode="tuner">🎛️ Kör Saplama Ayarlayıcı (SWR Oyunu)</button>
        <button type="button" class="btn ${arenaMode === 'duality' ? 'btn-primary' : ''}" data-amode="duality">🌉 Bölüm 7 ↔ 8 İkizlik Eşleştirici</button>
        <button type="button" class="btn ${arenaMode === 'flashcards' ? 'btn-primary' : ''}" data-amode="flashcards">🃏 24 Akıllı Kavram Kartı</button>
      </div>
    `;

    if (arenaMode === 'tuner') {
      area.innerHTML = `
        ${headerTabs}
        <div class="vna-grid">
          <div class="smith-box-card">
            <span class="lab-badge">ADMİTANS SMİTH GRAFİĞİ ($g + jb$)</span>
            <h3 style="margin:4px 0 8px;font-size:16px">Toplam Giriş Admitansı $y_i = y_B(d) + y_s(\\ell)$ Noktasını Merkeze ($O$) Oturtun!</h3>
            <canvas class="smith-canvas" id="tuner-smith-canvas"></canvas>
          </div>
          <div>
            <div class="lesson-body-card" style="padding:20px;margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="sec-pill">HEDEF YÜK: $Z_L = ${tunerGame.RL} ${tunerGame.XL >= 0 ? '+ j' : '- j'}${Math.abs(tunerGame.XL)}\\;\\Omega$ ($R_0 = ${tunerGame.R0}\\;\\Omega$)</span>
                </div>
                <button type="button" class="btn btn-sm btn-purple" id="tuner-new-load">🎲 Yeni Anten Yükü Ver</button>
              </div>

              <div style="margin-top:16px">
                <div style="display:flex;justify-content:space-between;font-weight:700">
                  <span>Ana Besleme Hattı Duran-Dalga Oranı (SWR):</span>
                  <span id="tuner-swr-big" style="font-family:var(--font-mono);font-size:18px">1.00</span>
                </div>
                <div class="swr-meter-bar">
                  <div class="swr-meter-fill" id="tuner-swr-bar" style="width:50%"></div>
                </div>
                <div id="tuner-win-banner"></div>
              </div>

              <div class="lab-controls-grid" style="margin-top:14px">
                <label class="ctrl-item">
                  <span>1. Saplama Konumu $d$ (Yükten): <strong id="tuner-d-lbl">${tunerGame.d_lam.toFixed(3)} λ</strong></span>
                  <input type="range" id="tuner-d" min="0" max="0.5" step="0.001" value="${tunerGame.d_lam}" />
                </label>
                <label class="ctrl-item">
                  <span>2. Kısa-Devre Piston Uzunluğu $\\ell$: <strong id="tuner-l-lbl">${tunerGame.ell_lam.toFixed(3)} λ</strong></span>
                  <input type="range" id="tuner-l" min="0.005" max="0.495" step="0.001" value="${tunerGame.ell_lam}" />
                </label>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
                <button type="button" class="btn btn-sm" id="tuner-toggle-hint">
                  ${tunerGame.showTargetHint ? '🙈 İpucu Noktalarını Gizle' : '💡 Smith g=1 Hedef Noktalarını Göster'}
                </button>
                <button type="button" class="btn btn-sm btn-emerald" id="tuner-auto-1">⚡ 1. Çözüme Kilitle</button>
                <button type="button" class="btn btn-sm btn-warn" id="tuner-auto-2">⚡ 2. Çözüme Kilitle</button>
              </div>

              <div class="metrics-strip" id="tuner-metrics" style="margin-top:14px"></div>
            </div>
          </div>
        </div>
      `;

      renderMath(area);

      const tCanvas = document.getElementById('tuner-smith-canvas');
      const tCtrl = SmithUI.createSmithCanvasController(tCanvas, {
        interactive: false,
        highlightG1: true
      });
      activeCleanups.push(tCtrl.destroy);

      function updateTuner() {
        const ZL = { re: tunerGame.RL, im: tunerGame.XL };
        const sol = smith.solveSingleStubShort(tunerGame.R0, ZL);

        // d mesafesinde y_B: WyL noktasını saat yönünde d_lam döndür
        const WyB = smith.rotateTowardGenerator(sol.WyL, tunerGame.d_lam);
        const yB = smith.diskToNorm(WyB);

        // Kısa devre saplamanın normlanmış giriş admitansı: ys = -j cot(2*pi*ell_lam)
        const bl = 2 * Math.PI * tunerGame.ell_lam;
        const bs = -1 / Math.tan(bl);
        const ys = { re: 0, im: bs };

        // Toplam normlanmış giriş admitansı yi = yB + ys
        const yi = cx.add(yB, ys);
        const Wyi = smith.normToDisk(yi);
        const magGi = cx.abs(Wyi);
        const swrMain = magGi >= 0.999 ? 99.9 : (1 + magGi) / (1 - magGi);
        const pwrPct = Math.max(0, (1 - magGi * magGi) * 100);

        document.getElementById('tuner-d-lbl').textContent = `${tunerGame.d_lam.toFixed(3)} λ`;
        document.getElementById('tuner-l-lbl').textContent = `${tunerGame.ell_lam.toFixed(3)} λ`;
        const swrBig = document.getElementById('tuner-swr-big');
        swrBig.textContent = `S = ${swrMain.toFixed(2)}  (İletilen Güç: %${pwrPct.toFixed(1)})`;

        const bar = document.getElementById('tuner-swr-bar');
        bar.style.width = `${pwrPct.toFixed(1)}%`;
        bar.style.background = swrMain <= 1.08 ? 'var(--emerald)' : swrMain <= 1.6 ? 'var(--warn)' : 'var(--rose)';

        const winEl = document.getElementById('tuner-win-banner');
        if (swrMain <= 1.08) {
          winEl.innerHTML = `<div class="feedback-banner feedback-ok">🎯 TAM EMPEDANS UYUMU! $y_B \\approx 1 + jb_B$ ve $y_s \\approx -jb_B$ birbirini sıfırladı; ana hatta yansıma yok edildi!</div>`;
          renderMath(winEl);
        } else {
          winEl.innerHTML = '';
        }

        const cols = SmithUI.getThemeColors();
        const pts = [
          { W: { re: 0, im: 0 }, label: 'HEDEF O (1+j0)', color: cols.emerald, radius: 5 },
          { W: sol.WyL, label: 'y_L', color: cols.purple },
          { W: WyB, label: 'y_B(d)', subLabel: `${yB.re.toFixed(2)}${yB.im >= 0 ? '+j' : '-j'}${Math.abs(yB.im).toFixed(2)}`, color: cols.amber },
          { W: Wyi, label: 'y_i = y_B + y_s', subLabel: `S=${swrMain.toFixed(2)}`, color: swrMain <= 1.08 ? cols.emerald : cols.rose, radius: 6.5 }
        ];
        if (tunerGame.showTargetHint) {
          pts.push({ W: sol.WB1, label: 'Hedef P₃', subLabel: `d₁=${sol.d1.toFixed(3)}λ`, color: cols.accent });
          pts.push({ W: sol.WB2, label: 'Hedef P₄', subLabel: `d₂=${sol.d2.toFixed(3)}λ`, color: cols.accent });
        }

        tCtrl.setOverlays({
          points: pts,
          circles: [{ radius: sol.magG, color: cols.purple, dash: [4, 4], width: 1.6 }],
          arcs: [
            {
              radius: sol.magG,
              wtgFrom: sol.wtg_yL,
              wtgTo: smith.diskToWTG(WyB),
              clockwise: true,
              color: cols.amber,
              width: 2.4
            }
          ],
          rays: [{ fromW: WyB, toW: Wyi, color: cols.rose, dash: [3, 3], width: 1.8 }],
          highlightG1: true,
          admittanceLabels: true
        });

        document.getElementById('tuner-metrics').innerHTML = `
          <div class="metric-box"><span class="m-lbl">Yük Tarafı $y_B(d)$</span><strong class="m-val amber">${cx.formatRect(yB, 3)} (Hedef: $g=1$)</strong></div>
          <div class="metric-box"><span class="m-lbl">Saplama Süseptansı $y_s(\\ell)$</span><strong class="m-val accent">${bs >= 0 ? '+j' : '−j'}${Math.abs(bs).toFixed(2)}</strong></div>
          <div class="metric-box"><span class="m-lbl">Toplam Giriş $y_i = y_B + y_s$</span><strong class="m-val ${swrMain <= 1.08 ? 'emerald' : 'rose'}">${cx.formatRect(yi, 3)}</strong></div>
        `;
        renderMath(document.getElementById('tuner-metrics'));
      }

      document.getElementById('tuner-d').addEventListener('input', function (e) {
        tunerGame.d_lam = parseFloat(e.target.value);
        updateTuner();
      });
      document.getElementById('tuner-l').addEventListener('input', function (e) {
        tunerGame.ell_lam = parseFloat(e.target.value);
        updateTuner();
      });
      document.getElementById('tuner-toggle-hint').addEventListener('click', function () {
        tunerGame.showTargetHint = !tunerGame.showTargetHint;
        renderArenaView(area, bc);
      });
      document.getElementById('tuner-auto-1').addEventListener('click', function () {
        const sol = smith.solveSingleStubShort(tunerGame.R0, { re: tunerGame.RL, im: tunerGame.XL });
        tunerGame.d_lam = M.roundTo(sol.d1, 3);
        tunerGame.ell_lam = M.roundTo(sol.ell1, 3);
        document.getElementById('tuner-d').value = tunerGame.d_lam;
        document.getElementById('tuner-l').value = tunerGame.ell_lam;
        updateTuner();
      });
      document.getElementById('tuner-auto-2').addEventListener('click', function () {
        const sol = smith.solveSingleStubShort(tunerGame.R0, { re: tunerGame.RL, im: tunerGame.XL });
        tunerGame.d_lam = M.roundTo(sol.d2, 3);
        tunerGame.ell_lam = M.roundTo(sol.ell2, 3);
        document.getElementById('tuner-d').value = tunerGame.d_lam;
        document.getElementById('tuner-l').value = tunerGame.ell_lam;
        updateTuner();
      });
      document.getElementById('tuner-new-load').addEventListener('click', function () {
        const pool = [
          [25, 25],
          [30, -40],
          [100, 60],
          [20, -35],
          [75, -50],
          [15, 30],
          [120, -80]
        ];
        const pick = M.pickRandom(pool);
        tunerGame.RL = pick[0];
        tunerGame.XL = pick[1];
        tunerGame.d_lam = 0.25;
        tunerGame.ell_lam = 0.25;
        renderArenaView(area, bc);
      });

      setTimeout(updateTuner, 0);
    } else if (arenaMode === 'duality') {
      // Karıştırılmış sağ sütun sırası
      const rightOrder = ['d6', 'd1', 'd8', 'd3', 'd7', 'd2', 'd5', 'd4'];
      const matchedCount = Object.keys(dualityState.matchedIds).length;

      area.innerHTML = `
        ${headerTabs}
        <section class="lesson-body-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <div>
              <span class="lab-badge">MAXWELL ↔ TELGRAFÇI İKİZLİĞİ</span>
              <h3 style="margin:4px 0 0">7. Bölüm Düzlem Dalgaları İle 8. Bölüm İletim Hatlarını Eşleştirin (${matchedCount}/${DualityPairs.length})</h3>
            </div>
            <button type="button" class="btn btn-sm" id="duality-reset">Sıfırla</button>
          </div>
          <div class="callout callout-tip" id="duality-insight">${dualityState.lastInsight}</div>
          <div class="duality-grid">
            <div>
              <h4>7. Bölüm — Düzgün Düzlem Dalga</h4>
              ${DualityPairs.map(function (dp) {
                const m = !!dualityState.matchedIds[dp.id];
                const sel = dualityState.selectedCh7 === dp.id;
                return `<button type="button" class="duality-btn ${m ? 'matched' : ''} ${sel ? 'selected' : ''}" data-d7="${dp.id}" ${m ? 'disabled' : ''}>${m ? '✓ ' : ''}${dp.ch7}</button>`;
              }).join('')}
            </div>
            <div>
              <h4>8. Bölüm — TEM İletim Hattı</h4>
              ${rightOrder
                .map(function (id) {
                  const dp = DualityPairs.find(function (x) {
                    return x.id === id;
                  });
                  const m = !!dualityState.matchedIds[dp.id];
                  return `<button type="button" class="duality-btn ${m ? 'matched' : ''}" data-d8="${dp.id}" ${m ? 'disabled' : ''}>${m ? '✓ ' : ''}${dp.ch8}</button>`;
                })
                .join('')}
            </div>
          </div>
        </section>
      `;

      renderMath(area);

      area.querySelectorAll('[data-d7]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          dualityState.selectedCh7 = btn.getAttribute('data-d7');
          renderArenaView(area, bc);
        });
      });

      area.querySelectorAll('[data-d8]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id8 = btn.getAttribute('data-d8');
          if (!dualityState.selectedCh7) {
            dualityState.lastInsight = 'Önce sol sütundan bir 7. Bölüm büyüklüğü seçin!';
            renderArenaView(area, bc);
            return;
          }
          const dp = DualityPairs.find(function (x) {
            return x.id === id8;
          });
          if (dualityState.selectedCh7 === id8) {
            dualityState.matchedIds[id8] = true;
            dualityState.selectedCh7 = null;
            dualityState.lastInsight = `<strong>✓ Doğru Eşleşme!</strong> ${dp.why}`;
          } else {
            dualityState.lastInsight = `<strong>⚠ Tekrar Dene:</strong> Birimleri ve diferansiyel denklemdeki rollerini karşılaştırın (seri gerilim düşümü mü, paralel akım kaçışı mı?).`;
          }
          renderArenaView(area, bc);
        });
      });

      document.getElementById('duality-reset').addEventListener('click', function () {
        dualityState.matchedIds = {};
        dualityState.selectedCh7 = null;
        dualityState.lastInsight = 'Eşleştirmeler sıfırlandı — yeniden başlayabilirsiniz!';
        renderArenaView(area, bc);
      });
    } else {
      // Flashcards
      const deck = fcOnlyUnmastered
        ? Flashcards.filter(function (c) {
            return !savedState.masteredCards[c.id];
          })
        : Flashcards;

      if (fcIdx >= deck.length) fcIdx = 0;
      const card = deck[fcIdx];

      area.innerHTML = `
        ${headerTabs}
        <div class="flashcard-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
            <span class="dim-note">Kart ${deck.length ? fcIdx + 1 : 0} / ${deck.length} • Boşluk tuşuyla çevirebilirsiniz</span>
            <label style="font-size:13px;cursor:pointer">
              <input type="checkbox" id="fc-filter-chk" ${fcOnlyUnmastered ? 'checked' : ''} />
              Yalnızca öğrenilmemiş kartları göster
            </label>
          </div>
          ${
            card
              ? `
                <div class="flashcard-box" id="fc-box">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                    <span class="sec-pill">${card.tag}</span>
                    <span class="dim-note">${fcFlipped ? 'CEVAP YÜZÜ (Çevirmek için tıkla)' : 'SORU YÜZÜ (Cevabı görmek için tıkla)'}</span>
                  </div>
                  <div style="font-size:17px;font-weight:${fcFlipped ? '500' : '700'}">
                    ${fcFlipped ? card.a : card.q}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;gap:10px;margin-top:14px;flex-wrap:wrap">
                  <button type="button" class="btn" id="fc-prev">← Önceki</button>
                  <button type="button" class="btn ${savedState.masteredCards[card.id] ? 'btn-emerald' : 'btn-warn'}" id="fc-master">
                    ${savedState.masteredCards[card.id] ? '✓ Öğrenildi İşaretli' : '⭐ Öğrendim Olarak İşaretle'}
                  </button>
                  <button type="button" class="btn btn-primary" id="fc-next">Sonraki →</button>
                </div>
              `
              : `<div class="callout callout-tip">🎉 Tüm 24 kavram kartını "Öğrendim" olarak işaretlediniz! Filtreyi kaldırarak tekrar gözden geçirebilirsiniz.</div>`
          }
        </div>
      `;

      renderMath(area);

      document.getElementById('fc-filter-chk').addEventListener('change', function (e) {
        fcOnlyUnmastered = e.target.checked;
        fcIdx = 0;
        fcFlipped = false;
        renderArenaView(area, bc);
      });

      if (card) {
        document.getElementById('fc-box').addEventListener('click', function () {
          fcFlipped = !fcFlipped;
          renderArenaView(area, bc);
        });
        document.getElementById('fc-prev').addEventListener('click', function () {
          fcIdx = (fcIdx - 1 + deck.length) % deck.length;
          fcFlipped = false;
          renderArenaView(area, bc);
        });
        document.getElementById('fc-next').addEventListener('click', function () {
          fcIdx = (fcIdx + 1) % deck.length;
          fcFlipped = false;
          renderArenaView(area, bc);
        });
        document.getElementById('fc-master').addEventListener('click', function () {
          if (savedState.masteredCards[card.id]) delete savedState.masteredCards[card.id];
          else savedState.masteredCards[card.id] = true;
          saveState();
          updateTopBadges();
          renderArenaView(area, bc);
        });
      }
    }

    area.querySelectorAll('[data-amode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        arenaMode = btn.getAttribute('data-amode');
        renderSidebar();
        renderArenaView(area, bc);
      });
    });
  }

  // =========================================================================
  // 5. GÖRÜNÜM: ETKİLEŞİMLİ DENKLEM HARİTASI (Eş. 8-1 .. 8-117)
  // =========================================================================
  function buildFormulaHTML(queryStr) {
    const q = (queryStr || '').trim().toLowerCase();
    return FormulaSheet.map(function (grp, gi) {
      const filtered = grp.items.filter(function (it) {
        return !q || it.name.toLowerCase().includes(q) || it.eqNo.toLowerCase().includes(q) || it.note.toLowerCase().includes(q);
      });
      if (!filtered.length) return '';
      return `
        <section class="lesson-body-card" id="fgroup-${gi}" style="padding:18px 22px;margin-bottom:16px">
          <h4 style="margin-top:0">${grp.group}</h4>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${filtered
              .map(function (it) {
                const exLinks = (it.examples || [])
                  .map(function (exId) {
                    return `<button type="button" class="pill-btn" data-f-ex="${exId}">✍️ Örnek ${exId}</button>`;
                  })
                  .join(' ');
                return `
                  <div class="info-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                      <strong>${it.name}</strong>
                      <span class="sec-pill">Eş. (${it.eqNo})</span>
                    </div>
                    <div style="margin:8px 0;overflow-x:auto">$$${it.tex}$$</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                      <span class="dim-note">${it.note}</span>
                      <div>${exLinks}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>
      `;
    }).join('');
  }

  function renderFormulasView(area, bc) {
    bc.textContent = '8. Bölüm • Etkileşimli Denklem Haritası (Eş. 8-1 → 8-117)';
    area.innerHTML = `
      <div class="ex-toolbar">
        <strong>📐 Bölüm 8 Tüm Denklemler ve Kullanıldığı Çözümlü Örnekler</strong>
        <input type="search" id="formula-search-in" class="nav-filter-input" style="max-width:300px" placeholder="🔍 Denklem adı veya numarası ara..." value="${formulaQuery}" />
      </div>
      <div id="formula-groups-wrap">${buildFormulaHTML(formulaQuery)}</div>
    `;
    renderMath(area);

    const sIn = document.getElementById('formula-search-in');
    const wrap = document.getElementById('formula-groups-wrap');
    sIn.addEventListener('input', function () {
      formulaQuery = sIn.value;
      wrap.innerHTML = buildFormulaHTML(formulaQuery);
      renderMath(wrap);
      bindFormulaExLinks(wrap);
    });
    bindFormulaExLinks(wrap);
  }

  function bindFormulaExLinks(container) {
    container.querySelectorAll('[data-f-ex]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeExampleId = btn.getAttribute('data-f-ex');
        activeTab = 'examples';
        document.getElementById('formulas-modal').classList.add('hidden');
        renderSidebar();
        renderMain();
      });
    });
  }

  // =========================================================================
  // YÜZEN RF & KOMPLEKS MÜHENDİSLİK HESAPLAYICISI + MODALLAR
  // =========================================================================
  function initCalculatorAndModals() {
    const drawer = document.getElementById('calc-drawer');
    const cInput = document.getElementById('calc-input');
    const cRes = document.getElementById('calc-result');
    const cHist = document.getElementById('calc-history');

    document.getElementById('btn-toggle-calc').addEventListener('click', function () {
      drawer.classList.toggle('hidden');
      if (!drawer.classList.contains('hidden')) cInput.focus();
    });
    document.getElementById('btn-close-calc').addEventListener('click', function () {
      drawer.classList.add('hidden');
    });

    document.querySelectorAll('.calc-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.calc-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');
        const mode = tab.getAttribute('data-cmode');
        document.getElementById('calc-pane-sci').classList.toggle('hidden', mode !== 'sci');
        document.getElementById('calc-pane-complex').classList.toggle('hidden', mode !== 'complex');
        if (mode === 'complex') evalComplexPane();
      });
    });

    function evalSci(expr) {
      let s = (expr || '').trim();
      if (!s) {
        cRes.textContent = '= —';
        lastCalcVal = null;
        return;
      }
      s = s
        .replace(/\bc\b/g, '(3e8)')
        .replace(/\bmu0\b/g, '(4*Math.PI*1e-7)')
        .replace(/\beps0\b/g, '(1e-9/(36*Math.PI))')
        .replace(/\beta0\b/g, '(120*Math.PI)');
      const v = M.parseUserNumber(s);
      if (Number.isFinite(v)) {
        lastCalcVal = v;
        cRes.textContent = '= ' + M.formatSmart(v, 6);
      } else {
        lastCalcVal = null;
        cRes.textContent = '= ?';
      }
    }

    cInput.addEventListener('input', function () {
      evalSci(cInput.value);
    });
    cInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && lastCalcVal !== null) {
        calcHistory.unshift(`${cInput.value} = ${M.formatSmart(lastCalcVal, 6)}`);
        cHist.innerHTML = calcHistory
          .slice(0, 6)
          .map(function (h) {
            return `<div>${h}</div>`;
          })
          .join('');
      }
    });

    document.querySelectorAll('#calc-chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        const ins = b.getAttribute('data-ins');
        const pos = cInput.selectionStart || cInput.value.length;
        cInput.value = cInput.value.slice(0, pos) + ins + cInput.value.slice(pos);
        cInput.focus();
        evalSci(cInput.value);
      });
    });

    document.getElementById('btn-calc-paste').addEventListener('click', function () {
      if (lastCalcVal === null) return;
      const str = String(M.roundTo(lastCalcVal, 5));
      if (lastFocusedInput && document.body.contains(lastFocusedInput)) {
        lastFocusedInput.value = str;
        lastFocusedInput.dispatchEvent(new Event('input', { bubbles: true }));
        lastFocusedInput.focus();
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(str);
      }
    });

    function evalComplexPane() {
      const a = parseFloat(document.getElementById('cx-re').value) || 0;
      const b = parseFloat(document.getElementById('cx-im').value) || 0;
      const r0 = Math.max(1e-6, parseFloat(document.getElementById('cx-r0').value) || 50);
      const Z = { re: a, im: b };
      const Y = cx.inv(Z);
      const z = cx.scale(Z, 1 / r0);
      const G = smith.normToDisk(z);
      const magG = cx.abs(G);
      const swr = magG >= 0.9999 ? '∞' : ((1 + magG) / (1 - magG)).toFixed(3);

      document.getElementById('cx-output').innerHTML = `
        <div><strong>Kutupsal Z:</strong> ${cx.formatPolarDeg(Z, 4)} Ω</div>
        <div><strong>Admitans Y = 1/Z:</strong> ${cx.formatRect(cx.scale(Y, 1e3), 4)} mS</div>
        <div><strong>Normlanmış z = Z/R₀:</strong> ${cx.formatRect(z, 4)}</div>
        <div><strong>Yansıma Γ:</strong> ${magG.toFixed(4)} ∠ ${cx.argDeg(G).toFixed(2)}°</div>
        <div><strong>Γ Dikdörtgen:</strong> ${cx.formatRect(G, 4)}</div>
        <div><strong>Smith WTG &amp; SWR:</strong> ${smith.diskToWTG(G).toFixed(3)}λ &nbsp;|&nbsp; S = ${swr}</div>
      `;
    }

    ['cx-re', 'cx-im', 'cx-r0'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', evalComplexPane);
    });

    // Hızlı Formül Modalı
    const fModal = document.getElementById('formulas-modal');
    document.getElementById('btn-quick-formulas').addEventListener('click', function () {
      const body = document.getElementById('formulas-modal-body');
      body.innerHTML = buildFormulaHTML('');
      renderMath(body);
      bindFormulaExLinks(body);
      fModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-formulas').addEventListener('click', function () {
      fModal.classList.add('hidden');
    });

    // Tekrar Defteri Modalı
    const mModal = document.getElementById('mistakes-modal');
    document.getElementById('btn-mistakes').addEventListener('click', function () {
      const body = document.getElementById('mistakes-modal-body');
      if (!savedState.mistakes.length) {
        body.innerHTML = `<div class="callout callout-tip">Henüz takıldığınız bir adım kaydı yok! Örneklerde yanlış deneme yaptığınızda ipuçları otomatik burada toplanır.</div>`;
      } else {
        body.innerHTML = savedState.mistakes
          .map(function (m) {
            return `
              <div class="info-card" style="margin-bottom:10px">
                <div style="display:flex;justify-content:space-between">
                  <strong>${m.title}</strong>
                  <span class="dim-note">${m.count} kez • ${m.lastAt}</span>
                </div>
                <div style="margin-top:6px;font-size:13px">${m.hint}</div>
              </div>
            `;
          })
          .join('');
        renderMath(body);
      }
      mModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-mistakes').addEventListener('click', function () {
      mModal.classList.add('hidden');
    });

    // Tema geçişi
    document.getElementById('btn-theme-toggle').addEventListener('click', function () {
      savedState.theme = savedState.theme === 'light' ? 'dark' : 'light';
      saveState();
      applyTheme(savedState.theme);
      renderMain();
    });

    // Sıfırla
    document.getElementById('btn-reset-progress').addEventListener('click', function () {
      if (window.confirm('Kaydedilen konu, örnek ve kavram kartı ilerlemeniz sıfırlansın mı?')) {
        const curTheme = savedState.theme;
        savedState = defaultState();
        savedState.theme = curTheme;
        saveState();
        renderSidebar();
        renderMain();
      }
    });

    // Mobil menü
    document.getElementById('btn-menu-toggle').addEventListener('click', function () {
      document.getElementById('sidebar').classList.toggle('open');
    });

    // Ana sekme tıklamaları
    document.querySelectorAll('.mode-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        renderSidebar();
        renderMain();
      });
    });

    // Arama filtresi
    document.getElementById('nav-filter-input').addEventListener('input', function (e) {
      navFilter = e.target.value;
      renderSidebar();
    });

    // Klavye kısayolları (Kavram kartları için Space / Ok tuşları, Esc ile modal kapatma)
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        fModal.classList.add('hidden');
        mModal.classList.add('hidden');
      }
      if (
        activeTab === 'arena' &&
        arenaMode === 'flashcards' &&
        document.activeElement &&
        ['INPUT', 'TEXTAREA'].indexOf(document.activeElement.tagName) < 0
      ) {
        if (ev.key === ' ') {
          ev.preventDefault();
          const box = document.getElementById('fc-box');
          if (box) box.click();
        } else if (ev.key === 'ArrowRight') {
          const nb = document.getElementById('fc-next');
          if (nb) nb.click();
        } else if (ev.key === 'ArrowLeft') {
          const pb = document.getElementById('fc-prev');
          if (pb) pb.click();
        }
      }
    });
  }

  // Başlat
  initCalculatorAndModals();
  renderSidebar();
  renderMain();
})();
