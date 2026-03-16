// ============================================================
// table.js — League Standings table (AllSportsAPI)
// ============================================================

/**
 * Show skeleton loader for the standings table.
 */
function showTableSkeleton(container) {
  const rows = Array(12)
    .fill(0)
    .map(
      () => `
    <tr>
      <td><div class="skeleton" style="width:24px;height:14px;margin:0 auto;"></div></td>
      <td><div class="skeleton skeleton-circle" style="width:28px;height:28px;"></div></td>
      <td><div class="skeleton skeleton-text" style="width:120px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:30px;"></div></td>
      <td><div class="skeleton skeleton-text short" style="width:36px;"></div></td>
    </tr>`
    )
    .join("");

  container.innerHTML = `
    <div class="overflow-x-auto">
      <table class="standings-table">
        <thead>
          <tr>
            <th>#</th><th>Logo</th><th>Team</th><th>P</th><th>W</th>
            <th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

/**
 * Fetch standings from AllSportsAPI.
 */
async function fetchStandings() {
  const url = `${CONFIG.APIS.SPORTS_BASE}/?met=Standings&leagueId=${CONFIG.LEAGUE_ID}&APIkey=${CONFIG.API_KEYS.SPORTS}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sports API error (${response.status})`);
  const data = await response.json();

  if (data.success === 1 && data.result) {
    // The API returns result as an object with a "total" key: { total: [...] }
    // Or sometimes as an array of objects
    if (data.result.total && Array.isArray(data.result.total)) {
      return data.result.total;
    }
    if (Array.isArray(data.result)) {
      // Flatten if it's an array of groups
      let standings = [];
      data.result.forEach((group) => {
        if (Array.isArray(group)) {
          standings = standings.concat(group);
        } else if (group.total && Array.isArray(group.total)) {
          standings = standings.concat(group.total);
        } else {
          standings.push(group);
        }
      });
      return standings;
    }
    return [];
  }
  return [];
}

/**
 * Render the standings table.
 */
function renderStandings(container, standings) {
  if (standings.length === 0) {
    container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">📊</span>
        No standings data available for this league.
      </div>`;
    return;
  }

  const fallbackLogo =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";

  const totalTeams = standings.length;

  const rows = standings
    .map((team, index) => {
      const rank = index + 1;
      const logo = team.team_logo || fallbackLogo;
      const name = team.standing_team || "Unknown";
      const played = team.standing_P || team.standing_played || "0";
      const wins = team.standing_W || team.standing_win || "0";
      const draws = team.standing_D || team.standing_draw || "0";
      const losses = team.standing_L || team.standing_loss || "0";
      const gf = team.standing_F || team.standing_GF || "0";
      const ga = team.standing_A || team.standing_GA || "0";
      const gd = team.standing_GD || (parseInt(gf) - parseInt(ga)) || "0";
      const pts = team.standing_PTS || team.standing_pts || "0";

      // Rank color classes
      let rankClass = "rank";
      if (rank <= 4) rankClass += " top";
      else if (rank > totalTeams - 3) rankClass += " bottom";

      return `
        <tr class="animate-fade-in-up" style="animation-delay: ${index * 0.03}s;">
          <td class="${rankClass}">${rank}</td>
          <td>
            <img src="${logo}" alt="${name}" style="width:28px;height:28px;object-fit:contain;"
                 onerror="this.src='${fallbackLogo}'" loading="lazy">
          </td>
          <td>
            <span class="font-semibold">${name}</span>
          </td>
          <td>${played}</td>
          <td class="font-semibold" style="color: var(--success);">${wins}</td>
          <td>${draws}</td>
          <td class="font-semibold" style="color: var(--danger);">${losses}</td>
          <td>${gf}</td>
          <td>${ga}</td>
          <td class="font-semibold">${gd > 0 ? "+" + gd : gd}</td>
          <td class="points">${pts}</td>
        </tr>`;
    })
    .join("");

  container.innerHTML = `
    <div class="overflow-x-auto rounded-2xl" style="border: 1px solid var(--border-color);">
      <table class="standings-table">
        <thead>
          <tr>
            <th style="text-align:center;">#</th>
            <th>Logo</th>
            <th>Team</th>
            <th>P</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>GF</th>
            <th>GA</th>
            <th>GD</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>

    <!-- Legend -->
    <div class="flex flex-wrap gap-4 mt-4 text-xs" style="color: var(--text-muted);">
      <div class="flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background: var(--success);"></span>
        Champions League / Promotion
      </div>
      <div class="flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background: var(--danger);"></span>
        Relegation
      </div>
    </div>
  `;
}

/**
 * Main initialization.
 */
async function initStandings() {
  const container = document.getElementById("standings-container");
  if (!container) return;

  showTableSkeleton(container);

  // Set league name
  const leagueTitle = document.getElementById("league-title");
  if (leagueTitle) leagueTitle.textContent = CONFIG.LEAGUE_NAME;

  try {
    const standings = await fetchStandings();
    renderStandings(container, standings);
  } catch (err) {
    container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">⚠️</span>
        Unable to load standings. Please check your API key and try again.
      </div>`;
    console.error("Standings Error:", err);
  }
}

document.addEventListener("DOMContentLoaded", initStandings);
