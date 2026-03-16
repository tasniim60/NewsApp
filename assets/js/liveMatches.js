// ============================================================
// liveMatches.js — Live football matches widget (Home sidebar)
// ============================================================

/**
 * Show loading state.
 */
function showLiveLoading(container) {
    container.innerHTML = `
    <div class="loading-container" style="padding: 20px;">
      <div class="spinner"></div>
      <span>Loading live matches…</span>
    </div>
  `;
}

/**
 * Fetch live football matches from AllSportsAPI.
 */
async function fetchLiveMatches() {
    const url = `${CONFIG.APIS.SPORTS_BASE}/?met=Livescore&APIkey=${CONFIG.API_KEYS.SPORTS}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Sports API error (${response.status})`);
    const data = await response.json();

    // The API returns { success: 1, result: [...] }
    if (data.success === 1 && Array.isArray(data.result)) {
        return data.result;
    }
    // Sometimes the API returns result as empty or with a message
    return [];
}

/**
 * Create a single mini match card.
 */
function createMiniMatchCard(match) {
    const homeTeam = match.event_home_team || "Home";
    const awayTeam = match.event_away_team || "Away";
    const homeScore = match.event_final_result
        ? match.event_final_result.split(" - ")[0]
        : "-";
    const awayScore = match.event_final_result
        ? match.event_final_result.split(" - ")[1]
        : "-";
    const homeLogo = match.home_team_logo || "";
    const awayLogo = match.away_team_logo || "";
    const isLive =
        match.event_status !== "Finished" && match.event_status !== "";
    const statusText = match.event_status || "";

    const fallbackLogo =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";

    return `
    <div class="match-card-mini animate-fade-in-up">
      <div class="team">
        <img src="${homeLogo || fallbackLogo}" alt="${homeTeam}"
             onerror="this.src='${fallbackLogo}'" loading="lazy">
        <span class="team-name">${homeTeam}</span>
      </div>
      <div class="score ${isLive ? "live" : ""}">
        ${homeScore} - ${awayScore}
      </div>
      <div class="team" style="flex-direction: row-reverse;">
        <img src="${awayLogo || fallbackLogo}" alt="${awayTeam}"
             onerror="this.src='${fallbackLogo}'" loading="lazy">
        <span class="team-name" style="text-align: right;">${awayTeam}</span>
      </div>
    </div>
    ${isLive && statusText
            ? `<div class="flex items-center justify-center gap-1.5 -mt-1 mb-2">
             <span class="live-dot"></span>
             <span class="text-xs font-semibold" style="color: var(--danger);">${statusText}'</span>
           </div>`
            : ""
        }
  `;
}

/**
 * Render the live matches widget.
 */
function renderLiveMatches(container, matches) {
    if (matches.length === 0) {
        container.innerHTML = `
      <div class="flex flex-col items-center justify-center gap-3 py-6 text-center"
           style="color: var(--text-secondary);">
        <svg class="w-10 h-10 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <p class="text-sm">No live matches at the moment.</p>
        <p class="text-xs" style="color: var(--text-muted);">Check back during match hours!</p>
      </div>
    `;
        return;
    }

    // Show up to 5 matches in the sidebar widget
    const displayedMatches = matches.slice(0, 5);
    container.innerHTML = displayedMatches.map(createMiniMatchCard).join("");

    if (matches.length > 5) {
        container.innerHTML += `
      <p class="text-center text-xs mt-2" style="color: var(--text-muted);">
        +${matches.length - 5} more live matches
      </p>
    `;
    }
}

/**
 * Main initialization.
 */
async function initLiveMatches() {
    const container = document.getElementById("live-matches-widget");
    if (!container) return;

    showLiveLoading(container);

    try {
        const matches = await fetchLiveMatches();
        renderLiveMatches(container, matches);
    } catch (err) {
        container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">⚽</span>
        Unable to load live matches. Please try again later.
      </div>
    `;
        console.error("Live Matches Error:", err);
    }
}

document.addEventListener("DOMContentLoaded", initLiveMatches);
