const PAGE_SIZE = 32;

let allItems = [];
let activeEntity = "ALL";
let visibleLimit = PAGE_SIZE;

const searchInput = document.getElementById("searchInput");
const sourceFilter = document.getElementById("sourceFilter");
const sortSelect = document.getElementById("sortSelect");
const entityPills = document.getElementById("entityPills");
const archiveGrid = document.getElementById("archiveGrid");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const showingCount = document.getElementById("showingCount");
const archiveStats = document.getElementById("archiveStats");
const heroCount = document.getElementById("heroCount");
const themeToggle = document.getElementById("themeToggle");
const roomPill = document.getElementById("roomPill");
const progressBar = document.getElementById("progressBar");
const cursorDot = document.getElementById("cursorDot");
const liveClock = document.getElementById("liveClock");
const liveDate = document.getElementById("liveDate");

const rooms = Array.from(document.querySelectorAll("[data-room]"));

// Theme persistence (obsidian default, crisp white toggle)
const savedTheme = localStorage.getItem("flow-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", savedTheme);
}
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("flow-theme", next);
});

// Live Lagos / WAT clock in footer
function updateClock() {
  const now = new Date();
  try {
    liveClock.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(now).toUpperCase();
    liveDate.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(now) + " · WAT";
  } catch {
    liveClock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
}
updateClock();
setInterval(updateClock, 30000);

// Scroll progress bar & current room pill
function updateProgress() {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
  progressBar.style.width = `${pct}%`;

  let current = rooms[0];
  for (const r of rooms) {
    if (r.getBoundingClientRect().top <= window.innerHeight * 0.4) current = r;
  }
  if (current) roomPill.textContent = current.dataset.room;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// Minimal custom cursor (desktop pointers only)
if (window.matchMedia("(pointer: fine)").matches && cursorDot) {
  window.addEventListener("mousemove", (e) => {
    cursorDot.style.opacity = "1";
    cursorDot.style.left = `${e.clientX}px`;
    cursorDot.style.top = `${e.clientY}px`;
  });
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursorDot.classList.add("active");
      cursorDot.textContent = el.dataset.cursor || "VIEW";
    });
    el.addEventListener("mouseleave", () => {
      cursorDot.classList.remove("active");
      cursorDot.textContent = "";
    });
  });
}

// Quick filters from showcase plinths
document.querySelectorAll("[data-filter]").forEach((el) => {
  el.addEventListener("click", () => {
    searchInput.value = el.getAttribute("data-filter");
    activeEntity = "ALL";
    visibleLimit = PAGE_SIZE;
    renderPills();
    renderArchive();
  });
});

async function init() {
  try {
    const res = await fetch("data/portfolio.json");
    allItems = await res.json();
    const canvaCount = allItems.filter((i) => i.source === "Canva").length;
    const localCount = allItems.length - canvaCount;
    heroCount.textContent = allItems.length;
    archiveStats.textContent = `${allItems.length} catalogued works · ${canvaCount} Canva · ${localCount} Local / Non-Canva`;
    renderPills();
    renderArchive();
  } catch (err) {
    archiveStats.textContent = "Could not load archive data.";
    console.error(err);
  }
}

function renderPills() {
  const counts = {};
  for (const item of allItems) counts[item.entity] = (counts[item.entity] || 0) + 1;
  const entities = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const buttons = [
    { key: "ALL", label: `All (${allItems.length})` },
    ...entities.map((e) => ({ key: e, label: `${e} (${counts[e]})` })),
  ];

  entityPills.innerHTML = "";
  for (const b of buttons) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill" + (activeEntity === b.key ? " active" : "");
    btn.textContent = b.label;
    btn.addEventListener("click", () => {
      activeEntity = b.key;
      visibleLimit = PAGE_SIZE;
      renderPills();
      renderArchive();
    });
    entityPills.appendChild(btn);
  }
}

