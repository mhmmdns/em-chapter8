(function (global) {
  'use strict';

  const M = global.EM8Math;
  const cx = M.cx;

  function palette() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      return {
        bg: '#f8fafc',
        panel: '#ffffff',
        grid: 'rgba(15, 23, 42, 0.09)',
        axis: 'rgba(15, 23, 42, 0.35)',
        text: '#0f172a',
        muted: '#475569',
        cyan: '#0284c7',
        rose: '#e11d48',
        amber: '#d97706',
        emerald: '#059669',
        purple: '#7c3aed',
        copper: '#b45309',
        copperLight: '#f59e0b',
        diel: 'rgba(14, 165, 233, 0.16)'
      };
    }
    return {
      bg: '#070b14',
      panel: '#0b1221',
      grid: 'rgba(148, 163, 184, 0.11)',
      axis: 'rgba(226, 232, 240, 0.32)',
      text: '#f8fafc',
      muted: '#94a3b8',
      cyan: '#38bdf8',
      rose: '#fb7185',
      amber: '#fbbf24',
      emerald: '#34d399',
      purple: '#c084fc',
      copper: '#d97706',
      copperLight: '#fbbf24',
      diel: 'rgba(56, 189, 248, 0.14)'
    };
  }

  function renderTex(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) {
      // yoksay
    }
  }

  function setupHiDPICanvas(canvas, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 640));
    const h = cssHeight || Math.max(220, Math.round(rect.height || 300));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    return { ctx: ctx, w: w, h: h, dpr: dpr };
  }

  // =========================================================================
  // LAB 1: 3B DÖNDÜRÜLEBİLİR İLETİM HATTI, TEM ALANLARI VE DERİ KALINLIĞI LABI
  // =========================================================================
  function mount3DTransmissionLineLab(container) {
    let state = {
      type: 'coaxial', // 'parallel-plate' | 'two-wire' | 'coaxial' | 'microstrip' | 'stripline'
      ratio: 3.5,      // w/d veya D/(2a) veya b/a
      eps_r: 2.25,
      f_MHz: 300,
      sigma_d: 0.0002,
      yaw: -0.58,
      pitch: 0.32,
      playing: true
    };

    container.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div>
            <span class="lab-badge">3B TEM KILAVUZ &amp; KESİT STÜDYOSU</span>
            <h4>İletim Hattı Geometrisi, E/H Alan Çizgileri ve Dağıtılmış Parametreler</h4>
          </div>
          <div class="lab-type-pills" id="tl3d-types">
            <button type="button" class="pill-btn" data-type="parallel-plate">Paralel-Plaka</button>
            <button type="button" class="pill-btn" data-type="two-wire">İki-Telli</button>
            <button type="button" class="pill-btn active" data-type="coaxial">Eş Eksenli (Koaks)</button>
            <button type="button" class="pill-btn" data-type="microstrip">Mikroşerit</button>
            <button type="button" class="pill-btn" data-type="stripline">Üç-Plakalı</button>
          </div>
        </div>
        <div class="lab-canvas-wrap">
          <canvas class="lab-canvas" id="tl3d-canvas" style="height:310px;cursor:grab"></canvas>
          <div class="canvas-hint-chip">🖱️ Sürükleyerek 3B döndür • <span style="color:var(--accent)">━━ E alanı</span> • <span style="color:var(--warn)">╌╌ H alanı</span></div>
        </div>
        <div class="lab-controls-grid">
          <label class="ctrl-item">
            <span id="tl3d-ratio-lbl">Geometri Oranı (b/a): <strong>3.50</strong></span>
            <input type="range" id="tl3d-ratio" min="1.4" max="8.0" step="0.1" value="3.5" />
          </label>
          <label class="ctrl-item">
            <span>Bağıl Dielektrik ($\\epsilon_r$): <strong id="tl3d-er-val">2.25</strong></span>
            <input type="range" id="tl3d-er" min="1.0" max="9.8" step="0.05" value="2.25" />
          </label>
          <label class="ctrl-item">
            <span>Frekans ($f$): <strong id="tl3d-f-val">300 MHz</strong></span>
            <input type="range" id="tl3d-f" min="10" max="2000" step="10" value="300" />
          </label>
        </div>
        <div class="metrics-strip" id="tl3d-metrics"></div>
      </div>
    `;

    const canvas = container.querySelector('#tl3d-canvas');
    const ratioInput = container.querySelector('#tl3d-ratio');
    const ratioLbl = container.querySelector('#tl3d-ratio-lbl');
    const erInput = container.querySelector('#tl3d-er');
    const erVal = container.querySelector('#tl3d-er-val');
    const fInput = container.querySelector('#tl3d-f');
    const fVal = container.querySelector('#tl3d-f-val');
    const metricsEl = container.querySelector('#tl3d-metrics');

    function getParams() {
      let geom = {};
      if (state.type === 'coaxial') {
        geom = { a: 0.8e-3, b: 0.8e-3 * state.ratio };
      } else if (state.type === 'two-wire') {
        geom = { a: 0.8e-3, D: 2 * 0.8e-3 * Math.max(1.2, state.ratio) };
      } else {
        geom = { d: 0.6e-3, w: 0.6e-3 * state.ratio };
      }
      return M.computeLineParameters(state.type, geom, {
        eps_r: state.eps_r,
        mu_r: 1,
        sigma_d: state.sigma_d,
        sigma_c: 5.8e7, // Bakır
        mu_rc: 1,
        f_Hz: state.f_MHz * 1e6
      });
    }

    function updateReadout() {
      const p = getParams();
      const lblName =
        state.type === 'coaxial'
          ? 'Çap Oranı (b/a)'
          : state.type === 'two-wire'
          ? 'Aralık Oranı (D / 2a)'
          : 'Şerit Oranı (w / d)';
      ratioLbl.innerHTML = `${lblName}: <strong>${state.ratio.toFixed(2)}</strong>`;
      erVal.textContent = state.eps_r.toFixed(2);
      fVal.textContent = `${state.f_MHz} MHz`;

      metricsEl.innerHTML = `
        <div class="metric-box"><span class="m-lbl">Öz Empedans $R_0 \\approx \\sqrt{L/C}$</span><strong class="m-val accent">${M.formatSmart(p.Z0_lossless, 4)} Ω</strong></div>
        <div class="metric-box"><span class="m-lbl">Endüktans $L$</span><strong class="m-val">${M.formatSmart(p.L * 1e6, 3)} μH/m</strong></div>
        <div class="metric-box"><span class="m-lbl">Kapasitans $C$</span><strong class="m-val">${M.formatSmart(p.C * 1e12, 3)} pF/m</strong></div>
        <div class="metric-box"><span class="m-lbl">Seri Direnç $R(f)$ / Deri $\\delta$</span><strong class="m-val warn">${M.formatSmart(p.R, 3)} Ω/m • ${M.formatSmart(p.delta * 1e6, 3)} μm</strong></div>
        <div class="metric-box"><span class="m-lbl">Faz Hızı $u_p = 1/\\sqrt{LC}$</span><strong class="m-val emerald">${M.formatSmart(p.up_lossless / 1e8, 3)}×10⁸ m/s</strong></div>
      `;
      renderTex(metricsEl);
    }

    // 3D nokta izdüşümü
    function project3D(x, y, z, cx0, cy0, scale) {
      const cy = Math.cos(state.yaw);
      const sy = Math.sin(state.yaw);
      const cp = Math.cos(state.pitch);
      const sp = Math.sin(state.pitch);

      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;

      const fov = 5.2;
      const persp = fov / (fov + z2 * 0.55);
      return {
        x: cx0 + x1 * scale * persp,
        y: cy0 - y2 * scale * persp,
        s: persp
      };
    }

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };
    const onMove = function (e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.yaw = Math.max(-1.35, Math.min(1.35, state.yaw + dx * 0.008));
      state.pitch = Math.max(-0.8, Math.min(0.85, state.pitch + dy * 0.007));
    };
    const onUp = function () {
      dragging = false;
      canvas.style.cursor = 'grab';
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    container.querySelectorAll('#tl3d-types .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('#tl3d-types .pill-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        state.type = btn.getAttribute('data-type');
        updateReadout();
      });
    });

    ratioInput.addEventListener('input', function () {
      state.ratio = parseFloat(ratioInput.value);
      updateReadout();
    });
    erInput.addEventListener('input', function () {
      state.eps_r = parseFloat(erInput.value);
      updateReadout();
    });
    fInput.addEventListener('input', function () {
      state.f_MHz = parseFloat(fInput.value);
      updateReadout();
    });

    updateReadout();

    let rafId = null;
    let tPhase = 0;

    function drawArrow2D(ctx, x1, y1, x2, y2, color, lw) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw || 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len > 7) {
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - Math.cos(ang - 0.45) * 6, y2 - Math.sin(ang - 0.45) * 6);
        ctx.lineTo(x2 - Math.cos(ang + 0.45) * 6, y2 - Math.sin(ang + 0.45) * 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function frame() {
      const { ctx, w, h, dpr } = setupHiDPICanvas(canvas, 310);
      const pal = palette();
      tPhase += 0.045 * (3 / Math.sqrt(state.eps_r)) * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Sol: 3B perspektif kılavuz dalga görünümü | Sağ: 2B Enine Kesit + Deri Kalınlığı
      const splitX = Math.round(w * 0.63);
      const cx3 = splitX * 0.5;
      const cy3 = h * 0.52;
      const sc = Math.min(splitX, h) * 0.23;

      // Arka plan ızgarası
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (let gx = 24; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 24; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const zBack = -1.6;
      const zFront = 1.6;

      // 3B Geometri ve İlerleyen E/H TEM Dalga Cepheleri
      if (state.type === 'coaxial') {
        const rOut = 1.05;
        const rIn = Math.max(0.16, rOut / Math.min(5.5, state.ratio));

        // Dış iletken silindir tel kafes halkaları
        for (let zi = 0; zi <= 6; zi++) {
          const zVal = zBack + ((zFront - zBack) * zi) / 6;
          ctx.beginPath();
          for (let a = 0; a <= 36; a++) {
            const th = (a / 36) * Math.PI * 2;
            const p = project3D(rOut * Math.cos(th), rOut * Math.sin(th), zVal, cx3, cy3, sc);
            if (a === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = zi === 6 ? pal.copperLight : 'rgba(217,119,6,0.34)';
          ctx.lineWidth = zi === 6 ? 2.2 : 1.1;
          ctx.stroke();
        }

        // TEM E (radyal oklar) ve H (eşmerkezli halkalar) dalga dilimleri
        for (let s = 0; s < 7; s++) {
          const zVal = zBack + ((zFront - zBack) * s) / 6;
          const amp = Math.cos(tPhase - zVal * 2.1);
          if (Math.abs(amp) > 0.14) {
            // H halkası (kesikli kehribar)
            const rMid = (rIn + rOut) * 0.55;
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            for (let a = 0; a <= 32; a++) {
              const th = (a / 32) * Math.PI * 2;
              const p = project3D(rMid * Math.cos(th), rMid * Math.sin(th), zVal, cx3, cy3, sc);
              if (a === 0) ctx.moveTo(p.x, p.y);
              else ctx.lineTo(p.x, p.y);
            }
            ctx.strokeStyle = pal.amber;
            ctx.globalAlpha = Math.min(0.95, Math.abs(amp));
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();

            // Radyal E okları
            for (let k = 0; k < 6; k++) {
              const th = (k / 6) * Math.PI * 2;
              const r1 = amp >= 0 ? rIn : rOut * 0.94;
              const r2 = amp >= 0 ? rOut * 0.94 : rIn;
              const p1 = project3D(r1 * Math.cos(th), r1 * Math.sin(th), zVal, cx3, cy3, sc);
              const p2 = project3D(r2 * Math.cos(th), r2 * Math.sin(th), zVal, cx3, cy3, sc);
              ctx.save();
              ctx.globalAlpha = Math.min(0.95, 0.25 + Math.abs(amp) * 0.75);
              drawArrow2D(ctx, p1.x, p1.y, p2.x, p2.y, pal.cyan, 1.5);
              ctx.restore();
            }
          }
        }

        // İç iletken çubuk
        for (let a = 0; a < 8; a++) {
          const th = (a / 8) * Math.PI * 2;
          const pB = project3D(rIn * Math.cos(th), rIn * Math.sin(th), zBack, cx3, cy3, sc);
          const pF = project3D(rIn * Math.cos(th), rIn * Math.sin(th), zFront, cx3, cy3, sc);
          ctx.beginPath();
          ctx.moveTo(pB.x, pB.y);
          ctx.lineTo(pF.x, pF.y);
          ctx.strokeStyle = pal.copperLight;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      } else if (state.type === 'two-wire') {
        const sep = Math.min(0.95, 0.35 + state.ratio * 0.08);
        const rWire = 0.16;
        [-sep, sep].forEach(function (xc) {
          for (let a = 0; a < 8; a++) {
            const th = (a / 8) * Math.PI * 2;
            const pB = project3D(xc + rWire * Math.cos(th), rWire * Math.sin(th), zBack, cx3, cy3, sc);
            const pF = project3D(xc + rWire * Math.cos(th), rWire * Math.sin(th), zFront, cx3, cy3, sc);
            ctx.beginPath();
            ctx.moveTo(pB.x, pB.y);
            ctx.lineTo(pF.x, pF.y);
            ctx.strokeStyle = pal.copperLight;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        });
        for (let s = 0; s < 7; s++) {
          const zVal = zBack + ((zFront - zBack) * s) / 6;
          const amp = Math.cos(tPhase - zVal * 2.1);
          if (Math.abs(amp) > 0.15) {
            [-0.35, 0, 0.35].forEach(function (yo) {
              const x1 = amp >= 0 ? -sep + rWire : sep - rWire;
              const x2 = amp >= 0 ? sep - rWire : -sep + rWire;
              const p1 = project3D(x1, yo * 0.5, zVal, cx3, cy3, sc);
              const p2 = project3D(x2, yo * 0.5, zVal, cx3, cy3, sc);
              ctx.save();
              ctx.globalAlpha = Math.abs(amp);
              drawArrow2D(ctx, p1.x, p1.y, p2.x, p2.y, pal.cyan, 1.5);
              ctx.restore();
            });
          }
        }
      } else {
        // Paralel-plaka, Mikroşerit veya Üç-plakalı hat
        const halfW = Math.min(1.15, 0.35 + state.ratio * 0.11);
        const halfGnd = state.type === 'parallel-plate' ? halfW : 1.2;
        const halfD = 0.42;

        function drawPlate(yLevel, hw, col) {
          const c1 = project3D(-hw, yLevel, zBack, cx3, cy3, sc);
          const c2 = project3D(hw, yLevel, zBack, cx3, cy3, sc);
          const c3 = project3D(hw, yLevel, zFront, cx3, cy3, sc);
          const c4 = project3D(-hw, yLevel, zFront, cx3, cy3, sc);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(c1.x, c1.y);
          ctx.lineTo(c2.x, c2.y);
          ctx.lineTo(c3.x, c3.y);
          ctx.lineTo(c4.x, c4.y);
          ctx.closePath();
          ctx.fillStyle = col;
          ctx.fill();
          ctx.strokeStyle = pal.copperLight;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }

        drawPlate(-halfD, halfGnd, 'rgba(217, 119, 6, 0.32)');
        if (state.type === 'stripline') {
          drawPlate(halfD, halfGnd, 'rgba(217, 119, 6, 0.25)');
          drawPlate(0, halfW * 0.65, 'rgba(251, 191, 36, 0.55)');
        } else {
          drawPlate(halfD, state.type === 'microstrip' ? halfW * 0.55 : halfW, 'rgba(251, 191, 36, 0.48)');
        }

        for (let s = 0; s < 7; s++) {
          const zVal = zBack + ((zFront - zBack) * s) / 6;
          const amp = Math.cos(tPhase - zVal * 2.1);
          if (Math.abs(amp) > 0.14) {
            const span = state.type === 'microstrip' ? halfW * 0.5 : halfW * 0.8;
            for (let k = -2; k <= 2; k++) {
              const xv = (k / 2) * span;
              const yStart = state.type === 'stripline' ? 0 : halfD;
              const yEnd = -halfD;
              const p1 = project3D(xv, amp >= 0 ? yStart : yEnd, zVal, cx3, cy3, sc);
              const p2 = project3D(xv, amp >= 0 ? yEnd : yStart, zVal, cx3, cy3, sc);
              ctx.save();
              ctx.globalAlpha = Math.abs(amp);
              drawArrow2D(ctx, p1.x, p1.y, p2.x, p2.y, pal.cyan, 1.5);
              ctx.restore();
            }
            // H alanı enine kesikli çizgisi
            const h1 = project3D(-span, 0, zVal, cx3, cy3, sc);
            const h2 = project3D(span, 0, zVal, cx3, cy3, sc);
            ctx.save();
            ctx.setLineDash([4, 3]);
            ctx.globalAlpha = Math.abs(amp);
            drawArrow2D(ctx, amp >= 0 ? h1.x : h2.x, amp >= 0 ? h1.y : h2.y, amp >= 0 ? h2.x : h1.x, amp >= 0 ? h2.y : h1.y, pal.amber, 1.4);
            ctx.restore();
          }
        }
      }

      // Sağ Bölme: 2B Enine Kesit & Deri Etkisi Yakınlaştırması (Şekil 8-1 / Şekil 8-3)
      ctx.beginPath();
      ctx.moveTo(splitX, 14);
      ctx.lineTo(splitX, h - 14);
      ctx.strokeStyle = pal.axis;
      ctx.stroke();

      const cx2 = splitX + (w - splitX) * 0.5;
      const cy2 = h * 0.52;
      const rBox = Math.min(w - splitX, h) * 0.32;

      ctx.font = '700 11px "Inter", system-ui, sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'center';
      ctx.fillText('ENİNE KESİT (E: düz, H: kesikli)', cx2, 24);

      if (state.type === 'coaxial') {
        const ro = rBox;
        const ri = Math.max(12, ro / Math.min(5.2, state.ratio));
        ctx.beginPath();
        ctx.arc(cx2, cy2, ro, 0, Math.PI * 2);
        ctx.fillStyle = pal.diel;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = pal.copper;
        ctx.stroke();

        // Deri kalınlığı parıltısı
        const skinPx = Math.max(1.4, 18 / Math.sqrt(state.f_MHz));
        ctx.beginPath();
        ctx.arc(cx2, cy2, ri + skinPx * 0.4, 0, Math.PI * 2);
        ctx.strokeStyle = pal.rose;
        ctx.lineWidth = skinPx;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx2, cy2, ri, 0, Math.PI * 2);
        ctx.fillStyle = pal.copperLight;
        ctx.fill();

        // H halkası
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx2, cy2, (ri + ro) * 0.55, 0, Math.PI * 2);
        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        for (let k = 0; k < 8; k++) {
          const th = (k / 8) * Math.PI * 2;
          drawArrow2D(ctx, cx2 + ri * Math.cos(th), cy2 + ri * Math.sin(th), cx2 + (ro - 4) * Math.cos(th), cy2 + (ro - 4) * Math.sin(th), pal.cyan, 1.4);
        }
      } else if (state.type === 'two-wire') {
        const sep = Math.min(rBox * 0.72, 24 + state.ratio * 6);
        const rw = 13;
        [-sep, sep].forEach(function (dx, idx) {
          ctx.beginPath();
          ctx.arc(cx2 + dx, cy2, rw, 0, Math.PI * 2);
          ctx.fillStyle = pal.copperLight;
          ctx.fill();
          ctx.lineWidth = Math.max(1.5, 14 / Math.sqrt(state.f_MHz));
          ctx.strokeStyle = pal.rose;
          ctx.stroke();

          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(cx2 + dx, cy2, rw + 12, 0, Math.PI * 2);
          ctx.strokeStyle = pal.amber;
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px monospace';
          ctx.fillText(idx === 0 ? '+' : '−', cx2 + dx, cy2 + 4);
        });
        [-18, 0, 18].forEach(function (dy) {
          drawArrow2D(ctx, cx2 - sep + rw, cy2 + dy * 0.5, cx2 + sep - rw, cy2 + dy * 0.5, pal.cyan, 1.4);
        });
      } else {
        // Paralel plaka / Mikroşerit / Üç-plakalı (Şekil 8-3a, 8-3b!)
        const subW = rBox * 1.75;
        const subH = state.type === 'stripline' ? rBox * 1.05 : rBox * 0.65;
        const stripW = state.type === 'parallel-plate' ? subW : Math.min(subW * 0.85, 22 + state.ratio * 11);

        // Dielektrik alttaş
        ctx.fillStyle = pal.diel;
        ctx.fillRect(cx2 - subW / 2, cy2 - subH / 2, subW, subH);
        ctx.strokeStyle = pal.axis;
        ctx.strokeRect(cx2 - subW / 2, cy2 - subH / 2, subW, subH);

        // Alt toprak düzlemi
        ctx.fillStyle = pal.copper;
        ctx.fillRect(cx2 - subW / 2, cy2 + subH / 2, subW, 7);

        if (state.type === 'stripline') {
          // Üst toprak düzlemi + ortada ince şerit (Şekil 8-3b)
          ctx.fillRect(cx2 - subW / 2, cy2 - subH / 2 - 7, subW, 7);
          ctx.fillStyle = pal.copperLight;
          ctx.fillRect(cx2 - stripW / 2, cy2 - 3, stripW, 6);
          [-stripW * 0.3, 0, stripW * 0.3].forEach(function (dx) {
            drawArrow2D(ctx, cx2 + dx, cy2 - 3, cx2 + dx, cy2 - subH / 2 + 2, pal.cyan, 1.4);
            drawArrow2D(ctx, cx2 + dx, cy2 + 3, cx2 + dx, cy2 + subH / 2 - 2, pal.cyan, 1.4);
          });
        } else {
          // Üst şerit
          ctx.fillStyle = pal.copperLight;
          ctx.fillRect(cx2 - stripW / 2, cy2 - subH / 2 - 6, stripW, 6);
          [-stripW * 0.32, 0, stripW * 0.32].forEach(function (dx) {
            drawArrow2D(ctx, cx2 + dx, cy2 - subH / 2, cx2 + dx, cy2 + subH / 2 - 2, pal.cyan, 1.4);
          });
          // Mikroşeritte havaya taşan saçaklanma (fringing) çizgileri! (Şekil 8-3a)
          if (state.type === 'microstrip') {
            [-1, 1].forEach(function (sgn) {
              ctx.save();
              ctx.strokeStyle = pal.cyan;
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(cx2 + (sgn * stripW) / 2, cy2 - subH / 2 - 3);
              ctx.quadraticCurveTo(cx2 + sgn * (stripW * 0.95), cy2 - subH * 0.9, cx2 + sgn * (stripW * 0.8), cy2 + subH / 2);
              ctx.stroke();
              ctx.restore();
            });
          }
        }
      }

      ctx.fillStyle = pal.rose;
      ctx.font = '600 10px "Inter", sans-serif';
      ctx.fillText('Pembe halka: Deri kalınlığı δ akım bölgesi', cx2, h - 14);

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return function cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }

  // =========================================================================
  // LAB 2: BOZULMASIZ HAT (HEAVISIDE R/L = G/C) VE DAĞILMA (DİSPERSİYON) LABI
  // =========================================================================
  function mountDistortionDispersionLab(container) {
    let state = {
      mode: 'dispersive', // 'lossless' | 'distortionless' | 'dispersive'
      R: 2.4,             // Ohm/m
      L_uH: 0.4,          // uH/m
      G_mS: 0.15,         // mS/m
      C_pF: 160,          // pF/m  (L/C = 2500 => R0 = 50 Ohm; R/L = 6e6; G/C bozulmasız için G = 0.96 mS/m)
      distance_m: 18
    };

    container.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div>
            <span class="lab-badge">HEAVISIDE BOZULMASIZ HAT &amp; DAĞILMA LABI</span>
            <h4>Neden $R/L = G/C$ Olmadığında Çok-Frekanslı Sinyal Şekli Bozulur?</h4>
          </div>
          <div class="lab-type-pills" id="dist-presets">
            <button type="button" class="pill-btn" data-mode="lossless">Kayıpsız ($R=0, G=0$)</button>
            <button type="button" class="pill-btn" data-mode="distortionless">Bozulmasız ($R/L = G/C$)</button>
            <button type="button" class="pill-btn active" data-mode="dispersive">Kayıplı &amp; Dağıtıcı ($R/L \\neq G/C$)</button>
          </div>
        </div>
        <div class="lab-canvas-wrap">
          <canvas class="lab-canvas" id="dist-canvas" style="height:250px"></canvas>
        </div>
        <div class="lab-controls-grid">
          <label class="ctrl-item">
            <span>Seri Direnç $R$: <strong id="dist-r-val">2.4 Ω/m</strong></span>
            <input type="range" id="dist-r" min="0" max="5" step="0.1" value="2.4" />
          </label>
          <label class="ctrl-item">
            <span>Paralel İletkenlik $G$: <strong id="dist-g-val">0.15 mS/m</strong></span>
            <input type="range" id="dist-g" min="0" max="2.5" step="0.02" value="0.15" />
          </label>
          <label class="ctrl-item">
            <span>Hat Mesafesi $z$: <strong id="dist-z-val">18 m</strong></span>
            <input type="range" id="dist-z" min="2" max="40" step="1" value="18" />
          </label>
        </div>
        <div class="metrics-strip" id="dist-metrics"></div>
      </div>
    `;

    const canvas = container.querySelector('#dist-canvas');
    const rIn = container.querySelector('#dist-r');
    const gIn = container.querySelector('#dist-g');
    const zIn = container.querySelector('#dist-z');
    const metricsEl = container.querySelector('#dist-metrics');

    function applyPreset(mode) {
      state.mode = mode;
      if (mode === 'lossless') {
        state.R = 0;
        state.G_mS = 0;
      } else if (mode === 'distortionless') {
        state.R = 2.0;
        // G = R * C / L = 2.0 * 160e-12 / 0.4e-6 = 0.8e-3 S/m = 0.80 mS/m
        state.G_mS = (state.R * (state.C_pF * 1e-12) / (state.L_uH * 1e-6)) * 1e3;
      } else {
        state.R = 2.8;
        state.G_mS = 0.06;
      }
      rIn.value = state.R;
      gIn.value = state.G_mS;
      syncUI();
    }

    function gammaAtOmega(omega) {
      const L = state.L_uH * 1e-6;
      const C = state.C_pF * 1e-12;
      const G = state.G_mS * 1e-3;
      return cx.sqrt(cx.mul({ re: state.R, im: omega * L }, { re: G, im: omega * C }));
    }

    function syncUI() {
      container.querySelector('#dist-r-val').textContent = `${state.R.toFixed(2)} Ω/m`;
      container.querySelector('#dist-g-val').textContent = `${state.G_mS.toFixed(2)} mS/m`;
      container.querySelector('#dist-z-val').textContent = `${state.distance_m} m`;

      const L = state.L_uH * 1e-6;
      const C = state.C_pF * 1e-12;
      const G = state.G_mS * 1e-3;
      const ratioRL = state.R / L;
      const ratioGC = G / C;
      const isMatch = Math.abs(ratioRL - ratioGC) <= 0.03 * Math.max(1, ratioRL, ratioGC);

      const w1 = 2 * Math.PI * 1e6;
      const w3 = 3 * w1;
      const g1 = gammaAtOmega(w1);
      const g3 = gammaAtOmega(w3);
      const up1 = g1.im > 0 ? w1 / g1.im : 1 / Math.sqrt(L * C);
      const up3 = g3.im > 0 ? w3 / g3.im : 1 / Math.sqrt(L * C);

      metricsEl.innerHTML = `
        <div class="metric-box"><span class="m-lbl">$R / L$ Oranı</span><strong class="m-val">${M.formatSmart(ratioRL / 1e6, 3)}×10⁶ s⁻¹</strong></div>
        <div class="metric-box"><span class="m-lbl">$G / C$ Oranı</span><strong class="m-val">${M.formatSmart(ratioGC / 1e6, 3)}×10⁶ s⁻¹</strong></div>
        <div class="metric-box"><span class="m-lbl">1. Harmonik Hızı $u_p(f_0)$</span><strong class="m-val accent">${M.formatSmart(up1 / 1e8, 4)}×10⁸ m/s</strong></div>
        <div class="metric-box"><span class="m-lbl">3. Harmonik Hızı $u_p(3f_0)$</span><strong class="m-val ${isMatch ? 'emerald' : 'rose'}">${M.formatSmart(up3 / 1e8, 4)}×10⁸ m/s</strong></div>
        <div class="metric-box"><span class="m-lbl">Darbe Şekli Durumu</span><strong class="m-val ${isMatch ? 'emerald' : 'warn'}">${state.R === 0 && state.G_mS === 0 ? 'Kayıpsız & Bozulmasız' : isMatch ? '✓ Bozulmasız (Yalnız Zayıflar)' : '⚠ Dağıtıcı (Şekil Bozulur)'}</strong></div>
      `;
      renderTex(metricsEl);
    }

    container.querySelectorAll('#dist-presets .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('#dist-presets .pill-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        applyPreset(btn.getAttribute('data-mode'));
      });
    });

    rIn.addEventListener('input', function () {
      state.R = parseFloat(rIn.value);
      syncUI();
    });
    gIn.addEventListener('input', function () {
      state.G_mS = parseFloat(gIn.value);
      syncUI();
    });
    zIn.addEventListener('input', function () {
      state.distance_m = parseFloat(zIn.value);
      syncUI();
    });

    syncUI();

    let rafId = null;
    let animT = 0;

    function frame() {
      const { ctx, w, h, dpr } = setupHiDPICanvas(canvas, 250);
      const pal = palette();
      animT += 0.025;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Eksen
      const midY = h * 0.54;
      const padX = 44;
      const plotW = w - padX * 2;
      const ampPx = h * 0.33;

      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(padX, midY);
      ctx.lineTo(w - padX, midY);
      ctx.stroke();

      // Çok-harmonikli karemsi sinyal: sin(wt) + (1/3)sin(3wt) + (1/5)sin(5wt)
      const w0 = 2 * Math.PI * 0.8e6; // 0.8 MHz baz frekans (görsel netlik için)
      const harmonics = [1, 3, 5];
      const gList = harmonics.map(function (n) {
        return gammaAtOmega(n * w0);
      });
      // Giriş gecikmesini hizalamak için ideal gecikme t_delay = z * sqrt(LC)
      const tIdeal = state.distance_m * Math.sqrt(state.L_uH * 1e-6 * state.C_pF * 1e-12);

      // 1) Giriş dalga şekli v(0, t) (Kesikli referans)
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const u = (i / 220) * 2 * Math.PI * 1.5;
        let val = 0;
        harmonics.forEach(function (n) {
          val += Math.sin(n * (u - animT * 0.5)) / n;
        });
        const px = padX + (i / 220) * plotW;
        const py = midY - val * ampPx;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.muted;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // 2) z mesafesindeki çıkış dalga şekli v(z, t + t_ideal) (Gecikmesi hizalanmış karşılaştırma!)
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const u = (i / 220) * 2 * Math.PI * 1.5;
        let val = 0;
        harmonics.forEach(function (n, idx) {
          const g = gList[idx];
          const atten = Math.exp(-g.re * state.distance_m);
          // Faz kayması farkı: n * w0 * tIdeal - beta_n * z
          const phaseSlip = n * w0 * tIdeal - g.im * state.distance_m;
          val += (atten * Math.sin(n * (u - animT * 0.5) + phaseSlip)) / n;
        });
        const px = padX + (i / 220) * plotW;
        const py = midY - val * ampPx;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Lejant
      ctx.font = '600 11px "Inter", system-ui, sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.fillText('╌╌ Giriş Dalga Şekli v(0, t)', padX + 4, 22);
      ctx.fillStyle = pal.cyan;
      ctx.fillText(`━━ z = ${state.distance_m} m Sonundaki Dalga Şekli v(z, t)`, padX + 195, 22);

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
    return function cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  // =========================================================================
  // LAB 3: AÇIK-DEVRE VE KISA-DEVRE REAKTANS DÖNÜŞTÜRÜCÜ (ℓ / λ SİMÜLATÖRÜ)
  // =========================================================================
  function mountOpenShortReactanceLab(container) {
    let state = {
      R0: 75,
      len_lambda: 0.15 // Örnek 8-4: 1.5 m / 10 m = 0.15 lambda!
    };

    container.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div>
            <span class="lab-badge">UHF DEVRE ELEMANI &amp; ÇEYREK-DALGA EVİRİCİ</span>
            <h4>Açık-Devre ($Z_{io} = -jR_0\\cot\\beta\\ell$) ve Kısa-Devre ($Z_{is} = jR_0\\tan\\beta\\ell$) Reaktansları</h4>
          </div>
          <div class="lab-type-pills" id="ocsc-presets">
            <button type="button" class="pill-btn" data-l="0.05">Çok Kısa ($0.05\\lambda$)</button>
            <button type="button" class="pill-btn active" data-l="0.15">Örnek 8-4a ($0.15\\lambda$)</button>
            <button type="button" class="pill-btn" data-l="0.25">Çeyrek Dalga ($0.25\\lambda$)</button>
            <button type="button" class="pill-btn" data-l="0.30">Örnek 8-4b ($0.30\\lambda$)</button>
            <button type="button" class="pill-btn" data-l="0.50">Yarım Dalga ($0.50\\lambda$)</button>
          </div>
        </div>
        <div class="lab-canvas-wrap">
          <canvas class="lab-canvas" id="ocsc-canvas" style="height:245px"></canvas>
        </div>
        <div class="lab-controls-grid">
          <label class="ctrl-item">
            <span>Hat Uzunluğu ($\\ell / \\lambda$): <strong id="ocsc-l-val">0.150 λ</strong></span>
            <input type="range" id="ocsc-l" min="0.02" max="0.98" step="0.005" value="0.15" />
          </label>
          <label class="ctrl-item">
            <span>Öz Direnç ($R_0$): <strong id="ocsc-r0-val">75 Ω</strong></span>
            <input type="range" id="ocsc-r0" min="25" max="150" step="5" value="75" />
          </label>
        </div>
        <div class="metrics-strip" id="ocsc-metrics"></div>
      </div>
    `;

    const canvas = container.querySelector('#ocsc-canvas');
    const lIn = container.querySelector('#ocsc-l');
    const r0In = container.querySelector('#ocsc-r0');
    const metricsEl = container.querySelector('#ocsc-metrics');

    function render() {
      const { ctx, w, h, dpr } = setupHiDPICanvas(canvas, 245);
      const pal = palette();

      const bl = 2 * Math.PI * state.len_lambda;
      const tanV = Math.tan(bl);
      const cotV = 1 / tanV;
      const Xis = state.R0 * tanV;
      const Xio = -state.R0 * cotV;

      container.querySelector('#ocsc-l-val').textContent = `${state.len_lambda.toFixed(3)} λ (βℓ = ${(state.len_lambda * 360).toFixed(1)}°)`;
      container.querySelector('#ocsc-r0-val').textContent = `${state.R0} Ω`;

      const scBehavior =
        Math.abs(Math.cos(bl)) < 0.04
          ? 'Açık Devre (∞ Rezonans!)'
          : Math.abs(Math.sin(bl)) < 0.04
          ? 'Kısa Devre (0 Ω)'
          : Xis > 0
          ? 'Endüktif (+jX_is → L eşdeğeri)'
          : 'Kapasitif (−j|X_is| → C eşdeğeri)';

      const ocBehavior =
        Math.abs(Math.sin(bl)) < 0.04
          ? 'Açık Devre (∞)'
          : Math.abs(Math.cos(bl)) < 0.04
          ? 'Kısa Devre (0 Ω!)'
          : Xio > 0
          ? 'Endüktif (+jX_io)'
          : 'Kapasitif (−j|X_io|)';

      metricsEl.innerHTML = `
        <div class="metric-box"><span class="m-lbl">Kısa-Devre Giriş $Z_{is}$</span><strong class="m-val accent">${Math.abs(Xis) > 4000 ? '→ ∞ (Açık Devre!)' : (Xis >= 0 ? '+j' : '−j') + M.formatSmart(Math.abs(Xis), 4) + ' Ω'}</strong></div>
        <div class="metric-box"><span class="m-lbl">Kısa-Devre Davranışı</span><strong class="m-val ${Xis >= 0 ? 'amber' : 'purple'}">${scBehavior}</strong></div>
        <div class="metric-box"><span class="m-lbl">Açık-Devre Giriş $Z_{io}$</span><strong class="m-val emerald">${Math.abs(Xio) > 4000 ? '→ ∞ (Açık Devre)' : (Xio >= 0 ? '+j' : '−j') + M.formatSmart(Math.abs(Xio), 4) + ' Ω'}</strong></div>
        <div class="metric-box"><span class="m-lbl">Açık-Devre Davranışı</span><strong class="m-val">${ocBehavior}</strong></div>
        <div class="metric-box"><span class="m-lbl">Değişmez $\\sqrt{Z_{io} Z_{is}}$</span><strong class="m-val emerald">${state.R0} Ω (= $R_0$)</strong></div>
      `;
      renderTex(metricsEl);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 52;
      const padR = 24;
      const padY = 26;
      const pw = w - padL - padR;
      const ph = h - padY * 2;
      const midY = padY + ph / 2;
      const maxX = state.R0 * 3.5;

      // Eksenler ve λ/4, λ/2, 3λ/4 düşey asimptot çizgileri
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(padL, midY);
      ctx.lineTo(w - padR, midY);
      ctx.moveTo(padL, padY);
      ctx.lineTo(padL, h - padY);
      ctx.stroke();

      [0.25, 0.5, 0.75].forEach(function (q) {
        const qx = padL + q * pw;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = pal.grid;
        ctx.beginPath();
        ctx.moveTo(qx, padY);
        ctx.lineTo(qx, h - padY);
        ctx.stroke();
        ctx.fillStyle = pal.muted;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(q + 'λ', qx - 14, h - 8);
        ctx.restore();
      });

      function plotCurve(fn, col) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        let drawing = false;
        ctx.beginPath();
        for (let i = 1; i < 360; i++) {
          const u = i / 360;
          const val = fn(2 * Math.PI * u);
          if (!Number.isFinite(val) || Math.abs(val) > maxX * 1.15) {
            drawing = false;
            continue;
          }
          const px = padL + u * pw;
          const py = midY - (val / maxX) * (ph / 2);
          if (!drawing) {
            ctx.moveTo(px, py);
            drawing = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // X_is = R0 tan(beta*ell) (Mavi) ve X_io = -R0 cot(beta*ell) (Yeşil)
      plotCurve(function (b) {
        return state.R0 * Math.tan(b);
      }, pal.cyan);
      plotCurve(function (b) {
        return -state.R0 / Math.tan(b);
      }, pal.emerald);

      // Seçili uzunluk işaretçisi
      const curX = padL + state.len_lambda * pw;
      ctx.save();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(curX, padY);
      ctx.lineTo(curX, h - padY);
      ctx.stroke();

      if (Math.abs(Xis) <= maxX) {
        const pyS = midY - (Xis / maxX) * (ph / 2);
        ctx.beginPath();
        ctx.arc(curX, pyS, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.cyan;
        ctx.fill();
      }
      if (Math.abs(Xio) <= maxX) {
        const pyO = midY - (Xio / maxX) * (ph / 2);
        ctx.beginPath();
        ctx.arc(curX, pyO, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.emerald;
        ctx.fill();
      }
      ctx.restore();

      ctx.font = '600 11px "Inter", sans-serif';
      ctx.fillStyle = pal.cyan;
      ctx.fillText('━━ Kısa-Devre X_is = R₀ tan(βℓ)', padL + 10, 18);
      ctx.fillStyle = pal.emerald;
      ctx.fillText('━━ Açık-Devre X_io = −R₀ cot(βℓ)', padL + 220, 18);

      ctx.restore();
    }

    container.querySelectorAll('#ocsc-presets .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('#ocsc-presets .pill-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        state.len_lambda = parseFloat(btn.getAttribute('data-l'));
        lIn.value = state.len_lambda;
        render();
      });
    });

    lIn.addEventListener('input', function () {
      state.len_lambda = parseFloat(lIn.value);
      render();
    });
    r0In.addEventListener('input', function () {
      state.R0 = parseFloat(r0In.value);
      render();
    });

    window.addEventListener('resize', render);
    setTimeout(render, 0);
    return function cleanup() {
      window.removeEventListener('resize', render);
    };
  }

  // =========================================================================
  // LAB 4: YARIKLI HAT (SLOTTED-LINE) & DURAN DALGA OSİLOSKOPU
  // =========================================================================
  function mountSlottedLineOscilloscope(container, initialOpts) {
    const init = Object.assign(
      {
        R0: 50,
        RL: 30,
        XL: -40,        // Varsayılan: Örnek 8-5 (S = 3.0, ZL = 30 - j40)
        len_lambda: 1.2,
        probe_zPrime_lambda: 0.125, // 0.05 m / 0.4 m = 0.125 lambda (ilk V_min!)
        showCurrentEnvelope: true,
        compact: false
      },
      initialOpts || {}
    );

    let state = {
      R0: init.R0,
      RL: init.RL,
      XL: init.XL,
      isOpen: false,
      len_lambda: init.len_lambda,
      probe_lambda: init.probe_zPrime_lambda,
      showComponents: true,
      showCurrent: init.showCurrentEnvelope,
      paused: false
    };

    container.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div>
            <span class="lab-badge">YARIKLI HAT (SLOTTED-LINE) &amp; DURAN DALGA OSİLOSKOPU</span>
            <h4>İleri Dalga $v^+$, Yansıyan Dalga $v^-$, Duran Dalga Zarfı $|V(z')|$ ve Gezici RF Probu</h4>
          </div>
          <div class="lab-type-pills" id="swr-presets">
            <button type="button" class="pill-btn" data-p="matched">Uyumlu ($Z_L=R_0$)</button>
            <button type="button" class="pill-btn" data-p="short">Kısa Devre ($0$)</button>
            <button type="button" class="pill-btn" data-p="open">Açık Devre ($\\infty$)</button>
            <button type="button" class="pill-btn active" data-p="ex85">Örnek 8-5 ($30-j40$)</button>
            <button type="button" class="pill-btn" data-p="ex86">Örnek 8-6 ($25+j25$)</button>
            <button type="button" class="pill-btn" data-p="rl_gt">Reel $R_L > R_0$</button>
          </div>
        </div>
        <div class="lab-canvas-wrap">
          <canvas class="lab-canvas" id="swr-canvas" style="height:285px;cursor:ew-resize"></canvas>
          <div class="canvas-hint-chip">🔎 Hat üzerindeki <strong>kehribar RF probunu</strong> sürükleyerek $V_{\\min}$ ve $V_{\\max}$ noktalarını ölçün!</div>
        </div>
        <div class="lab-controls-grid">
          <label class="ctrl-item">
            <span>Yük Direnci $R_L$: <strong id="swr-rl-val">30 Ω</strong></span>
            <input type="range" id="swr-rl" min="0" max="200" step="5" value="30" />
          </label>
          <label class="ctrl-item">
            <span>Yük Reaktansı $X_L$: <strong id="swr-xl-val">−40 Ω</strong></span>
            <input type="range" id="swr-xl" min="-150" max="150" step="5" value="-40" />
          </label>
          <label class="ctrl-item">
            <span>Prob Konumu $z'$ (Yükten): <strong id="swr-pr-val">0.125 λ</strong></span>
            <input type="range" id="swr-pr" min="0" max="1.2" step="0.005" value="0.125" />
          </label>
        </div>
        <div class="metrics-strip" id="swr-metrics"></div>
      </div>
    `;

    const canvas = container.querySelector('#swr-canvas');
    const rlIn = container.querySelector('#swr-rl');
    const xlIn = container.querySelector('#swr-xl');
    const prIn = container.querySelector('#swr-pr');
    const metricsEl = container.querySelector('#swr-metrics');

    function getGamma() {
      if (state.isOpen) return { re: 1, im: 0 };
      const ZL = { re: state.RL, im: state.XL };
      return cx.div(cx.sub(ZL, { re: state.R0, im: 0 }), cx.add(ZL, { re: state.R0, im: 0 }));
    }

    function updateMetrics() {
      const G = getGamma();
      const magG = cx.abs(G);
      const thRad = cx.arg(G);
      const thDeg = thRad * M.constants.RAD2DEG;
      const S = magG >= 0.999 ? Infinity : (1 + magG) / (1 - magG);

      // Prob noktasında |V(z')| / |V+| = |1 + Gamma * e^{-j 4*pi*z'/lambda}|
      const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * state.probe_lambda));
      const vNorm = cx.abs(cx.add({ re: 1, im: 0 }, rot));
      const iNorm = cx.abs(cx.sub({ re: 1, im: 0 }, rot));
      const Z_local = cx.scale(
        cx.div(cx.add({ re: 1, im: 0 }, rot), cx.sub({ re: 1, im: 0 }, rot)),
        state.R0
      );

      // İlk V_min konumu: theta_G - 4*pi*(z'_m / lambda) = -pi => z'_m / lambda = (theta_G + pi)/(4*pi) mod 0.5
      let zm_lam = ((thRad + Math.PI) / (4 * Math.PI)) % 0.5;
      if (zm_lam < 0) zm_lam += 0.5;

      container.querySelector('#swr-rl-val').textContent = state.isOpen ? '∞ (Açık)' : `${state.RL} Ω`;
      container.querySelector('#swr-xl-val').textContent = state.isOpen ? '0 Ω' : `${state.XL >= 0 ? '+' : ''}${state.XL} Ω`;
      container.querySelector('#swr-pr-val').textContent = `${state.probe_lambda.toFixed(3)} λ`;

      metricsEl.innerHTML = `
        <div class="metric-box"><span class="m-lbl">Yansıma Katsayısı $\\Gamma$</span><strong class="m-val accent">${magG.toFixed(3)} ∠ ${thDeg.toFixed(1)}°</strong></div>
        <div class="metric-box"><span class="m-lbl">Duran-Dalga Oranı $S$</span><strong class="m-val ${S > 5 ? 'rose' : 'amber'}">${!Number.isFinite(S) ? '∞' : S.toFixed(2)} ${Number.isFinite(S) ? '(' + (20 * Math.log10(Math.max(1, S))).toFixed(1) + ' dB)' : ''}</strong></div>
        <div class="metric-box"><span class="m-lbl">İlk $V_{\\min}$ ($z'_m$)</span><strong class="m-val">${magG < 1e-4 ? 'Yok (Düz)' : zm_lam.toFixed(3) + ' λ'}</strong></div>
        <div class="metric-box"><span class="m-lbl">Prob $|V(z')| / |V^+|$</span><strong class="m-val emerald">${vNorm.toFixed(3)} (Akım: ${iNorm.toFixed(3)})</strong></div>
        <div class="metric-box"><span class="m-lbl">Probda Empedans $Z(z')$</span><strong class="m-val">${iNorm < 1e-3 ? '→ ∞' : cx.formatRect(Z_local, 3) + ' Ω'}</strong></div>
      `;
      renderTex(metricsEl);
    }

    container.querySelectorAll('#swr-presets .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('#swr-presets .pill-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        const p = btn.getAttribute('data-p');
        state.isOpen = false;
        if (p === 'matched') {
          state.RL = 50;
          state.XL = 0;
        } else if (p === 'short') {
          state.RL = 0;
          state.XL = 0;
          state.probe_lambda = 0.25;
        } else if (p === 'open') {
          state.isOpen = true;
          state.probe_lambda = 0.25;
        } else if (p === 'ex85') {
          state.R0 = 50;
          state.RL = 30;
          state.XL = -40;
          state.probe_lambda = 0.125;
        } else if (p === 'ex86') {
          state.R0 = 50;
          state.RL = 25;
          state.XL = 25;
          state.probe_lambda = 0.089;
        } else if (p === 'rl_gt') {
          state.R0 = 50;
          state.RL = 125;
          state.XL = 0;
          state.probe_lambda = 0;
        }
        rlIn.value = state.RL;
        xlIn.value = state.XL;
        prIn.value = state.probe_lambda;
        updateMetrics();
      });
    });

    rlIn.addEventListener('input', function () {
      state.isOpen = false;
      state.RL = parseFloat(rlIn.value);
      updateMetrics();
    });
    xlIn.addEventListener('input', function () {
      state.isOpen = false;
      state.XL = parseFloat(xlIn.value);
      updateMetrics();
    });
    prIn.addEventListener('input', function () {
      state.probe_lambda = parseFloat(prIn.value);
      updateMetrics();
    });

    let draggingProbe = false;
    function setProbeFromMouse(ev) {
      const rect = canvas.getBoundingClientRect();
      const padL = 48;
      const padR = 54;
      const pw = Math.max(100, rect.width - padL - padR);
      // Sağ uç yük (z' = 0), sol uç kaynak (z' = len_lambda) -> Şekil 8-4 ile birebir aynı yön!
      const fracFromLeft = Math.max(0, Math.min(1, (ev.clientX - rect.left - padL) / pw));
      state.probe_lambda = M.roundTo((1 - fracFromLeft) * state.len_lambda, 3);
      prIn.value = state.probe_lambda;
      updateMetrics();
    }
    const onDown = function (ev) {
      draggingProbe = true;
      setProbeFromMouse(ev);
    };
    const onMove = function (ev) {
      if (draggingProbe) setProbeFromMouse(ev);
    };
    const onUp = function () {
      draggingProbe = false;
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    updateMetrics();

    let rafId = null;
    let wt = 0;

    function frame() {
      const { ctx, w, h, dpr } = setupHiDPICanvas(canvas, 285);
      const pal = palette();
      if (!state.paused) wt += 0.05;

      const G = getGamma();
      const magG = cx.abs(G);
      const thG = cx.arg(G);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 48;
      const padR = 54;
      const pw = w - padL - padR;
      const midY = h * 0.48;
      const scaleY = h * 0.175; // |V| = 2 V+ olduğunda tepe 2 * scaleY = 0.35 h

      // Kaynak (sol, z = 0) ve Yük (sağ, z = ℓ, z' = 0) Şekil 8-4 şeması gibi!
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(padL, midY);
      ctx.lineTo(w - padR, midY);
      ctx.moveTo(w - padR, 26);
      ctx.lineTo(w - padR, h - 42);
      ctx.stroke();

      // Çift cetvel: Altta kaynak referanslı z ve yük referanslı ← z' = ℓ − z!
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'center';
      for (let dLam = 0; dLam <= state.len_lambda + 0.001; dLam += 0.25) {
        const px = padL + (1 - dLam / state.len_lambda) * pw;
        ctx.beginPath();
        ctx.moveTo(px, h - 40);
        ctx.lineTo(px, h - 34);
        ctx.strokeStyle = pal.axis;
        ctx.stroke();
        ctx.fillText(`z'=${dLam.toFixed(2)}λ`, px, h - 22);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.cyan;
      ctx.fillText('⚡ Kaynak (z = 0) ──► +z ilerleyen', padL, h - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = pal.rose;
      ctx.fillText('◄── z\' = ℓ − z   [YÜK Z_L, z\'=0]', w - padR, h - 6);

      // 1) Akım Duran Dalga Zarfı |I(z')|*R0 (Kesikli Yeşil)
      if (state.showCurrent) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const zP = (1 - i / 220) * state.len_lambda;
          const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * zP));
          const iEnv = cx.abs(cx.sub({ re: 1, im: 0 }, rot));
          const px = padL + (i / 220) * pw;
          const py = midY - iEnv * scaleY;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2) Gerilim Duran Dalga Zarfı ±|V(z')| (Kalın Kehribar)
      [1, -1].forEach(function (sgn) {
        ctx.save();
        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const zP = (1 - i / 220) * state.len_lambda;
          const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * zP));
          const vEnv = cx.abs(cx.add({ re: 1, im: 0 }, rot));
          const px = padL + (i / 220) * pw;
          const py = midY - sgn * vEnv * scaleY;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      });

      // 3) İleri v+(z',t) (Mavi) ve Yansıyan v-(z',t) (Pembe) yürüyen dalgalar
      if (state.showComponents) {
        // v+ sağa doğru (+z, azalan z') ilerler: cos(wt + 2*pi*z'/lambda)
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = pal.cyan;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const zP = (1 - i / 220) * state.len_lambda;
          const vFwd = Math.cos(wt + 2 * Math.PI * zP);
          const px = padL + (i / 220) * pw;
          const py = midY - vFwd * scaleY;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // v- sola doğru (-z, artan z') ilerler: |G| cos(wt - 2*pi*z'/lambda + thG)
        if (magG > 0.01) {
          ctx.strokeStyle = pal.rose;
          ctx.beginPath();
          for (let i = 0; i <= 220; i++) {
            const zP = (1 - i / 220) * state.len_lambda;
            const vRef = magG * Math.cos(wt - 2 * Math.PI * zP + thG);
            const px = padL + (i / 220) * pw;
            const py = midY - vRef * scaleY;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4) Toplam anlık gerilim v(z', t) = v+ + v-
      ctx.save();
      ctx.strokeStyle = pal.text;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const zP = (1 - i / 220) * state.len_lambda;
        const vTot =
          Math.cos(wt + 2 * Math.PI * zP) +
          magG * Math.cos(wt - 2 * Math.PI * zP + thG);
        const px = padL + (i / 220) * pw;
        const py = midY - vTot * scaleY;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // 5) Gezici Yarıklı Hat Probu (Slotted-Line Probe)
      const probePx = padL + (1 - state.probe_lambda / state.len_lambda) * pw;
      const rotP = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * state.probe_lambda));
      const vEnvP = cx.abs(cx.add({ re: 1, im: 0 }, rotP));

      ctx.save();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(probePx, 24);
      ctx.lineTo(probePx, h - 40);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(probePx, midY - vEnvP * scaleY, 6, 0, Math.PI * 2);
      ctx.fillStyle = pal.amber;
      ctx.fill();

      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.amber;
      ctx.textAlign = probePx > w * 0.7 ? 'right' : 'left';
      const off = probePx > w * 0.7 ? -8 : 8;
      ctx.fillText(`PROB z'=${state.probe_lambda.toFixed(3)}λ | |V|=${vEnvP.toFixed(2)}`, probePx + off, 20);
      ctx.restore();

      // Üst mini lejant
      ctx.font = '600 10.5px "Inter", sans-serif';
      ctx.fillStyle = pal.amber;
      ctx.fillText('━━ |V(z\')| Zarfı', padL, 18);
      ctx.fillStyle = pal.emerald;
      ctx.fillText('╌╌ |I(z\')|R₀ Zarfı', padL + 102, 18);
      ctx.fillStyle = pal.cyan;
      ctx.fillText('━━ v⁺', padL + 212, 18);
      ctx.fillStyle = pal.rose;
      ctx.fillText('━━ v⁻', padL + 255, 18);

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return function cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }

  // =========================================================================
  // ÇÖZÜMLÜ ÖRNEKLER (8-1 .. 8-6) İÇİN ÖZEL CANLI EŞLİKÇİ GÖRSELLER
  // =========================================================================
  function mountExampleCompanionCanvas(canvas, exampleId, params, computed) {
    const pal = palette();
    const { ctx, w, h, dpr } = setupHiDPICanvas(canvas, 230);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (exampleId === '8-1') {
      // 50 Ohm vs 75 Ohm Şerit Hat Karşılaştırmalı Kesit Şeması
      const half = w / 2;
      [
        { cx0: half * 0.5, title: `(a-c) Z₀ = ${params.Z0_1} Ω`, w_mm: computed.w_mm, L: computed.L_uH_m, C: computed.C_pF_m, col: pal.cyan },
        { cx0: half * 1.5, title: `(d) Z'₀ = ${params.Z0_2} Ω`, w_mm: computed.w2_mm, L: computed.L2_uH_m, C: computed.C2_pF_m, col: pal.emerald }
      ].forEach(function (item) {
        const subW = half * 0.76;
        const subH = 54;
        const cy0 = h * 0.52;
        const pxPerMm = Math.min(48, (subW * 0.72) / Math.max(computed.w_mm, computed.w2_mm));
        const stripPx = Math.max(18, item.w_mm * pxPerMm);

        ctx.font = '700 12px "Inter", sans-serif';
        ctx.fillStyle = item.col;
        ctx.textAlign = 'center';
        ctx.fillText(item.title, item.cx0, 26);

        // Dielektrik alttaş
        ctx.fillStyle = pal.diel;
        ctx.fillRect(item.cx0 - subW / 2, cy0 - subH / 2, subW, subH);
        ctx.strokeStyle = pal.axis;
        ctx.strokeRect(item.cx0 - subW / 2, cy0 - subH / 2, subW, subH);

        // Alt toprak ve üst metal şerit
        ctx.fillStyle = pal.copper;
        ctx.fillRect(item.cx0 - subW / 2, cy0 + subH / 2, subW, 7);
        ctx.fillStyle = item.col;
        ctx.fillRect(item.cx0 - stripPx / 2, cy0 - subH / 2 - 7, stripPx, 7);

        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.text;
        ctx.fillText(`w = ${M.formatSmart(item.w_mm, 3)} mm`, item.cx0, cy0 - subH / 2 - 14);
        ctx.fillStyle = pal.muted;
        ctx.fillText(`d = ${params.d_mm} mm, ε_r = ${params.eps_r}`, item.cx0, cy0 + 4);
        ctx.fillText(`L=${M.formatSmart(item.L, 3)} μH/m | C=${M.formatSmart(item.C, 3)} pF/m`, item.cx0, h - 28);
        ctx.fillStyle = pal.amber;
        ctx.fillText(`u_p = ${M.formatSmart(computed.up_e8, 3)}×10⁸ m/s (Sabit!)`, item.cx0, h - 10);
      });
    } else if (exampleId === '8-2') {
      // Güç azalması P(z) = P0 * e^{-2*alpha*z} ve İletken (R) vs Dielektrik (G) kayıp payları
      const padL = 50;
      const padR = 24;
      const pw = w - padL - padR;
      const topY = 34;
      const botY = h - 38;
      const ph = botY - topY;

      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(padL, topY);
      ctx.lineTo(padL, botY);
      ctx.lineTo(w - padR, botY);
      ctx.stroke();

      const maxZ = 150;
      [
        { a: computed.alpha_lowloss, label: `Düşük Kayıplı α = ${M.formatSmart(computed.alpha_lowloss, 3)} Np/m`, col: pal.cyan },
        { a: computed.alpha_dist, label: `Bozulmasız α = R√(C/L) = ${M.formatSmart(computed.alpha_dist, 3)} Np/m`, col: pal.emerald },
        { a: 0, label: 'Kayıpsız α = 0 (Güç Sabit)', col: pal.amber }
      ].forEach(function (curve, idx) {
        ctx.beginPath();
        for (let i = 0; i <= 150; i++) {
          const z = (i / 150) * maxZ;
          const pRatio = Math.exp(-2 * curve.a * z);
          const px = padL + (i / 150) * pw;
          const py = botY - pRatio * ph;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = curve.col;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.font = '600 10.5px "Inter", sans-serif';
        ctx.fillStyle = curve.col;
        ctx.fillText('━━ ' + curve.label, padL + 12, topY + 14 + idx * 18);
      });

      ctx.fillStyle = pal.muted;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('P(z)/P(0) = e^{-2αz}  (z: 0 → 150 m)', padL, h - 12);
    } else if (exampleId === '8-3') {
      // Uyumlu 50 Ohm sonlu hatta ilerleyen dalga faz kayması (z=0 -> z=ℓ)
      const padL = 44;
      const padR = 44;
      const pw = w - padL - padR;
      const midY = h * 0.52;
      const amp = h * 0.28;

      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(padL, midY);
      ctx.lineTo(w - padR, midY);
      ctx.stroke();

      // Zarf düz çizgi (S = 1, yansıma yok!)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.amber;
      ctx.beginPath();
      ctx.moveTo(padL, midY - amp);
      ctx.lineTo(w - padR, midY - amp);
      ctx.moveTo(padL, midY + amp);
      ctx.lineTo(w - padR, midY + amp);
      ctx.stroke();
      ctx.restore();

      // t = 0 anında v(z, 0) = Vi cos(-beta z)
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const z = (i / 200) * params.ell;
        const vNorm = Math.cos(-computed.beta * z);
        const px = padL + (i / 200) * pw;
        const py = midY - vNorm * amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.cyan;
      ctx.fillText(`Giriş z=0: V_i = ${M.formatSmart(computed.Vi, 3)} V`, padL, 22);
      ctx.fillStyle = pal.emerald;
      ctx.fillText(`Yük z=${params.ell}m: Faz = −${M.formatSmart(computed.phase_load_over_pi, 3)}π rad | P_av = ${M.formatSmart(computed.Pav_book_mW, 3)} mW`, padL, h - 12);
    } else if (exampleId === '8-4') {
      // X_is(ℓ) eğrisi üzerinde ℓ1 (endüktif) ve ℓ2 = 2ℓ1 (kapasitif!) + λ/4 açık devre kutbu
      const padL = 48;
      const padR = 24;
      const pw = w - padL - padR;
      const midY = h * 0.5;
      const maxL = computed.lambda_book * 0.52;
      const maxX = computed.Z0_book * 4;

      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(padL, midY);
      ctx.lineTo(w - padR, midY);
      ctx.stroke();

      // λ/4 asimptotu
      const qx = padL + (computed.ell_oc_min / maxL) * pw;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.amber;
      ctx.beginPath();
      ctx.moveTo(qx, 24);
      ctx.lineTo(qx, h - 26);
      ctx.stroke();
      ctx.fillStyle = pal.amber;
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`λ/4 = ${M.formatSmart(computed.ell_oc_min, 3)} m (Z_is → ∞ Açık Devre!)`, qx + 6, 22);
      ctx.restore();

      ctx.beginPath();
      let dr = false;
      for (let i = 1; i < 240; i++) {
        const ell = (i / 240) * maxL;
        const xv = computed.Z0_book * Math.tan(computed.beta_book * ell);
        if (Math.abs(xv) > maxX) {
          dr = false;
          continue;
        }
        const px = padL + (ell / maxL) * pw;
        const py = midY - (xv / maxX) * (h * 0.38);
        if (!dr) {
          ctx.moveTo(px, py);
          dr = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // ℓ1 ve ℓ2 noktaları
      [
        { l: params.ell1, x: params.Xis, lbl: `ℓ₁=${params.ell1}m (+j${params.Xis}Ω)`, col: pal.emerald },
        { l: computed.ell2, x: computed.Xis2_book, lbl: `ℓ₂=${computed.ell2}m (−j${Math.abs(M.roundTo(computed.Xis2_book, 0))}Ω)`, col: pal.rose }
      ].forEach(function (pt) {
        const px = padL + (pt.l / maxL) * pw;
        const py = midY - (Math.max(-maxX, Math.min(maxX, pt.x)) / maxX) * (h * 0.38);
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = pt.col;
        ctx.fill();
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(pt.lbl, Math.min(w - 155, px + 7), py + (pt.x > 0 ? -8 : 14));
      });
    } else if (exampleId === '8-5' || exampleId === '8-6') {
      // Duran dalga zarfı |V(z')| çizimi
      const padL = 48;
      const padR = 48;
      const pw = w - padL - padR;
      const botY = h - 34;
      const topY = 30;
      const ph = botY - topY;

      const G = computed.Gamma;
      const magG = computed.magG;
      const maxSpanLam = exampleId === '8-5' ? 1.0 : params.ell / computed.lambda;

      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(padL, botY);
      ctx.lineTo(w - padR, botY);
      ctx.moveTo(w - padR, topY);
      ctx.lineTo(w - padR, botY);
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const zP_lam = (1 - i / 220) * maxSpanLam;
        const rot = cx.mul(G, cx.fromPolar(1, -4 * Math.PI * zP_lam));
        const vNorm = cx.abs(cx.add({ re: 1, im: 0 }, rot)); // [1-|G|, 1+|G|] in [0, 2]
        const px = padL + (i / 220) * pw;
        const py = botY - (vNorm / 2.1) * ph;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.amber;
      if (exampleId === '8-5') {
        const zmLam = computed.zm_m / computed.lambda_m;
        const pxMin1 = padL + (1 - zmLam / maxSpanLam) * pw;
        const pyMin = botY - ((1 - magG) / 2.1) * ph;
        ctx.beginPath();
        ctx.arc(pxMin1, pyMin, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.rose;
        ctx.fill();
        ctx.fillText(`İlk V_min: z'_m = ${params.zm_cm} cm | λ/2 = ${params.min_sep_cm} cm | S = ${params.S}`, padL, 22);
        ctx.fillStyle = pal.emerald;
        ctx.fillText(`Bulunan Yük: Z_L = ${cx.formatRect(computed.ZL, 3)} Ω`, padL, h - 10);
      } else {
        ctx.fillText(`|V(z)| Zarfı • S = ${M.formatSmart(computed.S, 3)} • |Γ| = ${M.formatSmart(magG, 3)}`, padL, 22);
        ctx.fillStyle = pal.cyan;
        ctx.fillText(`Giriş |V_i| = ${M.formatSmart(computed.Vi_mag, 3)} V`, padL, h - 10);
        ctx.fillStyle = pal.emerald;
        ctx.textAlign = 'right';
        ctx.fillText(`Yük |V_L| = ${M.formatSmart(computed.VL_mag, 3)} V • P_av = ${M.formatSmart(computed.Pav, 3)} W`, w - padR, h - 10);
      }
    }

    ctx.restore();
  }

  global.EM8Sims = {
    mount3DTransmissionLineLab: mount3DTransmissionLineLab,
    mountDistortionDispersionLab: mountDistortionDispersionLab,
    mountOpenShortReactanceLab: mountOpenShortReactanceLab,
    mountSlottedLineOscilloscope: mountSlottedLineOscilloscope,
    mountExampleCompanionCanvas: mountExampleCompanionCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);
