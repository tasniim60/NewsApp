// ============================================================
// matches.js — League Matches page (Fixtures from AllSportsAPI)
// ============================================================

let allMatches = []; // Store all fetched matches for filtering

/**
 * Show skeleton placeholders while matches load.
 */
function showMatchesSkeleton(container) {
  container.innerHTML = Array(8)
    .fill(0)
    .map(
      () => `
    <div class="glass-card match-card-full animate-fade-in-up">
      <div class="team-info">
        <div class="skeleton skeleton-circle" style="width:40px;height:40px;"></div>
        <div class="skeleton skeleton-text" style="width:100px;"></div>
      </div>
      <div class="match-center">
        <div class="skeleton" style="width:80px;height:36px;border-radius:8px;"></div>
        <div class="skeleton skeleton-text short" style="width:60px;margin:4px auto 0;"></div>
      </div>
      <div class="team-info away">
        <div class="skeleton skeleton-circle" style="width:40px;height:40px;"></div>
        <div class="skeleton skeleton-text" style="width:100px;"></div>
      </div>
    </div>`
    )
    .join("");
}

/**
 * Fetch fixtures for the configured league.
 */
async function fetchLeagueMatches() {
  const from = "2024-08-01";
  const to = "2025-06-30";
  const url = `${CONFIG.APIS.SPORTS_BASE}/?met=Fixtures&leagueId=${CONFIG.LEAGUE_ID}&APIkey=${CONFIG.API_KEYS.SPORTS}&from=${from}&to=${to}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sports API error (${response.status})`);
  const data = await response.json();

  if (data.success === 1 && Array.isArray(data.result)) {
    return data.result;
  }
  return [];
}

/**
 * Determine match status type.
 */
function getMatchStatusType(match) {
  const status = (match.event_status || "").trim();
  const finalResult = match.event_final_result || "";

  // Live statuses: contain a minute number or "Half Time", "Extra Time", etc.
  if (
    status === "Half Time" ||
    status === "Extra Time" ||
    /^\d+$/.test(status)
  ) {
    return "live";
  }

  if (status === "Finished" || status === "After Pen." || status === "After ET") {
    return "finished";
  }

  // If there's no status or empty, it's upcoming
  return "upcoming";
}

/**
 * Create a single match card HTML.
 */
function createMatchCard(match) {
  const homeTeam = match.event_home_team || "TBD";
  const awayTeam = match.event_away_team || "TBD";
  const homeLogo = match.home_team_logo || "";
  const awayLogo = match.away_team_logo || "";
  const statusType = getMatchStatusType(match);
  const eventDate = match.event_date || "";
  const eventTime = match.event_time || "";
  const score = match.event_final_result || "- : -";
  const statusText = match.event_status || "";

  const fallbackLogo =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";

  let centerHtml = "";
  let statusBadgeClass = "";
  let statusLabel = "";

  if (statusType === "live") {
    centerHtml = `<div class="match-score live">${score}</div>`;
    statusLabel = `
      <div class="match-status live-text">
        <span class="live-dot"></span> LIVE ${statusText}'
      </div>`;
    statusBadgeClass = "border-l-4" ;
  } else if (statusType === "finished") {
    centerHtml = `<div class="match-score finished">${score}</div>`;
    statusLabel = `<div class="match-status">Finished</div>`;
  } else {
    centerHtml = `<div class="match-score" style="font-size:0.95rem;font-weight:600;">${eventTime || "TBD"}</div>`;
    statusLabel = `<div class="match-date">${formatMatchDate(eventDate)}</div>`;
  }

  const borderStyle =
    statusType === "live"
      ? "border-left: 3px solid var(--danger);"
      : statusType === "finished"
      ? "border-left: 3px solid var(--success);"
      : "border-left: 3px solid var(--text-muted);";

  return `
    <div class="glass-card match-card-full animate-fade-in-up" style="${borderStyle}">
      <div class="team-info">
        <img src="${homeLogo || fallbackLogo}" alt="${homeTeam}"
             onerror="this.src='${fallbackLogo}'" loading="lazy">
        <span class="name">${homeTeam}</span>
      </div>
      <div class="match-center">
        ${centerHtml}
        ${statusLabel}
      </div>
      <div class="team-info away">
        <img src="${awayLogo || fallbackLogo}" alt="${awayTeam}"
             onerror="this.src='${fallbackLogo}'" loading="lazy">
        <span class="name">${awayTeam}</span>
      </div>
    </div>
  `;
}

/**
 * Format date nicely.
 */
function formatMatchDate(dateStr) {
  if (!dateStr) return "";
  try {
    const parts = dateStr.split("-");
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/**
 * Apply filters and re-render.
 */
function applyFilters() {
  const teamFilter = document
    .getElementById("filter-team")
    .value.toLowerCase()
    .trim();
  const dateFilter = document.getElementById("filter-date").value; // yyyy-mm-dd

  let filtered = allMatches;

  if (teamFilter) {
    filtered = filtered.filter(
      (m) =>
        (m.event_home_team || "").toLowerCase().includes(teamFilter) ||
        (m.event_away_team || "").toLowerCase().includes(teamFilter)
    );
  }

  if (dateFilter) {
    filtered = filtered.filter((m) => m.event_date === dateFilter);
  }

  renderMatches(filtered);
}

/**
 * Render the matches list.
 */
function renderMatches(matches) {
  const container = document.getElementById("matches-container");

  if (matches.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <svg class="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <p class="text-lg font-semibold" style="color: var(--text-secondary);">No matches found</p>
        <p class="text-sm" style="color: var(--text-muted);">Try adjusting your filters.</p>
      </div>`;
    return;
  }

  container.innerHTML = matches.map(createMatchCard).join("");
}

/**
 * Main initialization.
 */
async function initMatches() {
  const container = document.getElementById("matches-container");
  if (!container) return;

  showMatchesSkeleton(container);

  // Set league name
  const leagueTitle = document.getElementById("league-title");
  if (leagueTitle) leagueTitle.textContent = CONFIG.LEAGUE_NAME;

  try {
    allMatches = await fetchLeagueMatches();

    // Sort: live first, then upcoming (by date asc), then finished (by date desc)
    allMatches.sort((a, b) => {
      const typeOrder = { live: 0, upcoming: 1, finished: 2 };
      const aType = getMatchStatusType(a);
      const bType = getMatchStatusType(b);

      if (typeOrder[aType] !== typeOrder[bType]) {
        return typeOrder[aType] - typeOrder[bType];
      }

      // Within same type, sort by date
      return (a.event_date || "").localeCompare(b.event_date || "");
    });

    renderMatches(allMatches);

    // Attach filter listeners
    document.getElementById("filter-team")?.addEventListener("input", applyFilters);
    document.getElementById("filter-date")?.addEventListener("change", applyFilters);
    document.getElementById("clear-filters")?.addEventListener("click", () => {
      document.getElementById("filter-team").value = "";
      document.getElementById("filter-date").value = "";
      renderMatches(allMatches);
    });
  } catch (err) {
    container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">⚠️</span>
        Unable to load matches. Please check your API key and try again.
      </div>`;
    console.error("Matches Error:", err);
  }
}

document.addEventListener("DOMContentLoaded", initMatches);
