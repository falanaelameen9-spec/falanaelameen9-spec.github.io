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
const roomIndicator = document.getElementById("roomIndicator");
const progressBar = document.getElementById("progressBar");

const rooms = Array.from(document.querySelectorAll("section.room"));
const railLinks = Array.from(document.querySelectorAll(".room-rail a"));

// Gallery lighting toggle
const savedTheme = localStorage.getItem("flow-theme");
if (savedTheme === "dark" || savedTheme === "light") {
  document.documentElement.setAttribute("data-theme", savedTheme);
}
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("flow-theme", next);
});

// Room scroll-spy & progress bar
function updateGalleryProgress() {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
  progressBar.style.width = `${pct}%`;

  let current = rooms[0];
  for (const r of rooms) {
    if (r.getBoundingClientRect().top <= window.innerHeight * 0.38) {
      current = r;
    }
  }
  if (current) {
    roomIndicator.textContent = current.dataset.label || "";
    railLinks.forEach((a) => {
      a.classList.toggle("active", a.dataset.room === current.id);
    });
  }
}
window.addEventListener("scroll", updateGalleryProgress, { passive: true });
updateGalleryProgress();

// Keyboard walkthrough navigation (Left/Right arrow keys between rooms)
document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const idx = rooms.findIndex((r) => r.getBoundingClientRect().top >= -120 && r.getBoundingClientRect().top <= window.innerHeight * 0.55);
  const currentIdx = idx === -1 ? 0 : idx;
  const nextIdx = e.key === "ArrowRight"
    ? Math.min(rooms.length - 1, currentIdx + 1)
    : Math.max(0, currentIdx - 1);
  rooms[nextIdx].scrollIntoView({ behavior: "smooth" });
});

// Quick filter links from wall plaques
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
    archiveStats.textContent = "Catalogue unavailable.";
    console.error(err);
  }
}

function renderPills() {
  const counts = {};
  for (const item of allItems) {
    counts[item.entity] = (counts[item.entity] || 0) + 1;
  }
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
    archiveGrid.innerHTML = `<p style="padding:1.5rem 0;color:var(--muted);font-family:'IBM Plex Mono',monospace;font-size:0.8rem;">No catalogued works match that filter.</p>`;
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

init();
