(function (global) {
  'use strict';

  const M = global.EM8Math;
  const cx = M.cx;
  const smith = M.smith;

  const R_CIRCLES = [0, 0.2, 0.4, 0.5, 0.7, 1.0, 1.5, 2.0, 3.0, 5.0, 10.0];
  const X_ARCS = [0.2, 0.4, 0.5, 0.7, 1.0, 1.2, 1.5, 2.0, 3.0, 5.0];

  function getThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      return {
        bg: '#f8fafc',
        diskBg: '#ffffff',
        rimBg: '#f1f5f9',
        gridMajor: 'rgba(15, 23, 42, 0.26)',
        gridMinor: 'rgba(51, 65, 85, 0.14)',
        gridAdmittance: 'rgba(16, 185, 129, 0.18)',
        axis: 'rgba(15, 23, 42, 0.45)',
        rimText: '#334155',
        rimSub: '#64748b',
        labelText: '#0f172a',
        unitCircle: '#0284c7',
        g1Circle: '#059669',
        swrCircle: '#d97706',
        accent: '#0284c7',
        rose: '#e11d48',
        emerald: '#059669',
        amber: '#d97706',
        purple: '#7c3aed',
        cardBg: 'rgba(255,255,255,0.92)'
      };
    }
    return {
      bg: '#070b14',
      diskBg: '#0b1221',
      rimBg: '#0f172a',
      gridMajor: 'rgba(148, 163, 184, 0.28)',
      gridMinor: 'rgba(148, 163, 184, 0.13)',
      gridAdmittance: 'rgba(52, 211, 153, 0.16)',
      axis: 'rgba(226, 232, 240, 0.4)',
      rimText: '#cbd5e1',
      rimSub: '#64748b',
      labelText: '#f8fafc',
      unitCircle: '#38bdf8',
      g1Circle: '#34d399',
      swrCircle: '#fbbf24',
      accent: '#38bdf8',
      rose: '#fb7185',
      emerald: '#34d399',
      amber: '#fbbf24',
      purple: '#c084fc',
      cardBg: 'rgba(15, 23, 42, 0.90)'
    };
  }

  // =========================================================================
  // TEMEL SMİTH GRAFİĞİ TUVAL ÇİZİCİSİ
  // =========================================================================
  function createSmithCanvasController(canvas, options) {
    const opts = Object.assign(
      {
        size: 520,
        showOuterScales: true,
        showRotatedAdmittanceOverlay: false,
        highlightG1: false,
        interactive: false,
        onSelectDiskPoint: null,
        onHoverDiskPoint: null
      },
      options || {}
    );

    let overlayState = {
      points: [],      // { W, label, color, radius, ring, subLabel }
      circles: [],     // { radius, color, dash, width, label }
      rays: [],        // { fromW, toW, extendToRim, color, dash, width, arrow }
      arcs: [],        // { radius, wtgFrom, wtgTo, clockwise, color, width, label }
      highlightG1: opts.highlightG1,
      admittanceLabels: false
    };

    let hoverW = null;

    function getGeom() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(280, Math.round(rect.width || opts.size));
      const cssH = cssW;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const cx0 = cssW / 2;
      const cy0 = cssH / 2;
      const margin = opts.showOuterScales ? Math.max(46, cssW * 0.115) : 22;
      const R = Math.max(80, cssW / 2 - margin);
      return { dpr: dpr, w: cssW, h: cssH, cx0: cx0, cy0: cy0, R: R };
    }

    function diskToPx(g, W) {
      return {
        x: g.cx0 + W.re * g.R,
        y: g.cy0 - W.im * g.R
      };
    }

    function pxToDisk(g, px, py) {
      return {
        re: (px - g.cx0) / g.R,
        im: (g.cy0 - py) / g.R
      };
    }

    function drawBaseGrid(ctx, g, colors) {
      const { cx0, cy0, R } = g;

      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, g.w, g.h);

      // Dış ölçek halkası (Kaynağa doğru dalga boyları + Yansıma açısı derece)
      if (opts.showOuterScales) {
        const rOuter = R + 34;
        const rMid = R + 17;

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx0, cy0, rOuter, 0, Math.PI * 2);
        ctx.fillStyle = colors.rimBg;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = colors.gridMajor;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx0, cy0, rMid, 0, Math.PI * 2);
        ctx.strokeStyle = colors.gridMinor;
        ctx.stroke();

        // WTG (0.00 -> 0.49) işaretleri (dış halka)
        ctx.font = '600 9.5px "JetBrains Mono", Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let k = 0; k < 50; k++) {
          const wtg = k * 0.01;
          const deg = smith.wtgToAngleDeg(wtg);
          const rad = (deg * Math.PI) / 180;
          const cosA = Math.cos(rad);
          const sinA = Math.sin(rad);

          const isMajor = k % 5 === 0;
          const t0 = isMajor ? rMid : rOuter - 5;
          ctx.beginPath();
          ctx.moveTo(cx0 + cosA * t0, cy0 - sinA * t0);
          ctx.lineTo(cx0 + cosA * rOuter, cy0 - sinA * rOuter);
          ctx.strokeStyle = isMajor ? colors.gridMajor : colors.gridMinor;
          ctx.lineWidth = isMajor ? 1.1 : 0.7;
          ctx.stroke();

          if (k % 2 === 0) {
            const rt = rMid + (rOuter - rMid) * 0.5;
            const lx = cx0 + cosA * rt;
            const ly = cy0 - sinA * rt;
            ctx.save();
            ctx.translate(lx, ly);
            let rot = -rad + Math.PI / 2;
            if (rot > Math.PI / 2 && rot < (3 * Math.PI) / 2) rot += Math.PI;
            ctx.fillStyle = isMajor ? colors.rimText : colors.rimSub;
            ctx.fillText(wtg.toFixed(2), 0, 0);
            ctx.restore();
          }
        }

        // İç halka: Yansıma katsayısı açısı θ_Γ (-180°..+180°)
        ctx.font = '500 8.5px "JetBrains Mono", Consolas, monospace';
        for (let deg = -160; deg <= 180; deg += 20) {
          const rad = (deg * Math.PI) / 180;
          const cosA = Math.cos(rad);
          const sinA = Math.sin(rad);
          ctx.beginPath();
          ctx.moveTo(cx0 + cosA * R, cy0 - sinA * R);
          ctx.lineTo(cx0 + cosA * (R + 4), cy0 - sinA * (R + 4));
          ctx.strokeStyle = colors.gridMajor;
          ctx.stroke();

          const rt = R + 10;
          ctx.fillStyle = colors.rimSub;
          ctx.fillText(deg + '°', cx0 + cosA * rt, cy0 - sinA * rt);
        }
        ctx.restore();
      }

      // Birim disk içi
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx0, cy0, R, 0, Math.PI * 2);
      ctx.fillStyle = colors.diskBg;
      ctx.fill();
      ctx.clip();

      // İsteğe bağlı 180° döndürülmüş admitans ızgarası
      if (opts.showRotatedAdmittanceOverlay) {
        ctx.save();
        ctx.strokeStyle = colors.gridAdmittance;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 3]);
        R_CIRCLES.forEach(function (gVal) {
          if (gVal === 0) return;
          const cRe = -gVal / (1 + gVal);
          const rad = 1 / (1 + gVal);
          ctx.beginPath();
          ctx.arc(cx0 + cRe * R, cy0, rad * R, 0, Math.PI * 2);
          ctx.stroke();
        });
        X_ARCS.forEach(function (bVal) {
          const rad = 1 / bVal;
          [1, -1].forEach(function (sgn) {
            ctx.beginPath();
            ctx.arc(cx0 - 1 * R, cy0 - sgn * rad * R, rad * R, 0, Math.PI * 2);
            ctx.stroke();
          });
        });
        ctx.restore();
      }

      // Sabit-r (veya sabit-g) çemberleri: merkez (r/(1+r), 0), yarıçap 1/(1+r)
      R_CIRCLES.forEach(function (rVal) {
        const cRe = rVal / (1 + rVal);
        const rad = 1 / (1 + rVal);
        const isUnit = Math.abs(rVal - 1) < 1e-9;
        ctx.beginPath();
        ctx.arc(cx0 + cRe * R, cy0, rad * R, 0, Math.PI * 2);
        if (isUnit && overlayState.highlightG1) {
          ctx.strokeStyle = colors.g1Circle;
          ctx.lineWidth = 2.2;
        } else if (isUnit) {
          ctx.strokeStyle = colors.unitCircle;
          ctx.lineWidth = 1.4;
        } else {
          ctx.strokeStyle = [0.5, 2.0].indexOf(rVal) >= 0 ? colors.gridMajor : colors.gridMinor;
          ctx.lineWidth = [0.5, 2.0].indexOf(rVal) >= 0 ? 1.1 : 0.85;
        }
        ctx.stroke();
      });

      // Sabit-x (veya sabit-b) yayları: merkez (1, 1/x), yarıçap 1/|x|
      X_ARCS.forEach(function (xVal) {
        const rad = 1 / xVal;
        const isMajor = [0.5, 1.0, 2.0].indexOf(xVal) >= 0;
        [1, -1].forEach(function (sgn) {
          ctx.beginPath();
          ctx.arc(cx0 + R, cy0 - sgn * (1 / xVal) * R, rad * R, 0, Math.PI * 2);
          ctx.strokeStyle = isMajor ? colors.gridMajor : colors.gridMinor;
          ctx.lineWidth = isMajor ? 1.1 : 0.85;
          ctx.stroke();
        });
      });

      // Reel eksen (x = 0) ve sanal eksen kılavuzu
      ctx.beginPath();
      ctx.moveTo(cx0 - R, cy0);
      ctx.lineTo(cx0 + R, cy0);
      ctx.strokeStyle = colors.axis;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Sabit r etiketleri (reel eksen boyunca)
      ctx.font = '600 9.5px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = colors.rimSub;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      [0.2, 0.5, 1.0, 2.0, 5.0].forEach(function (rVal) {
        const wRe = (rVal - 1) / (rVal + 1);
        const px = cx0 + wRe * R;
        ctx.fillStyle = rVal === 1.0 ? colors.unitCircle : colors.rimSub;
        ctx.fillText(rVal.toString(), px + 2, cy0 - 2);
      });

      // Sabit x etiketleri (birim çember kenarına yakın)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [0.5, 1.0, 2.0].forEach(function (xVal) {
        [1, -1].forEach(function (sgn) {
          const z = { re: 0, im: sgn * xVal };
          const W = smith.normToDisk(z);
          const pos = diskToPx(g, cx.scale(W, 0.91));
          ctx.fillStyle = colors.rimSub;
          ctx.fillText((sgn > 0 ? '+j' : '-j') + xVal, pos.x, pos.y);
        });
      });

      if (overlayState.highlightG1) {
        const lblPos = diskToPx(g, { re: 0.5, im: 0.52 });
        ctx.font = '700 11px "Inter", system-ui, sans-serif';
        ctx.fillStyle = colors.g1Circle;
        ctx.fillText('g = 1 çemberi', lblPos.x, lblPos.y);
      }

      ctx.restore(); // clip sonu

      // Dış birim çember sınırı (r = 0, |Γ| = 1)
      ctx.beginPath();
      ctx.arc(cx0, cy0, R, 0, Math.PI * 2);
      ctx.strokeStyle = colors.axis;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Sol ve sağ kutup etiketleri (Empedans vs Admitans moduna göre)
      ctx.font = '700 10.5px "Inter", system-ui, sans-serif';
      ctx.fillStyle = colors.rimText;
      const leftLabel = overlayState.admittanceLabels ? 'P_oc' : 'P_sc';
      const rightLabel = overlayState.admittanceLabels ? 'P_sc' : 'P_oc';
      ctx.textAlign = 'right';
      ctx.fillText(leftLabel, cx0 - R - (opts.showOuterScales ? 37 : 6), cy0 - 7);
      ctx.textAlign = 'left';
      ctx.fillText(rightLabel, cx0 + R + (opts.showOuterScales ? 37 : 6), cy0 - 7);
    }

    function drawOverlays(ctx, g, colors) {
      const { cx0, cy0, R } = g;

      // 1. Sabit |Γ| (SWR) çemberleri
      (overlayState.circles || []).forEach(function (c) {
        if (!Number.isFinite(c.radius) || c.radius <= 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx0, cy0, Math.min(1, c.radius) * R, 0, Math.PI * 2);
        ctx.strokeStyle = c.color || colors.swrCircle;
        ctx.lineWidth = c.width || 2;
        if (c.dash) ctx.setLineDash(c.dash);
        ctx.stroke();
        ctx.restore();
      });

      // 2. Dönüş yayları (WTG boyunca saat yönü veya tersi)
      (overlayState.arcs || []).forEach(function (arc) {
        const radPx = Math.min(1.06, arc.radius || 1) * R;
        const deg1 = smith.wtgToAngleDeg(arc.wtgFrom);
        const cwDist = smith.cwDistanceLambda(arc.wtgFrom, arc.wtgTo);
        const sweepRad = cwDist * 4 * Math.PI; // 0.5 lambda = 2*pi rad
        // Canvas açısı: ekran y aşağı olduğu için canvasAngle = -mathAngle
        const startCanvas = (-deg1 * Math.PI) / 180;
        const endCanvas = arc.clockwise !== false ? startCanvas + sweepRad : startCanvas - sweepRad;

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx0, cy0, radPx, startCanvas, endCanvas, arc.clockwise === false);
        ctx.strokeStyle = arc.color || colors.accent;
        ctx.lineWidth = arc.width || 3;
        ctx.stroke();

        // Ok ucu
        const endAngle = endCanvas;
        const tipX = cx0 + Math.cos(endAngle) * radPx;
        const tipY = cy0 + Math.sin(endAngle) * radPx;
        const tangent = endAngle + (arc.clockwise !== false ? Math.PI / 2 : -Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - Math.cos(tangent - 0.45) * 9, tipY - Math.sin(tangent - 0.45) * 9);
        ctx.lineTo(tipX - Math.cos(tangent + 0.45) * 9, tipY - Math.sin(tangent + 0.45) * 9);
        ctx.closePath();
        ctx.fillStyle = arc.color || colors.accent;
        ctx.fill();

        if (arc.label) {
          const midAngle = (startCanvas + endCanvas) / 2;
          const lx = cx0 + Math.cos(midAngle) * (radPx - 16);
          const ly = cy0 + Math.sin(midAngle) * (radPx - 16);
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillStyle = arc.color || colors.accent;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(arc.label, lx, ly);
        }
        ctx.restore();
      });

      // 3. Doğrular / Kirişler / Çeper Uzantıları
      (overlayState.rays || []).forEach(function (ray) {
        let toW = ray.toW;
        if (ray.extendToRim && cx.abs(toW) > 1e-6) {
          toW = cx.scale(toW, 1 / cx.abs(toW));
        }
        const p1 = diskToPx(g, ray.fromW || { re: 0, im: 0 });
        const p2 = diskToPx(g, toW);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = ray.color || colors.accent;
        ctx.lineWidth = ray.width || 1.7;
        if (ray.dash) ctx.setLineDash(ray.dash);
        ctx.stroke();
        ctx.restore();
      });

      // 4. İşaretli Noktalar (P1, P2, PM, Pm, P3, P4...)
      (overlayState.points || []).forEach(function (pt) {
        if (!pt || !pt.W) return;
        const p = diskToPx(g, pt.W);
        const col = pt.color || colors.accent;
        const rad = pt.radius || 5.5;

        ctx.save();
        if (pt.ring !== false) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad + 4, 0, Math.PI * 2);
          ctx.fillStyle = col + '28';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = colors.diskBg;
        ctx.stroke();

        if (pt.label) {
          const dx = pt.offsetX !== undefined ? pt.offsetX : (pt.W.re >= 0 ? 9 : -9);
          const dy = pt.offsetY !== undefined ? pt.offsetY : (pt.W.im >= 0 ? -9 : 11);
          ctx.font = '700 11.5px "Inter", system-ui, sans-serif';
          ctx.textAlign = dx >= 0 ? 'left' : 'right';
          ctx.textBaseline = 'middle';

          const text = pt.subLabel ? `${pt.label} (${pt.subLabel})` : pt.label;
          const tw = ctx.measureText(text).width;
          const bx = dx >= 0 ? p.x + dx - 4 : p.x + dx - tw - 4;
          ctx.fillStyle = colors.cardBg;
          ctx.fillRect(bx, p.y + dy - 9, tw + 8, 18);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, p.y + dy - 9, tw + 8, 18);

          ctx.fillStyle = colors.labelText;
          ctx.fillText(text, p.x + dx, p.y + dy);
        }
        ctx.restore();
      });

      // 5. Fare Gezinme İmleci (Canlı Okuma)
      if (hoverW && cx.abs(hoverW) <= 1.002) {
        const p = diskToPx(g, hoverW);
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.strokeStyle = colors.labelText;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    function render() {
      const g = getGeom();
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(g.dpr, g.dpr);
      const colors = getThemeColors();
      drawBaseGrid(ctx, g, colors);
      drawOverlays(ctx, g, colors);
      ctx.restore();
    }

    function setOverlays(nextState) {
      overlayState = Object.assign({}, overlayState, nextState || {});
      render();
    }

    let isDragging = false;
    function handlePointer(ev, isClickOrDrag) {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      const g = getGeom();
      let W = pxToDisk(g, px, py);
      const mag = cx.abs(W);
      if (mag <= 1.06) {
        if (mag > 0.996) {
          W = cx.scale(W, 0.996 / mag);
        }
        hoverW = W;
        if (typeof opts.onHoverDiskPoint === 'function') {
          opts.onHoverDiskPoint(W);
        }
        if (isClickOrDrag && typeof opts.onSelectDiskPoint === 'function') {
          opts.onSelectDiskPoint(W);
        }
      } else {
        hoverW = null;
      }
      render();
    }

    const onDown = function (ev) {
      if (!opts.interactive) return;
      isDragging = true;
      handlePointer(ev, true);
    };
    const onMove = function (ev) {
      if (!opts.interactive) return;
      handlePointer(ev, isDragging);
    };
    const onUp = function () {
      isDragging = false;
    };
    const onLeave = function () {
      isDragging = false;
      hoverW = null;
      render();
    };
    const onResize = function () {
      render();
    };

    if (opts.interactive) {
      canvas.style.cursor = 'crosshair';
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointerleave', onLeave);
    }
    window.addEventListener('resize', onResize);

    setTimeout(render, 0);

    return {
      render: render,
      setOverlays: setOverlays,
      destroy: function () {
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  // =========================================================================
  // ÇÖZÜMLÜ ÖRNEKLER (8-7, 8-8, 8-9, 8-10, 8-11) İÇİN ADIM ADIM SMİTH OYNATICISI
  // =========================================================================
  function buildExampleSmithOverlay(exampleId, params, computed, stepIndex) {
    const colors = getThemeColors();
    const sIdx = typeof stepIndex === 'number' ? stepIndex : 99;

    if (exampleId === '8-7') {
      // Kısa devre (P_sc) -> 0.1 lambda saat yönünde -> P1
      const pts = [
        { W: { re: -1, im: 0 }, label: 'P_sc', subLabel: 'z_L = 0 (0.00λ)', color: colors.rose, offsetX: 10, offsetY: -14 }
      ];
      const arcs = [];
      const rays = [];
      if (sIdx >= 1) {
        arcs.push({
          radius: 1.0,
          wtgFrom: 0,
          wtgTo: computed.wtg_P1,
          clockwise: true,
          color: colors.accent,
          label: `+${M.formatSmart(params.len_lambda, 3)}λ`
        });
        pts.push({
          W: computed.W_P1,
          label: 'P₁',
          subLabel: `z_i = j${M.formatSmart(computed.xi_book, 3)}`,
          color: colors.emerald
        });
        rays.push({ fromW: { re: 0, im: 0 }, toW: computed.W_P1, color: colors.emerald, dash: [4, 4] });
      }
      return { points: pts, circles: [], arcs: arcs, rays: rays, highlightG1: false, admittanceLabels: false };
    }

    if (exampleId === '8-8') {
      const pts = [
        { W: { re: 0, im: 0 }, label: 'O', color: colors.rimText, radius: 4, ring: false, offsetX: -8, offsetY: 12 },
        {
          W: computed.Gamma,
          label: 'P₂',
          subLabel: `z_L = ${cx.formatRect(computed.zL, 3)}`,
          color: colors.accent
        }
      ];
      const circles = [{ radius: computed.magG, color: colors.amber, dash: [5, 4], width: 2 }];
      const rays = [{ fromW: { re: 0, im: 0 }, toW: computed.Gamma, extendToRim: true, color: colors.accent, dash: [4, 3] }];
      const arcs = [];

      const P2_rim = cx.scale(computed.Gamma, 1 / Math.max(1e-6, computed.magG));
      pts.push({
        W: P2_rim,
        label: "P'₂",
        subLabel: `${computed.wtg_P2_book.toFixed(3)}λ`,
        color: colors.accent,
        radius: 4.5
      });

      if (sIdx >= 1) {
        pts.push({
          W: { re: computed.magG, im: 0 },
          label: 'P_M',
          subLabel: `S = ${M.formatSmart(computed.S_book, 3)}`,
          color: colors.amber,
          offsetX: 8,
          offsetY: 14
        });
      }
      if (sIdx >= 2) {
        arcs.push({
          radius: computed.magG,
          wtgFrom: computed.wtg_P2,
          wtgTo: computed.wtg_P3,
          clockwise: true,
          color: colors.purple,
          width: 2.8,
          label: `+${params.len_lambda}λ`
        });
        const P3_rim = cx.scale(computed.Gamma_i, 1 / Math.max(1e-6, computed.magG));
        rays.push({ fromW: { re: 0, im: 0 }, toW: computed.Gamma_i, extendToRim: true, color: colors.emerald, dash: [4, 3] });
        pts.push({
          W: P3_rim,
          label: "P'₃",
          subLabel: `${computed.wtg_P3_book.toFixed(3)}λ`,
          color: colors.emerald,
          radius: 4.5
        });
        pts.push({
          W: computed.Gamma_i,
          label: 'P₃',
          subLabel: `z_i = ${cx.formatRect(computed.zi, 2)}`,
          color: colors.emerald
        });
      }
      return { points: pts, circles: circles, arcs: arcs, rays: rays, highlightG1: false, admittanceLabels: false };
    }

    if (exampleId === '8-9') {
      const mag = cx.abs(computed.W_P1);
      const pts = [
        { W: { re: 0, im: 0 }, label: 'O', color: colors.rimText, radius: 4, ring: false },
        { W: computed.W_P1, label: 'P₁ (z)', subLabel: cx.formatRect(computed.z, 3), color: colors.accent }
      ];
      const circles = [{ radius: mag, color: colors.amber, dash: [5, 4] }];
      const rays = [];
      if (sIdx >= 1) {
        rays.push({ fromW: computed.W_P1, toW: computed.W_P2, color: colors.emerald, width: 2.2 });
        pts.push({
          W: computed.W_P2,
          label: 'P₂ (y)',
          subLabel: `${M.formatSmart(computed.g_book, 2)} - j${M.formatSmart(Math.abs(computed.b_book), 2)}`,
          color: colors.emerald
        });
      }
      return { points: pts, circles: circles, arcs: [], rays: rays, highlightG1: false, admittanceLabels: false };
    }

    if (exampleId === '8-10') {
      const pts = [
        { W: { re: 1, im: 0 }, label: 'P_oc', subLabel: '0.25λ', color: colors.amber, offsetX: -12, offsetY: 16 }
      ];
      const arcs = [
        {
          radius: 1.0,
          wtgFrom: 0.25,
          wtgTo: computed.wtg_P3,
          clockwise: true,
          color: colors.accent,
          label: `+${params.len_lambda}λ`
        }
      ];
      pts.push({
        W: computed.W_P3,
        label: 'P₃ (z_i)',
        subLabel: `${computed.wtg_P3.toFixed(2)}λ`,
        color: colors.accent
      });
      const rays = [];
      if (sIdx >= 1) {
        rays.push({ fromW: computed.W_P3, toW: computed.W_P3_prime, color: colors.emerald, width: 2.2 });
        pts.push({
          W: computed.W_P3_prime,
          label: "P'₃ (y_i)",
          subLabel: `j${M.formatSmart(computed.bi_book, 3)}`,
          color: colors.emerald
        });
      }
      return { points: pts, circles: [], arcs: arcs, rays: rays, highlightG1: false, admittanceLabels: false };
    }

    if (exampleId === '8-11') {
      // Şekil 8-13: Tek-saplama empedans uyumlama
      const pts = [
        { W: { re: 0, im: 0 }, label: 'O', color: colors.rimText, radius: 3.5, ring: false },
        { W: computed.gammaZ, label: 'P₁ (z_L)', subLabel: cx.formatRect(computed.zL, 2), color: colors.accent }
      ];
      const circles = [{ radius: computed.magG, color: colors.amber, dash: [5, 4], width: 2 }];
      const rays = [{ fromW: computed.gammaZ, toW: computed.WyL, extendToRim: true, color: colors.accent, dash: [4, 3] }];
      const arcs = [];

      pts.push({
        W: computed.WyL,
        label: 'P₂ (y_L)',
        subLabel: `${computed.wtg_yL_book.toFixed(3)}λ`,
        color: colors.purple
      });

      if (sIdx >= 1) {
        pts.push({
          W: computed.WB1,
          label: 'P₃',
          subLabel: `1 + j${M.formatSmart(computed.bAbs_book, 3)}`,
          color: colors.emerald
        });
        pts.push({
          W: computed.WB2,
          label: 'P₄',
          subLabel: `1 - j${M.formatSmart(computed.bAbs_book, 3)}`,
          color: colors.rose
        });
        rays.push({ fromW: { re: 0, im: 0 }, toW: computed.WB1, extendToRim: true, color: colors.emerald, dash: [3, 3] });
        rays.push({ fromW: { re: 0, im: 0 }, toW: computed.WB2, extendToRim: true, color: colors.rose, dash: [3, 3] });
        arcs.push({
          radius: computed.magG,
          wtgFrom: computed.wtg_yL,
          wtgTo: computed.wtg_B1,
          clockwise: true,
          color: colors.emerald,
          width: 2.8,
          label: `d₁=${M.formatSmart(computed.d1_book, 3)}λ`
        });
      }
      if (sIdx >= 2) {
        pts.push({
          W: { re: 1, im: 0 },
          label: 'P_sc',
          subLabel: '0.250λ',
          color: colors.amber,
          offsetX: -12,
          offsetY: 16
        });
        pts.push({
          W: computed.Ws1,
          label: 'P"₃',
          subLabel: `-j${M.formatSmart(computed.bAbs_book, 3)}`,
          color: colors.emerald
        });
        pts.push({
          W: computed.Ws2,
          label: 'P"₄',
          subLabel: `+j${M.formatSmart(computed.bAbs_book, 3)}`,
          color: colors.rose
        });
        arcs.push({
          radius: 1.0,
          wtgFrom: 0.25,
          wtgTo: computed.wtg_s1,
          clockwise: true,
          color: colors.emerald,
          width: 2.8,
          label: `ℓ₁=${M.formatSmart(computed.ell1_book, 3)}λ`
        });
      }
      return {
        points: pts,
        circles: circles,
        arcs: arcs,
        rays: rays,
        highlightG1: true,
        admittanceLabels: true
      };
    }

    return { points: [], circles: [], arcs: [], rays: [] };
  }

  global.EM8Smith = {
    createSmithCanvasController: createSmithCanvasController,
    buildExampleSmithOverlay: buildExampleSmithOverlay,
    getThemeColors: getThemeColors
  };
})(typeof window !== 'undefined' ? window : globalThis);
