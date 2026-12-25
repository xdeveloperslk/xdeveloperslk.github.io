document.addEventListener("DOMContentLoaded", () => {
  // Clean up any legacy saved dark theme attribute
  document.documentElement.removeAttribute("data-theme");
  localStorage.removeItem("musicx_web_theme");

  // 1. Interactive Real App Screenshot Explorer (with clickable hotspots)
  const heroImg = document.getElementById("heroScreenImg");
  const hotspotLayer = document.getElementById("phoneHotspots");
  const pills = document.querySelectorAll(".preview-pill");

  const screenHotspots = {
    "assets/screenshots/01-home.jpg": [
      { top: "5%", left: "78%", width: "18%", height: "8%", target: "assets/screenshots/05-settings.jpg", label: "Open Settings" },
      { top: "82%", left: "4%", width: "92%", height: "9%", target: "assets/screenshots/02-now-playing.jpg", label: "Open Now Playing" },
      { top: "91%", left: "58%", width: "36%", height: "8%", target: "assets/screenshots/04-search-history.jpg", label: "Open Search" },
    ],
    "assets/screenshots/02-now-playing.jpg": [
      { top: "3%", left: "3%", width: "22%", height: "8%", target: "assets/screenshots/01-home.jpg", label: "Back to Home" },
      { top: "86%", left: "5%", width: "90%", height: "12%", target: "assets/screenshots/03-up-next.jpg", label: "Open Up Next Queue" },
      { top: "74%", left: "4%", width: "30%", height: "10%", target: "assets/screenshots/07-lyrics.jpg", label: "Open Lyrics" },
    ],
    "assets/screenshots/03-up-next.jpg": [
      { top: "3%", left: "4%", width: "92%", height: "14%", target: "assets/screenshots/02-now-playing.jpg", label: "Back to Now Playing" },
      { top: "90%", left: "4%", width: "92%", height: "9%", target: "assets/screenshots/01-home.jpg", label: "Back to Home" },
    ],
    "assets/screenshots/04-search-history.jpg": [
      { top: "82%", left: "4%", width: "92%", height: "9%", target: "assets/screenshots/02-now-playing.jpg", label: "Open Now Playing" },
      { top: "91%", left: "6%", width: "34%", height: "8%", target: "assets/screenshots/01-home.jpg", label: "Back to Home" },
    ],
    "assets/screenshots/05-settings.jpg": [
      { top: "3%", left: "3%", width: "26%", height: "9%", target: "assets/screenshots/01-home.jpg", label: "Back to Home" },
    ],
    "assets/screenshots/06-dynamic-island.jpg": [
      { top: "0%", left: "10%", width: "80%", height: "18%", target: "assets/screenshots/02-now-playing.jpg", label: "Open Now Playing" },
      { top: "85%", left: "4%", width: "92%", height: "12%", target: "assets/screenshots/01-home.jpg", label: "Back to Home" },
    ],
    "assets/screenshots/07-lyrics.jpg": [
      { top: "3%", left: "3%", width: "26%", height: "9%", target: "assets/screenshots/02-now-playing.jpg", label: "Back to Now Playing" },
      { top: "88%", left: "4%", width: "92%", height: "10%", target: "assets/screenshots/03-up-next.jpg", label: "Open Up Next" },
    ],
  };

  function renderHotspots(src) {
    if (!hotspotLayer) return;
    hotspotLayer.innerHTML = "";
    const zones = screenHotspots[src] || [];
    zones.forEach((zone) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-hotspot";
      btn.style.top = zone.top;
      btn.style.left = zone.left;
      btn.style.width = zone.width;
      btn.style.height = zone.height;
      btn.setAttribute("aria-label", zone.label);
      btn.title = zone.label;
      btn.addEventListener("click", () => showScreen(zone.target));
      hotspotLayer.appendChild(btn);
    });
  }

  function showScreen(src) {
    pills.forEach((p) => p.classList.toggle("active", p.getAttribute("data-src") === src));
    if (heroImg) {
      heroImg.style.opacity = "0.35";
      setTimeout(() => {
        heroImg.src = src;
        heroImg.style.opacity = "1";
      }, 110);
    }
    renderHotspots(src);
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => showScreen(pill.getAttribute("data-src")));
  });

  renderHotspots("assets/screenshots/01-home.jpg");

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
