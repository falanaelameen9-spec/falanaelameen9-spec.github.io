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
const liveClock = document.getElementById("liveClock");
const cursorDot = document.getElementById("cursorDot");

// Theme persistence (crisp light paper default, warm charcoal dark mode)
const savedTheme = localStorage.getItem("flow-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", savedTheme);
}
themeToggle?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("flow-theme", next);
});

// Live Lagos clock in sidebar
function updateClock() {
  if (!liveClock) return;
  try {
    const t = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date()).toLowerCase().replace(/\s+/g, "");
    liveClock.textContent = `${t} in lagos`;
  } catch {
    liveClock.textContent = "lagos · wat";
  }
}
updateClock();
setInterval(updateClock, 30000);

// Scroll-spy for left sidebar nav
const navLinks = Array.from(document.querySelectorAll(".rail-nav .nav-item"));
const spySections = ["work", "contributions", "writing", "about", "contact"]
  .map((id) => ({ id, el: document.getElementById(id) }))
  .filter((x) => x.el);

function updateSpy() {
  let current = spySections[0]?.id;
  for (const s of spySections) {
    if (s.el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s.id;
  }
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === current));
}
window.addEventListener("scroll", updateSpy, { passive: true });
updateSpy();

// Minimal contextual cursor (desktop only)
if (window.matchMedia("(pointer: fine)").matches && cursorDot) {
  window.addEventListener("mousemove", (e) => {
    cursorDot.style.opacity = "1";
    cursorDot.style.left = `${e.clientX}px`;
    cursorDot.style.top = `${e.clientY}px`;
  });
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursorDot.classList.add("active");
      cursorDot.textContent = el.dataset.cursor;
    });
    el.addEventListener("mouseleave", () => {
      cursorDot.classList.remove("active");
      cursorDot.textContent = "";
    });
  });
}

// Selected Work Horizontal Rail arrows
const workRail = document.getElementById("workRail");
document.getElementById("workPrev")?.addEventListener("click", () => {
  workRail?.scrollBy({ left: -474, behavior: "smooth" });
});
document.getElementById("workNext")?.addEventListener("click", () => {
  workRail?.scrollBy({ left: 474, behavior: "smooth" });
});

