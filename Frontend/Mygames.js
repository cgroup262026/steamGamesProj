function protectPage() {
    if (!localStorage.getItem("loggedInUser")) {
        window.location.replace("login.html");
    }
}
protectPage();
window.addEventListener('pageshow', function (event) { protectPage(); });

// שליפת ה-ID של המשתמש המחובר
function getLoggedInUserId() {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) return null;
    const user = JSON.parse(userJson);
    return user.id || user.Id;
}

GetMyGames();

$(document).ready(() => {
    $("#my-games-container").on("click", ".btn-remove", function () {
        const gameId = $(this).data("game-id");
        if (confirm("Are you sure you want to remove this game from your library?")) {
            RemoveGame(gameId);
        }
    });

    $("#gameSubstring").on("keypress", function (e) {
        if (e.which === 13) { FilterGames(); }
    });
});

// שליפת המשחקים *של המשתמש בלבד* (Endpoint חדש)
function GetMyGames() {
    const userId = getLoggedInUserId();
    if (!userId) return;

    let api = `${SERVER_URL}/Users/${userId}/Games`;
    ajaxCall("GET", api, null, successMyGames, errorMyGames);
}

function successMyGames(gamesList) {
    let mappedGames = gamesList.map(mapServerGameToClient);
    renderMyGames(mappedGames);
}

function errorMyGames(err) {
    console.error("Error fetching user games:", err);
    renderMyGames([]);
}

// מחיקת המשחק מהספרייה של המשתמש (Endpoint חדש)
function RemoveGame(gameId) {
    const userId = getLoggedInUserId();
    if (!userId) return;

    let api = `${SERVER_URL}/Users/${userId}/Games/${gameId}`;
    ajaxCall("DELETE", api, null,
        function (response) {
            if (response) GetMyGames();
            else alert("Failed to remove game.");
        },
        function (err) { console.error("Error removing game:", err); }
    );
}

function FilterGames() {
    let substring = $("#gameSubstring").val().toLowerCase().trim();

    // אם חיפשו ריק, מביאים את כל המשחקים של היוזר
    if (substring === "") {
        GetMyGames();
        return;
    }

    const userId = getLoggedInUserId();
    if (!userId) return;

    // הניתוב החדש! יושב על Users ולא על Games
    let api = `${SERVER_URL}/Users/${userId}/Games/getByName?name=${substring}`;

    ajaxCall("GET", api, null,
        (gamesList) => { renderMyGames(gamesList.map(mapServerGameToClient)); },
        (FilterError) => { renderMyGames([]); }
    );
}

function renderMyGames(gamesArray) {
    const $container = $("#my-games-container");
    if (!gamesArray || gamesArray.length === 0) {
        $container.html('<div class="empty-state">Your library is empty.</div>');
        return;
    }

    const htmlString = gamesArray.map(game => {
        const removeBtnHtml = `
            <button class="btn-primary btn-remove" data-game-id="${game.id}" 
                    style="background: linear-gradient(45deg, #ff4d4d, #b30000); width: 100%;">
                REMOVE
            </button>
        `;
        return buildSharedGameCard(game, removeBtnHtml);
    }).join('');

    $container.html(htmlString);
}

// פונקציית עזר ליישור השמות מהשרת ללקוח
function mapServerGameToClient(game) {
    return {
        id: game.id || game.Id,
        name: game.name || game.Name,
        steam_url: game.steam_url || game.Steam_url,
        image: game.image || game.Image,
        release_date: game.release_date || game.Release_date,
        review_summary: game.review_summary || game.Review_summary,
        price: game.price || game.Price,
        tags: game.tags || game.Tags || [],
        windows: game.windows !== undefined ? game.windows : game.Windows,
        mac: game.mac !== undefined ? game.mac : game.Mac,
        linux: game.linux !== undefined ? game.linux : game.Linux
    };
}