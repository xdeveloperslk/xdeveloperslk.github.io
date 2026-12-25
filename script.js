document.addEventListener("DOMContentLoaded", () => {
  // Clean up any legacy saved dark theme attribute
  document.documentElement.removeAttribute("data-theme");
  localStorage.removeItem("musicx_web_theme");

  // 1. Interactive Hero Phone Switcher (Mini App Demo + Real Screenshots)
  const heroImg = document.getElementById("heroScreenImg");
  const miniApp = document.getElementById("miniApp");
  const pills = document.querySelectorAll(".preview-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const mode = pill.getAttribute("data-mode");
      if (mode === "demo") {
        if (heroImg) heroImg.classList.add("is-hidden");
        if (miniApp) miniApp.classList.remove("is-hidden");
      } else {
        const src = pill.getAttribute("data-src");
        if (miniApp) miniApp.classList.add("is-hidden");
        if (heroImg) {
          heroImg.classList.remove("is-hidden");
          heroImg.style.opacity = "0.35";
          setTimeout(() => {
            heroImg.src = src;
            heroImg.style.opacity = "1";
          }, 130);
        }
      }
    });
  });

  // 1b. Interactive MusicX Mini App Demo
  const demoTracks = [
    {
      title: "Midnight Echo",
      artist: "X - Developers Radio",
      duration: 194,
      lyrics: [
        "Silent city glowing on the glass",
        "Dots of light fading as we pass",
        "Turn the bass up, feel the winter air",
        "Pure sound floating everywhere",
        "No more noise, just rhythm in the night",
        "Every beat hits clean and bright",
      ],
    },
    {
      title: "Ash & Snow",
      artist: "Liquid Glass Sessions",
      duration: 178,
      lyrics: [
        "December falling soft and slow",
        "Monochrome streets begin to glow",
        "Static drops inside the frame",
        "Playing tracks without a name",
        "Zero repeats, fresh into the queue",
        "Every melody feels brand new",
      ],
    },
    {
      title: "Colombo Nights",
      artist: "Local Charts • LK",
      duration: 212,
      lyrics: [
        "Ocean breeze along the midnight road",
        "Headphones on, lightening the load",
        "Lyrics synced right to the flow",
        "Karaoke lines begin to show",
        "Keep the music playing till the dawn",
        "Even when the screen is off",
      ],
    },
    {
      title: "Dot Matrix Pulse",
      artist: "Global Top Mix",
      duration: 165,
      lyrics: [
        "Pixels aligned in crisp symmetry",
        "Built for sound, completely free",
        "Five-band EQ tuned just right",
        "Crossfade smooth into the night",
        "Offline ready anywhere you go",
        "Pure music, nothing else to know",
      ],
    },
  ];

  let maIndex = 0;
  let maPlaying = false;
  let maTime = 54;
  let maTimer = null;

  const maTrackList = document.getElementById("maTrackList");
  const maQueueList = document.getElementById("maQueueList");
  const maTitle = document.getElementById("maTitle");
  const maArtist = document.getElementById("maArtist");
  const maMpTitle = document.getElementById("maMpTitle");
  const maMpArtist = document.getElementById("maMpArtist");
  const maSeek = document.getElementById("maSeek");
  const maElapsed = document.getElementById("maElapsed");
  const maDuration = document.getElementById("maDuration");
  const maEq = document.getElementById("maEq");
  const maPlayBtn = document.getElementById("maPlay");
  const maMpPlayBtn = document.getElementById("maMpPlay");
  const maPlayIcon = document.getElementById("maPlayIcon");
  const maMpIcon = document.getElementById("maMpIcon");
  const maLyricsEl = document.getElementById("maLyrics");
  const maMiniplayer = document.getElementById("maMiniplayer");
  const maTabs = document.querySelectorAll(".ma-tab");
  const maViews = document.querySelectorAll(".ma-view");

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function setPlayIcons() {
    const svg = maPlaying
      ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
      : '<polygon points="6 4 20 12 6 20 6 4"/>';
    if (maPlayIcon) maPlayIcon.innerHTML = svg;
    if (maMpIcon) maMpIcon.innerHTML = svg;
    if (maEq) maEq.classList.toggle("playing", maPlaying);
  }

  function renderLists() {
    const build = (container) => {
      if (!container) return;
      container.innerHTML = "";
      demoTracks.forEach((t, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `ma-track-row${idx === maIndex ? " active" : ""}`;
        btn.innerHTML = `
          <span class="ma-track-dot">${idx + 1}</span>
          <span class="ma-track-text">
            <span class="ma-track-name">${t.title}</span>
            <span class="ma-track-sub">${t.artist}</span>
          </span>
        `;
        btn.addEventListener("click", () => {
          maIndex = idx;
          maTime = 0;
          maPlaying = true;
          updateTrackUI();
          switchTab("player");
          startTimer();
        });
        container.appendChild(btn);
      });
    };
    build(maTrackList);
    build(maQueueList);
  }

  function updateLyrics() {
    if (!maLyricsEl) return;
    const t = demoTracks[maIndex];
    const activeLine = Math.min(
      Math.floor((maTime / t.duration) * t.lyrics.length),
      t.lyrics.length - 1
    );
    maLyricsEl.innerHTML = t.lyrics
      .map(
        (line, i) =>
          `<div class="ma-lyric-line${i === activeLine ? " active" : ""}">${line}</div>`
      )
      .join("");
  }

  function updateTrackUI() {
    const t = demoTracks[maIndex];
    if (maTitle) maTitle.textContent = t.title;
    if (maArtist) maArtist.textContent = t.artist;
    if (maMpTitle) maMpTitle.textContent = t.title;
    if (maMpArtist) maMpArtist.textContent = t.artist;
    if (maDuration) maDuration.textContent = fmtTime(t.duration);
    if (maElapsed) maElapsed.textContent = fmtTime(maTime);
    if (maSeek) maSeek.value = Math.round((maTime / t.duration) * 100);
    setPlayIcons();
    renderLists();
    updateLyrics();
  }

  function startTimer() {
    if (maTimer) clearInterval(maTimer);
    if (!maPlaying) return;
    maTimer = setInterval(() => {
      const t = demoTracks[maIndex];
      maTime += 1;
      if (maTime >= t.duration) {
        maIndex = (maIndex + 1) % demoTracks.length;
        maTime = 0;
        updateTrackUI();
      } else {
        if (maElapsed) maElapsed.textContent = fmtTime(maTime);
        if (maSeek) maSeek.value = Math.round((maTime / t.duration) * 100);
        updateLyrics();
      }
    }, 1000);
  }

  function togglePlay() {
    maPlaying = !maPlaying;
    setPlayIcons();
    startTimer();
  }

  function switchTab(tabName) {
    maTabs.forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === tabName));
    maViews.forEach((v) => v.classList.toggle("active", v.getAttribute("data-view") === tabName));
    if (maMiniplayer) maMiniplayer.classList.toggle("is-hidden", tabName === "player");
  }

  maTabs.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  const mpInfo = document.querySelector(".ma-mp-info");
  if (mpInfo) mpInfo.addEventListener("click", () => switchTab("player"));
  if (maPlayBtn) maPlayBtn.addEventListener("click", togglePlay);
  if (maMpPlayBtn) maMpPlayBtn.addEventListener("click", togglePlay);

  const prevBtn = document.getElementById("maPrev");
  const nextBtn = document.getElementById("maNext");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      maIndex = (maIndex - 1 + demoTracks.length) % demoTracks.length;
      maTime = 0;
      updateTrackUI();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      maIndex = (maIndex + 1) % demoTracks.length;
      maTime = 0;
      updateTrackUI();
    });
  }
  if (maSeek) {
    maSeek.addEventListener("input", () => {
      const t = demoTracks[maIndex];
      maTime = Math.round((Number(maSeek.value) / 100) * t.duration);
      if (maElapsed) maElapsed.textContent = fmtTime(maTime);
      updateLyrics();
    });
  }

  updateTrackUI();

  // 2. Interactive Device Region -> Global vs CN Recommender
  const deviceChips = document.querySelectorAll(".device-chip");
  const globalCard = document.getElementById("cardGlobal");
  const cnCard = document.getElementById("cardCn");
  const globalBadge = document.getElementById("badgeGlobal");
  const cnBadge = document.getElementById("badgeCn");

  deviceChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      deviceChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const target = chip.getAttribute("data-edition");
      if (target === "cn") {
        cnCard.classList.add("recommended");
        globalCard.classList.remove("recommended");
        cnBadge.textContent = "Recommended for Your Phone";
        globalBadge.textContent = "Global Region Version";
      } else {
        globalCard.classList.add("recommended");
        cnCard.classList.remove("recommended");
        globalBadge.textContent = "Recommended for Global Phones";
        cnBadge.textContent = "Chinese Region Models";
      }
    });
  });

  // 3. December Dot-Matrix Snowfall (Nothing OS aesthetic)
  const canvas = document.getElementById("snowCanvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(Math.max(Math.floor(width / 18), 32), 75);
      flakes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 1.1,
        vy: Math.random() * 0.65 + 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        drift: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.45 + 0.28,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.drift += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.drift) * 0.25;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.fillStyle = `rgba(245, 245, 247, ${f.opacity})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(step);
    }

    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(step);
  }

  // 4. Scroll-Reveal Animations (makes the page animate smoothly as you scroll)
  const revealTargets = document.querySelectorAll(
    ".section-head, .feature-card, .shot-card, .edition-card, .table-card, .step-card, .download-stats"
  );
  revealTargets.forEach((el, idx) => {
    el.classList.add("reveal");
    if (
      el.classList.contains("feature-card") ||
      el.classList.contains("step-card") ||
      el.classList.contains("shot-card")
    ) {
      el.style.transitionDelay = `${(idx % 4) * 65}ms`;
    }
  });

  // 5. Live GitHub Releases Download Counter (animates when scrolled into view)
  const statsCard = document.getElementById("downloadStats");
  const totalEl = document.getElementById("totalDownloads");
  const latestEl = document.getElementById("latestDownloads");
  const globalEl = document.getElementById("globalDownloads");
  const cnEl = document.getElementById("cnDownloads");
  let currentDisplayedTotal = 0;
  let pendingTotal = null;
  let statsVisible = false;

  function animateCounter(el, from, to, duration = 1100) {
    if (!el) return;
    if (from === to) {
      el.textContent = to.toLocaleString();
      return;
    }
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (to - from) * eased);
      el.textContent = value.toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        currentDisplayedTotal = to;
      }
    }
    requestAnimationFrame(tick);
  }

  function refreshDownloadStats() {
    if (!totalEl) return;
    fetch(`https://api.github.com/repos/xdeveloperslk/musicx-updates/releases?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((releases) => {
        if (!Array.isArray(releases)) return;
        let total = 0;
        let latestTotal = 0;
        let globalTotal = 0;
        let cnTotal = 0;
        let latestTag = "";

        releases.forEach((rel, idx) => {
          const assets = Array.isArray(rel.assets) ? rel.assets : [];
          let relCount = 0;
          assets.forEach((a) => {
            const c = a.download_count || 0;
            relCount += c;
            const name = (a.name || "").toLowerCase();
            if (name.includes("global")) globalTotal += c;
            else if (name.includes("cn")) cnTotal += c;
          });
          total += relCount;
          if (idx === 0) {
            latestTotal = relCount;
            latestTag = rel.tag_name || "latest";
          }
        });

        pendingTotal = total;
        if (latestEl) latestEl.textContent = `${latestTag} (${latestTotal})`;
        if (globalEl) globalEl.textContent = globalTotal.toLocaleString();
        if (cnEl) cnEl.textContent = cnTotal.toLocaleString();

        if (statsVisible) {
          animateCounter(totalEl, currentDisplayedTotal, total);
        }
      })
      .catch(() => {
        // Keep current numbers if offline or rate-limited
      });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target === statsCard && !statsVisible) {
              statsVisible = true;
              if (pendingTotal !== null) {
                animateCounter(totalEl, 0, pendingTotal);
              }
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
    statsVisible = true;
  }

  refreshDownloadStats();
  setInterval(refreshDownloadStats, 60000);
});
