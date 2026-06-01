// ==========================================
// utility.js - פונקציות ומשתנים גלובליים
// ==========================================

const SERVER_URL = "https://proj.ruppin.ac.il/cgroup26/test2/tar1/api";
function ajaxCall(method, api, data, successCB, errorCB) {
    $.ajax({
        type: method,
        url: api,
        data: data,
        cache: false,
        contentType: "application/json",
        dataType: "json",
        success: successCB,
        error: errorCB
    });
}

// 3. מאגר האייקונים (חוסך המון מקום בקבצי ה-JS האחרים!)
const SVGS = {
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`,
    cart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zM7.42 15h8.13c.66 0 1.25-.38 1.54-.97l3.66-6.66c.15-.27.25-.57.25-.87 0-.83-.67-1.5-1.5-1.5H5.21l-.94-2H1v2h2l3.6 7.59-1.35 2.44C4.52 15.37 5.48 17 7 17h12v-2H7l.42-.75z"/></svg>`,
    steam: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>`,
    windows: `<svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor"><path d="M0 93.7l183.6-25.3v177.4H0V93.7zm203.6-28L448 32v213.6H203.6V65.7zm0 212.3H448V480l-244.4-36.4V278zm-203.6 0h183.6v170L0 418.9V278z"/></svg>`,
    mac: `<svg width="14" height="14" viewBox="0 0 384 512" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>`,
    linux: `<svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor"><path d="M220.8 123.3c1 .5 1.8 1.7 3 1.7 1.1 0 2.8-.4 2.9-1.5.2-1.4-1.9-2.3-3.2-2.9-1.7-.7-3.9-1-5.5-.1-.4.2-.8.7-.6 1.1.3 1.3 2.3 1.1 3.4 1.7zm-21.9 1.7c1.2 0 2-1.2 3-1.7 1.1-.6 3.1-.4 3.5-1.7.2-.4-.2-.9-.6-1.1-1.6-.9-3.8-.6-5.5.1-1.3.6-3.4 1.5-3.2 2.9.1 1 1.8 1.5 2.8 1.5zM440 256c0 30.6-5.5 82-14.8 108.6-21.2 60.5-63.5 100.8-125.7 121.2-20.9 6.8-51 26.2-75.5 26.2-25.4 0-54.8-19.4-75.5-26.2-62.2-20.4-104.5-60.7-125.7-121.2C13.5 338 8 286.6 8 256c0-67.9 20.3-134.4 56.6-189 20.2-30.3 46.5-56.1 76.5-74.8 18.2-11.3 35.8-19 55.4-22.3 12.6-2.1 26.3-4.5 39.5-4.5h3.9c13.2 0 26.9 2.4 39.5 4.5 19.6 3.3 37.2 11 55.4 22.3 30 18.7 56.3 44.5 76.5 74.8 36.3 54.6 56.6 121.1 56.6 189zm-268 83.2c-19.1 20.5-18.4 53.6-18.4 53.6 20.3-3.6 37.1-13.8 45.4-27.1-3-11.6-9.1-24.3-27-26.5zm88 0c-17.9 2.2-24 14.9-27 26.5 8.3 13.3 25.1 23.5 45.4 27.1 0 0 .7-33.1-18.4-53.6zM224 400c-25.3 0-50.6 5.3-71.1 14.5-44.5 20.1-60.6 63.8-60.6 63.8 17.5 11.2 38.6 17.7 61.2 17.7h37.7v-28.5c0-1.8.8-3.4 2.1-4.5l14.4-12.2c10.2-8.6 25.4-8.6 35.6 0l14.4 12.2c1.3 1.1 2.1 2.7 2.1 4.5v28.5h37.7c22.6 0 43.7-6.5 61.2-17.7 0 0-16.1-43.7-60.6-63.8-20.5-9.2-45.8-14.5-71.1-14.5zm82.8-196.4c-8.9-10.4-23.8-18-40.4-21.7-1.3-.3-2.6-.6-4-.8-24.3-4.2-46.7 4.1-56.8 21.2-13.4 22.8-3.3 59.8 22.6 82.5 12.8 11.2 29.8 17.8 48.3 17.8 28.5 0 54.7-16.6 62.7-41.1 6.5-19.7-.7-42.3-12.4-57.9zm-46.1 42.4c-12.8 0-23.2-10.4-23.2-23.2s10.4-23.2 23.2-23.2 23.2 10.4 23.2 23.2-10.4 23.2-23.2 23.2zm-97.7-42.4c-11.7 15.6-18.9 38.2-12.4 57.9 8 24.5 34.2 41.1 62.7 41.1 18.5 0 35.5-6.6 48.3-17.8 25.9-22.7 36-59.7 22.6-82.5-10.1-17.1-32.5-25.4-56.8-21.2-1.4.2-2.7.5-4 .8-16.6 3.7-31.5 11.3-40.4 21.7zm46.1 42.4c-12.8 0-23.2-10.4-23.2-23.2s10.4-23.2 23.2-23.2 23.2 10.4 23.2 23.2-10.4 23.2-23.2 23.2z"/></svg>`,
    trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`
};

// 4. פונקציית שלד לבניית הכרטיסיות (מקבלת את המשחק ואת ה-HTML של הכפתורים שרוצים)
function buildSharedGameCard(game, customButtonsHtml) {
    // משיכת נתונים חכמה - תופסת גם אותיות קטנות (JSON) וגם גדולות (C#)
    const gameId = game.id || game.Id;
    const gameName = game.name || game.Name;
    const gameImage = game.image || game.Image;
    const gamePrice = game.price !== undefined ? game.price : game.Price;
    const gameReleaseDate = game.release_date || game.Release_date || game.releaseDate || 'N/A';
    const gameReviewSummary = game.review_summary || game.Review_summary || game.reviewSummary || 'N/A';
    const gameTags = game.tags || game.Tags || [];

    const isWindows = game.windows !== undefined ? game.windows : game.Windows;
    const isMac = game.mac !== undefined ? game.mac : game.Mac;
    const isLinux = game.linux !== undefined ? game.linux : game.Linux;

    // משיכת תגים
    const displayTags = Array.isArray(gameTags) ? gameTags.slice(0, 3) : [];
    const tagsHtml = displayTags.map(tag => `<span class="tag">${tag}</span>`).join('');

    // מערכות הפעלה
    const platformsArray = [
        isWindows && `<span class="os-icon" title="Windows">${SVGS.windows}</span>`,
        isMac && `<span class="os-icon" title="Mac">${SVGS.mac}</span>`,
        isLinux && `<span class="os-icon" title="Linux">${SVGS.linux}</span>`
    ].filter(Boolean);

    const platformsOverlayHtml = platformsArray.length > 0
        ? `<div class="platform-overlay">${platformsArray.join('')}</div>`
        : '';

    // מחיר
    const isFree = gamePrice === 0;
    const priceDisplay = isFree ? "FREE" : `$${parseFloat(gamePrice).toFixed(2)}`;
    const priceClass = isFree ? "price-free" : "price-paid";

    // הרינדור עצמו
    return `
        <div class="game-card" id="${gameId}">
            <div class="card-image-wrapper">
                <div class="game-id-badge">ID: ${gameId}</div>
                <img src="${gameImage}" alt="${gameName}" loading="lazy">
                ${platformsOverlayHtml}
            </div>
            <div class="game-content">
                <div class="game-header">
                    <h3 class="game-title" title="${gameName}">${gameName}</h3>
                    <span class="release-date">Released: ${gameReleaseDate}</span>
                </div>
                <div class="review-wrapper">
                    <span class="review-badge">${SVGS.star} ${gameReviewSummary}</span>
                </div>
                <div class="game-tags">${tagsHtml}</div>
                <div class="game-footer">
                    <div class="price-tag ${priceClass}">${priceDisplay}</div>
                    
                    <div class="action-buttons" style="width: 100%;">
                        ${customButtonsHtml}
                    </div>
                </div>
            </div>
        </div>
    `;
}