function getFiltered() {
  const q = searchInput.value.trim().toLowerCase();
  const src = sourceFilter.value;
  const sort = sortSelect.value;

  const filtered = allItems.filter((item) => {
    if (activeEntity !== "ALL" && item.entity !== activeEntity) return false;
    if (src !== "ALL" && item.source !== src) return false;
    if (q) {
      const hay = `${item.title} ${item.entity} ${item.source} ${item.fileType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    const da = a.created || "0000-00-00";
    const db = b.created || "0000-00-00";
    return sort === "oldest" ? da.localeCompare(db) : db.localeCompare(da);
  });

  return filtered;
}

function renderArchive() {
  const items = getFiltered();
  const slice = items.slice(0, visibleLimit);

  archiveGrid.innerHTML = "";
  if (slice.length === 0) {
    archiveGrid.innerHTML = `<p style="padding:1.5rem 0;color:var(--muted);font-family:'Open Sans',monospace;font-size:0.78rem;">No matching works found.</p>`;
  } else {
    slice.forEach((item, i) => {
      const row = document.createElement("a");
      row.className = "file-row";
      row.href = item.link;
      row.target = "_blank";
      row.rel = "noopener";

      const num = String(i + 1).padStart(3, "0");
      const typeLabel = item.files > 1 ? `${item.files} · ${item.fileType}` : item.fileType || "FILE";
      const dateLabel = item.created || "—";

      row.innerHTML = `
        <span class="file-num">NO. ${num}</span>
        <span class="file-title">${escapeHtml(item.title)}</span>
        <span class="file-entity">${escapeHtml(item.entity)}</span>
        <span class="file-type">${escapeHtml(typeLabel)}</span>
        <span class="file-date">${escapeHtml(dateLabel)}</span>
      `;
      archiveGrid.appendChild(row);
    });
  }

  showingCount.textContent = `SHOWING ${slice.length} OF ${items.length} CATALOGUED WORKS`;
  loadMoreBtn.hidden = slice.length >= items.length;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

searchInput.addEventListener("input", () => { visibleLimit = PAGE_SIZE; renderArchive(); });
sourceFilter.addEventListener("change", () => { visibleLimit = PAGE_SIZE; renderArchive(); });
sortSelect.addEventListener("change", renderArchive);
loadMoreBtn.addEventListener("click", () => { visibleLimit += 48; renderArchive(); });

// Exhibition carousel (arrows, dots, counter, keyboard)
const carousel = document.getElementById("exhibitionCarousel");
const carouselPrev = document.getElementById("carouselPrev");
const carouselNext = document.getElementById("carouselNext");
const carouselCounter = document.getElementById("carouselCounter");
const carouselDots = document.getElementById("carouselDots");

if (carousel && carouselPrev && carouselNext && carouselCounter && carouselDots) {
  const slides = Array.from(carousel.querySelectorAll(".exhibit-row"));
  const total = slides.length;
  let activeIndex = 0;

  const dotButtons = slides.map((_, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "carousel-dot" + (idx === 0 ? " active" : "");
    btn.setAttribute("aria-label", `Go to project ${idx + 1}`);
    btn.addEventListener("click", () => goToSlide(idx));
    carouselDots.appendChild(btn);
    return btn;
  });

  function updateCarouselUI(idx) {
    activeIndex = Math.max(0, Math.min(total - 1, idx));
    carouselCounter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    dotButtons.forEach((d, i) => d.classList.toggle("active", i === activeIndex));
    carouselPrev.disabled = activeIndex === 0;
    carouselNext.disabled = activeIndex === total - 1;
  }

  function goToSlide(idx) {
    const clamped = Math.max(0, Math.min(total - 1, idx));
    carousel.scrollTo({ left: slides[clamped].offsetLeft, behavior: "smooth" });
    updateCarouselUI(clamped);
  }

  carouselPrev.addEventListener("click", () => goToSlide(activeIndex - 1));
  carouselNext.addEventListener("click", () => goToSlide(activeIndex + 1));

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goToSlide(activeIndex + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goToSlide(activeIndex - 1); }
  });

  let scrollTimer;
  carousel.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const center = carousel.scrollLeft + carousel.clientWidth * 0.25;
      let nearest = 0;
      let minDist = Infinity;
      slides.forEach((s, i) => {
        const dist = Math.abs(s.offsetLeft - center);
        if (dist < minDist) { minDist = dist; nearest = i; }
      });
      updateCarouselUI(nearest);
    }, 60);
  }, { passive: true });

  updateCarouselUI(0);
}

init();
