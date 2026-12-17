document.addEventListener("DOMContentLoaded", () => {
  // Clean up any legacy saved dark theme attribute
  document.documentElement.removeAttribute("data-theme");
  localStorage.removeItem("musicx_web_theme");

  // 1. Interactive Hero Phone Screen Switcher
  const heroImg = document.getElementById("heroScreenImg");
  const pills = document.querySelectorAll(".preview-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const src = pill.getAttribute("data-src");
      heroImg.style.opacity = "0.35";
      setTimeout(() => {
        heroImg.src = src;
        heroImg.style.opacity = "1";
      }, 130);
    });
  });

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
});
