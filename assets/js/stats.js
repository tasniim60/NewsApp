// ============================================================
// stats.js — Player Statistics page (Top Scorers from AllSportsAPI)
// ============================================================

let allPlayers = [];   // Store all player data
let currentSort = "goals"; // Default sort

/**
 * Show skeleton loader.
 */
function showStatsSkeleton(container) {
  container.innerHTML = Array(10)
    .fill(0)
    .map(
      () => `
    <div class="glass-card player-card">
      <div class="skeleton skeleton-circle" style="width:56px;height:56px;"></div>
      <div class="player-info">
        <div class="skeleton skeleton-text" style="width:130px;"></div>
        <div class="skeleton skeleton-text short" style="width:90px;margin-top:6px;"></div>
      </div>
      <div class="player-stats">
        <div class="skeleton" style="width:40px;height:40px;border-radius:8px;"></div>
        <div class="skeleton" style="width:40px;height:40px;border-radius:8px;"></div>
        <div class="skeleton" style="width:40px;height:40px;border-radius:8px;"></div>
      </div>
    </div>`
    )
    .join("");
}

/**
 * Fetch top scorers from AllSportsAPI.
 */
async function fetchTopScorers() {
  const url = `${CONFIG.APIS.SPORTS_BASE}/?met=Topscorers&leagueId=${CONFIG.LEAGUE_ID}&APIkey=${CONFIG.API_KEYS.SPORTS}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sports API error (${response.status})`);
  const data = await response.json();

  if (data.success === 1 && data.result) {
    if (Array.isArray(data.result)) {
      return data.result;
    }
    return [];
  }
  return [];
}

/**
 * Fetch individual player details to get image, yellow/red cards.
 */
async function fetchPlayerDetails(playerKey) {
  try {
    const url = `${CONFIG.APIS.SPORTS_BASE}/?met=Players&playerId=${playerKey}&APIkey=${CONFIG.API_KEYS.SPORTS}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    if (data.success === 1 && Array.isArray(data.result) && data.result.length > 0) {
      return data.result[0];
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Enrich top scorers with player details (image, cards).
 */
async function enrichPlayersWithDetails(scorers) {
  // Fetch details for all players in parallel (limit to first 15 to avoid rate limits)
  const toEnrich = scorers.slice(0, 15);
  const details = await Promise.allSettled(
    toEnrich.map((p) => fetchPlayerDetails(p.player_key))
  );

  return toEnrich.map((scorer, i) => {
    const detail = details[i].status === "fulfilled" ? details[i].value : null;
    return {
      name: scorer.player_name || "Unknown",
      photo: detail?.player_image || "",
      team: scorer.team_name || "Unknown",
      teamLogo: detail?.team_logo || "",
      goals: parseInt(scorer.goals || 0) || 0,
      assists: parseInt(scorer.assists || 0) || 0,
      yellowCards: parseInt(detail?.player_yellow_cards || 0) || 0,
      redCards: parseInt(detail?.player_red_cards || 0) || 0,
    };
  });
}

/**
 * Sort players by a given stat.
 */
function sortPlayers(players, sortBy) {
  const keyMap = {
    goals: "goals",
    yellow: "yellowCards",
    red: "redCards",
  };
  const key = keyMap[sortBy] || "goals";

  return [...players].sort((a, b) => b[key] - a[key]);
}

/**
 * Create a single player card.
 */
function createPlayerCard(player, index) {
  const fallbackPhoto =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Ccircle cx='12' cy='8' r='4'/%3E%3Cpath d='M20 21a8 8 0 10-16 0'/%3E%3C/svg%3E";
  const fallbackLogo =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";

  const rankBadge = index < 3
    ? `<span class="absolute -top-1 -left-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white"
         style="background: linear-gradient(135deg, ${
           index === 0 ? "#f59e0b, #d97706" : index === 1 ? "#94a3b8, #64748b" : "#cd7f32, #a0522d"
         });">${index + 1}</span>`
    : "";

  return `
    <div class="glass-card player-card animate-fade-in-up" style="animation-delay: ${index * 0.04}s; position: relative;">
      ${rankBadge}
      <img class="player-photo"
           src="${player.photo || fallbackPhoto}"
           alt="${player.name}"
           onerror="this.src='${fallbackPhoto}'"
           loading="lazy">
      <div class="player-info">
        <div class="player-name">${player.name}</div>
        <div class="player-team">
          <img src="${player.teamLogo || fallbackLogo}" alt="${player.team}"
               onerror="this.src='${fallbackLogo}'" loading="lazy">
          ${player.team}
        </div>
      </div>
      <div class="player-stats">
        <div class="stat stat-goals">
          <span class="stat-value">${player.goals}</span>
          <span class="stat-label">Goals</span>
        </div>
        <div class="stat stat-yellow">
          <span class="stat-value">${player.yellowCards}</span>
          <span class="stat-label">Yellow</span>
        </div>
        <div class="stat stat-red">
          <span class="stat-value">${player.redCards}</span>
          <span class="stat-label">Red</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render all player cards.
 */
function renderPlayers(players) {
  const container = document.getElementById("stats-container");

  if (players.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <svg class="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
        </svg>
        <p class="text-lg font-semibold" style="color: var(--text-secondary);">No player data available</p>
      </div>`;
    return;
  }

  container.innerHTML = players.map((p, i) => createPlayerCard(p, i)).join("");
}

/**
 * Handle sort button clicks.
 */
function handleSort(sortBy) {
  currentSort = sortBy;

  // Update button active states
  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sort === sortBy);
  });

  // Sort and re-render
  const sorted = sortPlayers(allPlayers, sortBy);
  renderPlayers(sorted);
}

/**
 * Main initialization.
 */
async function initStats() {
  const container = document.getElementById("stats-container");
  if (!container) return;

  showStatsSkeleton(container);

  // Set league name
  const leagueTitle = document.getElementById("league-title");
  if (leagueTitle) leagueTitle.textContent = CONFIG.LEAGUE_NAME;

  try {
    const rawPlayers = await fetchTopScorers();
    allPlayers = await enrichPlayersWithDetails(rawPlayers);

    // Initial sort by goals
    const sorted = sortPlayers(allPlayers, currentSort);
    renderPlayers(sorted);

    // Attach sort button events
    document.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleSort(btn.dataset.sort));
    });
  } catch (err) {
    container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">⚠️</span>
        Unable to load player statistics. Please check your API key and try again.
      </div>`;
    console.error("Stats Error:", err);
  }
}

document.addEventListener("DOMContentLoaded", initStats);