// Netflix-Style Project Preview Modal Data
const PROJECTS = [
  {
    key: "laumed",
    title: "LAUMED Journal Vol. 3",
    tags: ["Editorial Systems", "2026", "Full Edition"],
    summary: "AI-assisted editorial production pipeline combining Gemini (research & grid scrutiny), Figma AI (spread archetypes), Affinity (final typesetting), and Photoshop (covers).",
    cover: "assets/laumed.png",
    phase: "26 Collections · 8 Articles",
    driveUrl: "https://drive.google.com/drive/folders/1eiNGSBp_YPDnlzBuZ6uku9vrFQcsqlH5",
    filterKey: "LAUMED",
    episodes: [
      { n: "1", tag: "Grid", title: "Swiss-Grid Master Pages", desc: "Baseline grid, running headers, column rhythm, and consistent typographic hierarchy across the full edition." },
      { n: "2", tag: "Cover", title: "Edition Cover Direction", desc: "Photoshop-crafted cover artwork paired with disciplined editorial title lockups for print and digital." },
      { n: "3", tag: "Pack", title: "Tables & Figures System", desc: "Publication-ready scientific charts, clinical tables, and callout boxes designed for rapid scannability." },
      { n: "4", tag: "Pipeline", title: "AI-Assisted Workflow", desc: "Repeatable research → archetype → typesetting → proof loop documented for future journal editors." },
    ],
    details: [
      { label: "Role & Scope", value: "Editorial Lead · Full edition architecture, master pages & cover system" },
      { label: "Tools & Pipeline", value: "Affinity Publisher, Photoshop, Figma AI, Gemini, Canva" },
      { label: "Archive & Proof", value: "26 Canva collections · 8 articles · Swiss-grid layout system" },
    ],
  },
  {
    key: "secuara",
    title: "Secuara Technology",
    tags: ["Brand & Audit", "2025", "Cybersecurity"],
    summary: "Cohesive brand style board, 17-page Instagram performance audit, and cybersecurity carousel series built to turn technical risk into clear visual storytelling.",
    cover: "assets/secuara.png",
    phase: "Audit · Style Board · Carousels",
    driveUrl: "#archive",
    filterKey: "Secuara",
    episodes: [
      { n: "1", tag: "Identity", title: "Brand Style Board", desc: "Unified color palette, typography rules, UI card treatments, and visual tone tailored for trust in cybersecurity." },
      { n: "2", tag: "17 pp.", title: "Instagram Performance Audit", desc: "Diagnostic breakdown of visual consistency, hook clarity, readability, and content pillar balance." },
      { n: "3", tag: "Series", title: "Educational Carousel System", desc: "Modular multi-slide templates translating complex security concepts into crisp, shareable visual stories." },
    ],
    details: [
      { label: "Role & Scope", value: "Brand Designer & Strategist · Identity alignment & social audit" },
      { label: "Tools & Pipeline", value: "Canva, Figma, Social Content System Design" },
      { label: "Archive & Proof", value: "Style board · 17-page audit · Multi-slide carousel suite" },
    ],
  },
  {
    key: "trc",
    title: "The Reform Circle",
    tags: ["Creative Direction", "2025—2026", "Team Lead"],
    summary: "Directed a 10-person creative team delivering campaign visual systems, style boards, Reform 23/03 editorial series, roundtable identities, and presentations.",
    cover: "assets/trc.png",
    phase: "10-Person Creative Team",
    driveUrl: "https://drive.google.com/drive/folders/1V0Ie3JP1sVOnD7UZPkChqh_Bm6fNYAo4",
    filterKey: "TRC",
    episodes: [
      { n: "1", tag: "System", title: "Reform Circle Style Board", desc: "Centralized brand playbook aligning 10 designers across color, type, margins, and campaign imagery." },
      { n: "2", tag: "Series", title: "Reform 23/03 Editorial Series", desc: "Recurring visual storytelling framework designed for high recognition across feeds and roundtables." },
      { n: "3", tag: "Decks", title: "Roundtable & Presentation Suites", desc: "Structured slide systems built for clarity, policy discussions, and partner visibility." },
    ],
    details: [
      { label: "Role & Scope", value: "Creative Lead · Directed a 10-person design & media team" },
      { label: "Tools & Pipeline", value: "Canva, Figma, Creative Direction & Review Loops" },
      { label: "Archive & Proof", value: "13 archived campaign assets · Full style board & decks" },
    ],
  },
  {
    key: "hpl",
    title: "Hult Prize LAUTECH",
    tags: ["Partnerships & Decks", "2025—2026", "40 Teams"],
    summary: "Managed a 7-person partnerships team and 15 fundraisers to scale the campus edition to 40 teams — authoring proposals, outreach decks, and progress reports.",
    cover: "assets/hpl.png",
    phase: "40 Teams · 7 Partners",
    driveUrl: "https://drive.google.com/drive/folders/1uSSRMVKZ8d2FtQLvtHVrwyfw2fzyBFwG",
    filterKey: "HPL",
    episodes: [
      { n: "1", tag: "Deck", title: "Sponsor Outreach Decks", desc: "High-trust pitch decks structured around campus impact, visibility tiers, and clear partnership asks." },
      { n: "2", tag: "Docs", title: "Proposals & Progress Reports", desc: "Clean executive-ready layouts keeping stakeholders aligned across recruitment and fundraising milestones." },
      { n: "3", tag: "Scale", title: "Campus Launch Campaign", desc: "Cohesive promotional visuals supporting 40 participating startup teams and 15 fundraisers." },
    ],
    details: [
      { label: "Role & Scope", value: "Partnerships Lead · Managed 7 partners staff & 15 fundraisers" },
      { label: "Tools & Pipeline", value: "Canva, Pitch Deck Design, Stakeholder Reporting" },
      { label: "Archive & Proof", value: "40 teams scaled · Outreach decks, proposals & reports" },
    ],
  },
  {
    key: "tbdn",
    title: "The Blood Drive Network",
    tags: ["Operations & Advocacy", "2025—2026", "74 Participants"],
    summary: "Coordinated multi-stakeholder hospital logistics, formal MOU documentation, official letterheads, and campus execution for the LAUTECH blood drive hub.",
    cover: "assets/tbdn.png",
    phase: "74 Participants · 35 Pints",
    driveUrl: "https://drive.google.com/drive/folders/1jTSc4RiRbu5r9vRSMhC2qdvqFBB2BNaP",
    filterKey: "TBDN",
    episodes: [
      { n: "1", tag: "Identity", title: "Official Letterheads & MOUs", desc: "Clean institutional stationery built for hospital administration, sponsors, and formal correspondence." },
      { n: "2", tag: "Advocacy", title: "Donor Awareness Visuals", desc: "High-contrast campaign graphics simplifying eligibility, myth-busting, and drive-day logistics." },
      { n: "3", tag: "Impact", title: "Drive-Day Execution Pack", desc: "Signage, stakeholder schedules, and reporting assets delivering 74 participants and 35 pints collected." },
    ],
    details: [
      { label: "Role & Scope", value: "Campus Hub Lead · Brand comms & multi-stakeholder logistics" },
      { label: "Tools & Pipeline", value: "Canva, Institutional Document Design, Notion Ops" },
      { label: "Archive & Proof", value: "74 participants · 35 pints collected · MOUs & stationery" },
    ],
  },
  {
    key: "dripdr",
    title: "DRIPDR Brand Suite",
    tags: ["Identity System", "2025", "25 Assets"],
    summary: "Complete monochrome identity system covering scalable SVG marks, wordmark variants, presentation boards, and print-ready business card mockups.",
    cover: "assets/dripdr.png",
    phase: "Marks · Mockups · Print",
    driveUrl: "https://drive.google.com/drive/folders/11tCHaGZyNVTnUljkY8C4zmxEz46ykBVP",
    filterKey: "DRIPDR",
    episodes: [
      { n: "1", tag: "Marks", title: "Scalable SVG Logomarks", desc: "Crisp monochrome symbol and wordmark suite engineered for clarity from favicon to storefront signage." },
      { n: "2", tag: "Boards", title: "Identity Presentation Boards", desc: "Clean showcase slides demonstrating lockup rules, spacing, dark/light usage, and typographic pairing." },
      { n: "3", tag: "Print", title: "Business Card Mockups", desc: "Print-ready stationery and tactile mockup compositions illustrating real-world brand presence." },
    ],
    details: [
      { label: "Role & Scope", value: "Brand Identity Designer · End-to-end visual identity system" },
      { label: "Tools & Pipeline", value: "Vector SVG, Affinity / Photoshop Mockups" },
      { label: "Archive & Proof", value: "25 archived export assets · Print & digital ready" },
    ],
  },
];

