(function () {
  const TOTAL_MS = 15000;

  // DOM elements
  const sceneHello = document.getElementById("scene-hello");
  const helloPath = document.getElementById("hello-path");
  const sceneChinese = document.getElementById("scene-chinese");
  const chineseWord = document.getElementById("chinese-word");
  const sceneSwedish = document.getElementById("scene-swedish");
  const swedishWord = document.getElementById("swedish-word");
  const sceneFinale = document.getElementById("scene-finale");
  const welcomeLine = document.getElementById("welcome-line");
  const titleLine = document.getElementById("title-line");
  const gameLine = document.getElementById("game-line");
  const progressFill = document.getElementById("progress-fill");

  // Measure SVG path length once for zero-lag dashoffset animation
  const helloLength = helloPath.getTotalLength();
  helloPath.style.strokeDasharray = String(helloLength);
  helloPath.style.strokeDashoffset = String(helloLength);

  // Easing utilities
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function easeInOutCubic(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }

  function easeOutQuart(p) {
    return 1 - Math.pow(1 - p, 4);
  }

  /**
   * Render exact visual state at elapsed timestamp `t` (in ms)
   * Strictly uses GPU-composited opacity, transform, and stroke-dashoffset.
   */
  function renderAt(t) {
    if (progressFill) {
      progressFill.style.transform = `scaleX(${clamp01(t / TOTAL_MS)})`;
    }

    // 1) 0s - 4.0s: Cursive rainbow "hello" stroke-drawing
    if (t <= 4000) {
      const fadeIn = clamp01(t / 280);
      const fadeOut = t >= 3450 ? 1 - clamp01((t - 3450) / 550) : 1;
      sceneHello.style.opacity = String(fadeIn * fadeOut);

      const drawProgress = easeInOutCubic(clamp01((t - 120) / 2800));
      helloPath.style.strokeDashoffset = String(helloLength * (1 - drawProgress));
    } else {
      sceneHello.style.opacity = "0";
    }

    // 2) 4.0s - 7.0s: Rainbow Chinese "你好" smooth scale/fade
    if (t >= 3900 && t <= 7100) {
      const fadeIn = easeOutQuart(clamp01((t - 4000) / 800));
      const fadeOut = t >= 6350 ? 1 - clamp01((t - 6350) / 650) : 1;
      sceneChinese.style.opacity = String(fadeIn * fadeOut);
      const scale = 0.94 + fadeIn * 0.06;
      chineseWord.style.transform = `translate3d(0, ${(1 - fadeIn) * 14}px, 0) scale(${scale})`;
    } else {
      sceneChinese.style.opacity = "0";
    }

    // 3) 7.0s - 10.0s: Rainbow Swedish "Hej" smooth scale/fade
    if (t >= 6900 && t <= 10100) {
      const fadeIn = easeOutQuart(clamp01((t - 7000) / 800));
      const fadeOut = t >= 9350 ? 1 - clamp01((t - 9350) / 650) : 1;
      sceneSwedish.style.opacity = String(fadeIn * fadeOut);
      const scale = 0.94 + fadeIn * 0.06;
      swedishWord.style.transform = `translate3d(0, ${(1 - fadeIn) * 14}px, 0) scale(${scale})`;
    } else {
      sceneSwedish.style.opacity = "0";
    }

    // 4) 10.0s - 15.0s: Finale ("Welcome to" / rainbow "LIFE OF KNIGHT" / "GAME")
    if (t >= 9900) {
      sceneFinale.style.opacity = "1";

      const wP = easeOutQuart(clamp01((t - 10100) / 850));
      welcomeLine.style.opacity = String(wP);
      welcomeLine.style.transform = `translate3d(0, ${(1 - wP) * 14}px, 0)`;

      const tP = easeOutQuart(clamp01((t - 10750) / 1150));
      titleLine.style.opacity = String(tP);
      titleLine.style.transform = `translate3d(0, ${(1 - tP) * 18}px, 0) scale(${0.96 + tP * 0.04})`;

      const gP = easeOutQuart(clamp01((t - 11650) / 950));
      gameLine.style.opacity = String(gP);
      gameLine.style.transform = `translate3d(0, ${(1 - gP) * 12}px, 0)`;
    } else {
      sceneFinale.style.opacity = "0";
      welcomeLine.style.opacity = "0";
      titleLine.style.opacity = "0";
      gameLine.style.opacity = "0";
    }
  }

  let elapsedMs = 0;
  let lastNow = 0;
  let rafId = null;
  let endTimer = null;

  function tick(now) {
    const dt = Math.min(50, now - lastNow);
    elapsedMs = Math.min(TOTAL_MS, elapsedMs + dt);
    renderAt(elapsedMs);
    lastNow = now;

    if (elapsedMs < TOTAL_MS) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      if (typeof window.showTrailer === "function") {
        endTimer = setTimeout(window.showTrailer, 600);
      }
    }
  }

  function startIntro() {
    clearTimeout(endTimer);
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    elapsedMs = 0;
    renderAt(0);
    lastNow = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener("load", startIntro);
})();
