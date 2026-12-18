const PAGE_SIZE = 24;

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

// Theme persistence
const savedTheme = localStorage.getItem("flow-theme");
if (savedTheme === "dark" || savedTheme === "light") {
  document.documentElement.setAttribute("data-theme", savedTheme);
}
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("flow-theme", next);
});

// Quick filter links from flagship cards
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
    archiveStats.textContent = `${allItems.length} total assets · ${canvaCount} Canva · ${localCount} Local / Non-Canva`;
    renderPills();
    renderArchive();
  } catch (err) {
    archiveStats.textContent = "Could not load portfolio data.";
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

  let filtered = allItems.filter((item) => {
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
    archiveGrid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;">No matching assets found.</p>`;
  } else {
    for (const item of slice) {
      const card = document.createElement("a");
      card.className = "asset-card";
      card.href = item.link;
      card.target = "_blank";
      card.rel = "noopener";

      const metaLabel = item.source === "Canva" ? "Canva" : "Local";
      const fileLabel = item.files > 1 ? `${item.files} files · ${item.fileType}` : item.fileType || "File";
      const dateLabel = item.created || "Undated";

      card.innerHTML = `
        <div class="asset-top">
          <span>${escapeHtml(item.entity)}</span>
          <span class="asset-tag">${escapeHtml(metaLabel)}</span>
        </div>
        <h3 class="asset-title">${escapeHtml(item.title)}</h3>
        <div class="asset-bottom">
          <span>${escapeHtml(fileLabel)}</span>
          <span>${escapeHtml(dateLabel)}</span>
        </div>
      `;
      archiveGrid.appendChild(card);
    }
  }

  showingCount.textContent = `Showing ${slice.length} of ${items.length} matching assets`;
  loadMoreBtn.hidden = slice.length >= items.length;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

searchInput.addEventListener("input", () => {
  visibleLimit = PAGE_SIZE;
  renderArchive();
});

sourceFilter.addEventListener("change", () => {
  visibleLimit = PAGE_SIZE;
  renderArchive();
});

sortSelect.addEventListener("change", renderArchive);

loadMoreBtn.addEventListener("click", () => {
  visibleLimit += PAGE_SIZE * 2;
  renderArchive();
});

init();
