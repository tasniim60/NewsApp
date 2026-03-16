// ============================================================
// config.js — Central configuration for all API keys & settings
// Replace the placeholder values below with your own free-tier keys.
// ============================================================

const CONFIG = {
  // ── API Keys ──────────────────────────────────────────────
  API_KEYS: {
    WEATHER: "36511d0531eaf9ea0b0a647b7fb38b47",      // https://openweathermap.org
    NEWS: "1206f8c11200ca00e9f0d5f4dbe7061d",    // https://gnews.io
    SPORTS: "141cb7621b99895ce598769df35858be291f9f3f517512d7894d7dbfb5cbdd41",             // https://allsportsapi.com
    EXCHANGE: "1d06062c9650a8b86b58d3f7",        // https://exchangerate-api.com
  },

  // ── API Base URLs ─────────────────────────────────────────
  APIS: {
    WEATHER_BASE: "https://api.openweathermap.org/data/2.5",
    WEATHER_ICON: "https://openweathermap.org/img/wn",
    NEWS_BASE: "https://gnews.io/api/v4",
    SPORTS_BASE: "https://apiv2.allsportsapi.com/football",
    EXCHANGE_BASE: "https://v6.exchangerate-api.com/v6",
  },

  // ── Sports Settings ───────────────────────────────────────
  LEAGUE_ID: 152,            // English Premier League (change as needed)
  LEAGUE_NAME: "Premier League",

  // ── News Categories for Home Page ─────────────────────────
  NEWS_CATEGORIES: [
    { key: "politics", label: "Politics", icon: "🏛️" },
    { key: "economy", label: "Economy", icon: "📈" },
    { key: "entertainment", label: "Entertainment", icon: "🎬" },
  ],

  // ── General ───────────────────────────────────────────────
  DEFAULT_LANG: "en",
  NEWS_PER_CATEGORY: 3,
};
