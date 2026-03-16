// ============================================================
// news.js — Fetches and renders news articles for the Home Page
// ============================================================

/**
 * Show skeleton placeholders while news loads.
 */
function renderNewsSkeleton(container) {
    container.innerHTML = "";
    CONFIG.NEWS_CATEGORIES.forEach((cat) => {
        const section = document.createElement("section");
        section.className = "mb-10 animate-fade-in-up";
        section.innerHTML = `
      <h2 class="text-xl font-bold mb-5 flex items-center gap-2">
        <span>${cat.icon}</span>
        <span class="gradient-text">${cat.label}</span>
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        ${Array(3)
                .fill(0)
                .map(
                    () => `
          <div class="glass-card news-card">
            <div class="skeleton skeleton-img"></div>
            <div class="card-body">
              <div class="skeleton skeleton-text"></div>
              <div class="skeleton skeleton-text"></div>
              <div class="skeleton skeleton-text short"></div>
            </div>
          </div>`
                )
                .join("")}
      </div>
    `;
        container.appendChild(section);
    });
}

/**
 * Fetch news articles for a single category.
 */
async function fetchCategoryNews(category) {
    const url = `${CONFIG.APIS.NEWS_BASE}/search?q=${encodeURIComponent(
        category
    )}&lang=${CONFIG.DEFAULT_LANG}&max=${CONFIG.NEWS_PER_CATEGORY}&apikey=${CONFIG.API_KEYS.NEWS
        }`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`News API error (${response.status})`);
    const data = await response.json();
    return data.articles || [];
}

/**
 * Format a date string nicely.
 */
function formatDate(dateStr) {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    } catch {
        return dateStr;
    }
}

/**
 * Create a single news article card HTML.
 */
function createArticleCard(article, categoryLabel, index) {
    const fallbackImg =
        "https://images.unsplash.com/photo-1504711434969-e33886168d5c?w=400&q=80";
    const imgSrc = article.image || fallbackImg;
    const title = article.title || "No title available";
    const desc = article.description || "No description available.";
    const source = article.source?.name || "Unknown";
    const date = formatDate(article.publishedAt);
    const link = article.url || "#";

    return `
    <article class="glass-card news-card animate-fade-in-up animate-fade-in-up-delay-${index + 1
        }">
      <div class="card-img-wrapper">
        <img src="${imgSrc}" alt="${title}" loading="lazy"
             onerror="this.src='${fallbackImg}'">
        <span class="category-badge">${categoryLabel}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">
          <a href="${link}" target="_blank" rel="noopener noreferrer">${title}</a>
        </h3>
        <p class="card-desc">${desc}</p>
        <div class="card-meta">
          <span class="flex items-center gap-1">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2 2 0 00-2-2h-2"/>
            </svg>
            ${source}
          </span>
          <span class="flex items-center gap-1">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            ${date}
          </span>
        </div>
      </div>
    </article>
  `;
}

/**
 * Render a category section with its articles.
 */
function renderCategorySection(category, articles) {
    const section = document.createElement("section");
    section.className = "mb-10";

    let cardsHtml = "";
    if (articles.length === 0) {
        cardsHtml = `
      <div class="error-message col-span-full">
        <span class="error-icon">📭</span>
        No articles found for this category.
      </div>`;
    } else {
        cardsHtml = articles
            .map((article, i) => createArticleCard(article, category.label, i))
            .join("");
    }

    section.innerHTML = `
    <h2 class="text-xl font-bold mb-5 flex items-center gap-3 gradient-border pb-3">
      <span class="text-2xl">${category.icon}</span>
      <span class="gradient-text">${category.label}</span>
    </h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      ${cardsHtml}
    </div>
  `;
    return section;
}

/**
 * Main initialization — fetch all categories and render.
 */
async function initNews() {
    const container = document.getElementById("news-container");
    if (!container) return;

    renderNewsSkeleton(container);

    try {
        const results = await Promise.allSettled(
            CONFIG.NEWS_CATEGORIES.map((cat) => fetchCategoryNews(cat.key))
        );

        container.innerHTML = "";

        results.forEach((result, index) => {
            const category = CONFIG.NEWS_CATEGORIES[index];
            if (result.status === "fulfilled") {
                container.appendChild(
                    renderCategorySection(category, result.value)
                );
            } else {
                const section = renderCategorySection(category, []);
                section.querySelector(".grid").innerHTML = `
          <div class="error-message col-span-full">
            <span class="error-icon">⚠️</span>
            Failed to load ${category.label} news. Please try again later.
          </div>`;
                container.appendChild(section);
            }
        });
    } catch (err) {
        container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">⚠️</span>
        An unexpected error occurred while loading the news. Please refresh the page.
      </div>`;
        console.error("News Error:", err);
    }
}

// Auto-init when DOM is ready
document.addEventListener("DOMContentLoaded", initNews);
