// ============================================================
// exchange.js — Exchange rates widget + Currency converter
// ============================================================

/**
 * Show loading state.
 */
function showExchangeLoading(container) {
    container.innerHTML = `
    <div class="loading-container" style="padding: 20px;">
      <div class="spinner"></div>
      <span>Loading rates…</span>
    </div>
  `;
}

/**
 * Fetch exchange rates with USD as the base currency.
 */
async function fetchRates() {
    const url = `${CONFIG.APIS.EXCHANGE_BASE}/${CONFIG.API_KEYS.EXCHANGE}/latest/USD`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Exchange API error (${response.status})`);
    const data = await response.json();
    if (data.result !== "success") throw new Error("Exchange API returned an error.");
    return data.conversion_rates;
}

/**
 * Render the exchange rates widget + converter.
 */
function renderExchangeWidget(container, rates) {
    // USD to EGP
    const usdToEgp = rates.EGP ? rates.EGP.toFixed(2) : "N/A";

    // SAR to EGP: since base is USD, SAR_to_EGP = EGP_rate / SAR_rate
    let sarToEgp = "N/A";
    if (rates.EGP && rates.SAR) {
        sarToEgp = (rates.EGP / rates.SAR).toFixed(2);
    }

    container.innerHTML = `
    <!-- Rates Display -->
    <div class="mb-2">
      <div class="rate-row">
        <span class="rate-label">🇺🇸 USD → EGP 🇪🇬</span>
        <span class="rate-value">${usdToEgp}</span>
      </div>
      <div class="rate-row">
        <span class="rate-label">🇸🇦 SAR → EGP 🇪🇬</span>
        <span class="rate-value">${sarToEgp}</span>
      </div>
    </div>

    <!-- Currency Converter -->
    <div class="converter-section">
      <p class="text-xs font-semibold uppercase tracking-wider mb-3" style="color: var(--text-muted);">
        💱 Currency Converter
      </p>

      <div class="flex flex-col gap-2.5">
        <!-- Amount Input -->
        <input type="number" id="converter-amount" class="converter-input"
               placeholder="Enter amount" min="0" step="0.01" value="1">

        <!-- From Currency -->
        <select id="converter-from" class="converter-select">
          <option value="USD">🇺🇸 USD — US Dollar</option>
          <option value="EUR">🇪🇺 EUR — Euro</option>
          <option value="GBP">🇬🇧 GBP — British Pound</option>
          <option value="SAR">🇸🇦 SAR — Saudi Riyal</option>
          <option value="EGP">🇪🇬 EGP — Egyptian Pound</option>
          <option value="AED">🇦🇪 AED — Emirati Dirham</option>
          <option value="JPY">🇯🇵 JPY — Japanese Yen</option>
          <option value="CNY">🇨🇳 CNY — Chinese Yuan</option>
        </select>

        <!-- To Currency -->
        <select id="converter-to" class="converter-select">
          <option value="EGP">🇪🇬 EGP — Egyptian Pound</option>
          <option value="USD">🇺🇸 USD — US Dollar</option>
          <option value="EUR">🇪🇺 EUR — Euro</option>
          <option value="GBP">🇬🇧 GBP — British Pound</option>
          <option value="SAR">🇸🇦 SAR — Saudi Riyal</option>
          <option value="AED">🇦🇪 AED — Emirati Dirham</option>
          <option value="JPY">🇯🇵 JPY — Japanese Yen</option>
          <option value="CNY">🇨🇳 CNY — Chinese Yuan</option>
        </select>

        <!-- Convert Button -->
        <button id="convert-btn" class="convert-btn">
          Convert
        </button>

        <!-- Result -->
        <div id="converter-result" class="converter-result" style="display: none;"></div>
      </div>
    </div>
  `;

    // Attach converter event
    document.getElementById("convert-btn").addEventListener("click", handleConvert);
    document.getElementById("converter-amount").addEventListener("keyup", (e) => {
        if (e.key === "Enter") handleConvert();
    });
}

/**
 * Handle currency conversion.
 */
async function handleConvert() {
    const amount = parseFloat(document.getElementById("converter-amount").value);
    const from = document.getElementById("converter-from").value;
    const to = document.getElementById("converter-to").value;
    const resultEl = document.getElementById("converter-result");
    const btn = document.getElementById("convert-btn");

    if (isNaN(amount) || amount <= 0) {
        resultEl.style.display = "block";
        resultEl.textContent = "Please enter a valid amount.";
        resultEl.style.color = "#fca5a5";
        return;
    }

    btn.disabled = true;
    btn.textContent = "Converting…";
    resultEl.style.display = "block";
    resultEl.innerHTML = '<div class="spinner spinner-sm" style="margin: 0 auto;"></div>';
    resultEl.style.color = "";

    try {
        const url = `${CONFIG.APIS.EXCHANGE_BASE}/${CONFIG.API_KEYS.EXCHANGE}/pair/${from}/${to}/${amount}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Conversion failed");
        const data = await response.json();

        if (data.result === "success") {
            const converted = data.conversion_result.toFixed(2);
            const rate = data.conversion_rate.toFixed(4);
            resultEl.innerHTML = `
        <div class="text-lg font-extrabold gradient-text">${amount} ${from} = ${converted} ${to}</div>
        <div class="text-xs mt-1" style="color: var(--text-muted);">Rate: 1 ${from} = ${rate} ${to}</div>
      `;
        } else {
            throw new Error("Invalid response");
        }
    } catch (err) {
        resultEl.textContent = "Conversion failed. Please try again.";
        resultEl.style.color = "#fca5a5";
        console.error("Conversion Error:", err);
    } finally {
        btn.disabled = false;
        btn.textContent = "Convert";
    }
}

/**
 * Main initialization.
 */
async function initExchange() {
    const container = document.getElementById("exchange-widget");
    if (!container) return;

    showExchangeLoading(container);

    try {
        const rates = await fetchRates();
        renderExchangeWidget(container, rates);
    } catch (err) {
        container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">💰</span>
        Unable to load exchange rates. Please try again later.
      </div>
    `;
        console.error("Exchange Error:", err);
    }
}

document.addEventListener("DOMContentLoaded", initExchange);
