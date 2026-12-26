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

      const controlBar = document.getElementById("control-bar");
      const replayBtn = document.getElementById("replay-btn");
      const pauseBtn = document.getElementById("pause-btn");
      const pauseLabel = document.getElementById("pause-label");
      const pauseIcon = document.getElementById("pause-icon");
      const skipBtn = document.getElementById("skip-btn");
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
        progressFill.style.transform = `scaleX(${clamp01(t / TOTAL_MS)})`;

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
      let isPaused = false;
      let rafId = null;
      let endTimer = null;
      let uiTimer = null;

      function setPauseUI(paused) {
        pauseLabel.textContent = paused ? "Resume" : "Pause";
        pauseIcon.innerHTML = paused
          ? '<polygon points="6 4 20 12 6 20 6 4" />'
          : '<rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />';
      }

      function showControls() {
        controlBar.classList.add("visible");
        clearTimeout(uiTimer);
        uiTimer = setTimeout(() => {
          controlBar.classList.remove("visible");
        }, 2500);
      }

      function tick(now) {
        if (!isPaused) {
          const dt = Math.min(50, now - lastNow);
          elapsedMs = Math.min(TOTAL_MS, elapsedMs + dt);
          renderAt(elapsedMs);
        }
        lastNow = now;
        if (elapsedMs < TOTAL_MS) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
          endTimer = setTimeout(window.showTrailer, 600);
        }
      }

      function replay() {
        clearTimeout(endTimer);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        elapsedMs = 0;
        isPaused = false;
        setPauseUI(false);
        renderAt(0);
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }

      // Event Listeners
      replayBtn.addEventListener("click", () => {
        showControls();
        replay();
      });

      pauseBtn.addEventListener("click", () => {
        showControls();
        if (elapsedMs >= TOTAL_MS) return;
        isPaused = !isPaused;
        setPauseUI(isPaused);
        if (!isPaused) {
          lastNow = performance.now();
          if (!rafId) rafId = requestAnimationFrame(tick);
        }
      });

      skipBtn.addEventListener("click", () => {
        showControls();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        elapsedMs = TOTAL_MS;
        isPaused = false;
        setPauseUI(false);
        renderAt(TOTAL_MS);
        clearTimeout(endTimer);
        window.showTrailer();
      });

      window.addEventListener("mousemove", showControls, { passive: true });
      window.addEventListener("touchstart", showControls, { passive: true });

      window.addEventListener("load", () => {
        replay();
      });
    })();
  