const modal = document.getElementById("projectModal");
const modalCover = document.getElementById("modalCover");
const modalTags = document.getElementById("modalTags");
const modalTitle = document.getElementById("modalTitle");
const modalSummary = document.getElementById("modalSummary");
const modalPrimaryCta = document.getElementById("modalPrimaryCta");
const modalArchiveBtn = document.getElementById("modalArchiveBtn");
const modalPhasePill = document.getElementById("modalPhasePill");
const modalEpisodesTrack = document.getElementById("modalEpisodesTrack");
const modalDetailsGrid = document.getElementById("modalDetailsGrid");
const episodesNext = document.getElementById("episodesNext");

function openProjectModal(project) {
  if (!modal || !project) return;
  modalCover.src = project.cover;
  modalCover.alt = `${project.title} preview`;
  modalTitle.textContent = project.title;
  modalSummary.textContent = project.summary;
  modalPhasePill.textContent = project.phase;
  modalTags.innerHTML = project.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("");

  if (project.driveUrl && project.driveUrl !== "#archive") {
    modalPrimaryCta.href = project.driveUrl;
    modalPrimaryCta.hidden = false;
  } else {
    modalPrimaryCta.hidden = true;
  }

  modalArchiveBtn.onclick = () => {
    closeProjectModal();
    searchInput.value = project.filterKey;
    activeEntity = "ALL";
    visibleLimit = PAGE_SIZE;
    renderPills();
    renderArchive();
    document.getElementById("archive")?.scrollIntoView({ behavior: "smooth" });
  };

  modalEpisodesTrack.innerHTML = project.episodes.map((ep) => `
    <div class="episode-card">
      <div class="episode-thumb">
        <img src="${project.cover}" alt="${escapeHtml(ep.title)}" loading="lazy" />
        <span class="episode-badge">${escapeHtml(ep.tag)}</span>
      </div>
      <div class="episode-body">
        <strong>${escapeHtml(ep.n)}. ${escapeHtml(ep.title)}</strong>
        <p>${escapeHtml(ep.desc)}</p>
      </div>
    </div>
  `).join("");
  modalEpisodesTrack.scrollLeft = 0;

  modalDetailsGrid.innerHTML = project.details.map((d) => `
    <div class="detail-card">
      <span>${escapeHtml(d.label)}</span>
      <strong>${escapeHtml(d.value)}</strong>
    </div>
  `).join("");

  modal.hidden = false;
  document.body.classList.add("modal-open");
}

