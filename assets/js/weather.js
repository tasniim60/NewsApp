// ============================================================
// weather.js — Weather widget using Geolocation + OpenWeatherMap
// ============================================================

/**
 * Show loading state in the weather widget.
 */
function showWeatherLoading(container) {
    container.innerHTML = `
    <div class="loading-container">
      <div class="spinner"></div>
      <span>Detecting your location…</span>
    </div>
  `;
}

/**
 * Render weather data into the widget.
 */
function renderWeather(container, data) {
    const temp = Math.round(data.main.temp);
    const feelsLike = Math.round(data.main.feels_like);
    const condition = data.weather[0].description;
    const iconCode = data.weather[0].icon;
    const city = data.name;
    const country = data.sys.country;
    const humidity = data.main.humidity;
    const wind = (data.wind.speed * 3.6).toFixed(1); // m/s → km/h

    container.innerHTML = `
    <div class="flex flex-col gap-3">
      <!-- City & Condition -->
      <div class="flex items-center justify-between">
        <div>
          <p class="weather-city">${city}, ${country}</p>
          <p class="weather-condition">${condition}</p>
        </div>
        <img class="weather-icon"
             src="${CONFIG.APIS.WEATHER_ICON}/${iconCode}@2x.png"
             alt="${condition}">
      </div>

      <!-- Temperature -->
      <div class="weather-main">
        <span class="weather-temp gradient-text">${temp}°</span>
        <div class="flex flex-col text-sm" style="color: var(--text-secondary);">
          <span>Feels like ${feelsLike}°C</span>
        </div>
      </div>

      <!-- Details Row -->
      <div class="flex gap-4 mt-1">
        <div class="flex items-center gap-1.5 text-xs" style="color: var(--text-muted);">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
          </svg>
          ${humidity}% humidity
        </div>
        <div class="flex items-center gap-1.5 text-xs" style="color: var(--text-muted);">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"/>
          </svg>
          ${wind} km/h
        </div>
      </div>
    </div>
  `;
}

/**
 * Fetch weather by coordinates.
 */
async function fetchWeatherByCoords(lat, lon) {
    const url = `${CONFIG.APIS.WEATHER_BASE}/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEYS.WEATHER}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Weather API error (${response.status})`);
    return await response.json();
}

/**
 * Get user's current position via Geolocation API.
 */
function getUserPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported by your browser."));
            return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000, // cache for 5 min
        });
    });
}

/**
 * Main initialization for the weather widget.
 */
async function initWeather() {
    const container = document.getElementById("weather-widget");
    if (!container) return;

    showWeatherLoading(container);

    try {
        const position = await getUserPosition();
        const { latitude, longitude } = position.coords;
        const data = await fetchWeatherByCoords(latitude, longitude);
        renderWeather(container, data);
    } catch (err) {
        let msg = "Unable to load weather data.";
        if (err.code === 1) msg = "Location access denied. Please enable location permissions.";
        else if (err.code === 2) msg = "Location unavailable. Please try again.";
        else if (err.code === 3) msg = "Location request timed out.";

        container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">🌧️</span>
        ${msg}
      </div>
    `;
        console.error("Weather Error:", err);
    }
}

document.addEventListener("DOMContentLoaded", initWeather);