function closeProjectModal() {
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}

modal?.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeProjectModal));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) closeProjectModal();
});
episodesNext?.addEventListener("click", () => modalEpisodesTrack.scrollBy({ left: 310, behavior: "smooth" }));

document.querySelectorAll(".work-card[data-project]").forEach((card) => {
  card.addEventListener("click", () => {
    const idx = Number(card.dataset.project);
    openProjectModal(PROJECTS[idx]);
  });
});

// Archive Ledger (196 catalogued works)
async function init() {
  try {
    const res = await fetch("data/portfolio.json");
    allItems = await res.json();
    const canvaCount = allItems.filter((i) => i.source === "Canva").length;
    const localCount = allItems.length - canvaCount;
    if (heroCount) heroCount.textContent = allItems.length;
    archiveStats.textContent = `${allItems.length} catalogued works · ${canvaCount} Canva · ${localCount} Local`;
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
    archiveGrid.innerHTML = `<p style="padding:16px 0;color:var(--muted);font-size:13px;">No matching works found.</p>`;
  } else {
    slice.forEach((item, i) => {
      const row = document.createElement("a");
      row.className = "file-row";
      row.href = item.link;
      row.target = "_blank";
      row.rel = "noopener";
      row.innerHTML = `
        <span class="file-num">${String(i + 1).padStart(3, "0")}</span>
        <span class="file-title">${escapeHtml(item.title)}</span>
        <span class="file-entity">${escapeHtml(item.entity)}</span>
        <span class="file-date">${escapeHtml(item.created || "—")}</span>
      `;
      archiveGrid.appendChild(row);
    });
  }
  showingCount.textContent = `Showing ${slice.length} of ${items.length}`;
  loadMoreBtn.hidden = slice.length >= items.length;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

searchInput?.addEventListener("input", () => { visibleLimit = PAGE_SIZE; renderArchive(); });
sourceFilter?.addEventListener("change", () => { visibleLimit = PAGE_SIZE; renderArchive(); });
sortSelect?.addEventListener("change", renderArchive);
loadMoreBtn?.addEventListener("click", () => { visibleLimit += 48; renderArchive(); });

init();
