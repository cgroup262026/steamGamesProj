let globalGamesList = [];
let currentFilter = 'all';
let isTableView = false;       // מנהל את מצב התצוגה
let dataTableInstance = null;  // שומר את האובייקט של הטבלה
let selectedTagsArray = []; // שומר את התגיות לחיפוש מרובה

// ==========================================
// 1. פונקציה לבדיקת מצב התחברות (לשימוש חוזר)
// ==========================================
function checkLoginState() {
    const userJson = localStorage.getItem("loggedInUser");

    if (userJson) {
        // המשתמש מחובר
        const user = JSON.parse(userJson);
        const userName = user.Name || user.name || "User";

        $("#greetingMessage").text(`Welcome, ${userName}!`);
        $("#logoutBtn").show();
        $("#editProfileBtn").show();
    } else {
        // המשתמש הוא אורח (לא מחובר)
        $("#greetingMessage").text("Welcome, Guest!");
        $("#logoutBtn").hide();
    }
}

// מאזין לאירוע חזרה אחורה בדפדפן (BFCache)
window.addEventListener('pageshow', function (event) {
    checkLoginState();
});

$(document).ready(() => {

    // קריאה לפונקציה מיד בטעינת העמוד
    checkLoginState();

    // פונקציית התנתקות
    $("#logoutBtn").on("click", function () {
        localStorage.removeItem("loggedInUser");
        // שימוש ב-replace מונע שמירה של הדף בהיסטוריית הגלישה
        window.location.replace("login.html");
    });

    // ==========================================
    // 2. שאר הקוד הקיים שלך לכפתורים וטעינת משחקים
    // ==========================================
    $("#btn-load-games").on("click", function () {
        GetGames();
        $("#load-section").slideUp(300);
    });

    // החלפת תצוגה בין כרטיסיות לטבלה
    $("#toggleViewBtn").on("click", function () {
        isTableView = !isTableView;

        if (isTableView) {
            $(this).text("Cards View");
            $("#games-container").hide();
            $("#table-wrapper").fadeIn(300);
        } else {
            $(this).text("Table View");
            $("#table-wrapper").hide();
            $("#games-container").fadeIn(300);
        }

        applyFiltersAndRender();
    });

    // תפיסת שינוי מחיר מתוך ה-input בטבלה ושמירה ב-DB
    $("#gamesTable").on("change", ".edit-price-input", function () {
        let gameId = $(this).data("game-id");
        let newPrice = parseFloat($(this).val());

        // 1. מוצאים את המשחק המלא מתוך הרשימה הגלובלית שלנו
        let gameToUpdate = globalGamesList.find(g => (g.id || g.Id) === gameId);

        if (gameToUpdate) {
            // 2. מעדכנים את המחיר באובייקט
            gameToUpdate.Price = newPrice;
            gameToUpdate.price = newPrice;

            // 3. שולחים את האובייקט המעודכן לשרת (בהנחה שזה הראוט שלך לעדכון משחק)
            let api = `${SERVER_URL}/Games/${gameId}`;

            ajaxCall("PUT", api, JSON.stringify(gameToUpdate),
                function (response) {
                    // אפשר להשאיר ריק או לשים הודעת הצלחה קטנה (toast)
                    console.log(`Price for game ${gameId} updated successfully to $${newPrice}`);
                },
                function (err) {
                    console.error("Failed to update price:", err);
                    alert("Error updating price. Please try again.");
                }
            );
        }
    });

    // ==========================================
    // 3. לוגיקת תגיות (חיבור לקונטרולר המעודכן)
    // ==========================================

    // קריאה לשרת בטעינת העמוד כדי להביא את כל התגיות ל-DataList
    // תוקן לראוט החדש: GetAllTags
    let tagsApiUrl = `${SERVER_URL}/Games/GetAllTags`;
    ajaxCall("GET", tagsApiUrl, "",
        function (tags) {
            const datalist = $("#allTagsList");
            tags.forEach(tag => {
                datalist.append(`<option value="${tag}">`);
            });
        },
        function (err) { console.error("Failed to load tags", err); }
    );

    // הוספת תגית למערך כשהמשתמש לוחץ Add Tag
    $("#addTagBtn").on("click", function () {
        let selectedTag = $("#tagInput").val().trim();

        // בודקים שהתגית לא ריקה ושהיא לא נבחרה כבר
        if (selectedTag && !selectedTagsArray.includes(selectedTag)) {
            selectedTagsArray.push(selectedTag);

            // ציור התגית על המסך כ"באדג'"
            $("#selectedTagsDisplay").append(`
                <span class="tag-badge" style="background: #00ffcc; color: black; padding: 5px 12px; border-radius: 15px; font-weight: bold;">
                    ${selectedTag}
                </span>
            `);
        }
        $("#tagInput").val(""); // ניקוי שורת החיפוש לקראת התגית הבאה
    });

    // ניקוי בחירת התגיות
    $("#clearTagsBtn").on("click", function () {
        selectedTagsArray = [];
        $("#selectedTagsDisplay").empty();
        GetGames(); // מחזיר את המסך למצב של "כל המשחקים"
    });

    // שליחת מערך התגיות לשרת לסינון משחקים
    $("#searchTagsBtn").on("click", function () {
        if (selectedTagsArray.length === 0) {
            alert("Please add at least one tag first!");
            return;
        }

        // 1. הופכים את המערך למחרוזת של פסיקים ("tag1,tag2")
        let tagsQueryString = selectedTagsArray.join(',');

        // 2. תוקן לראוט החדש ולצורת ה-[FromQuery]
        let searchApiUrl = `${SERVER_URL}/Games/GetByTags?tags=${tagsQueryString}`;

        // 3. שינוי מ-POST ל-GET
        ajaxCall("GET", searchApiUrl, "",
            function (filteredGames) {
                // מעדכנים את הרשימה הגלובלית ומציירים מחדש 
                globalGamesList = filteredGames;
                applyFiltersAndRender();
            },
            function (err) {
                console.error("Error fetching games by tags", err);
                alert("Could not fetch games by these tags.");
            }
        );
    });

    // ==========================================
    // 4. סינונים ופעולות נוספות (ללא שינוי)
    // ==========================================
    $(".filter-btn").on("click", function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");

        currentFilter = $(this).data("platform");

        // Run the filter and render
        applyFiltersAndRender();
    });

    $("#sort-select").on("change", function () {
        applyFiltersAndRender();
    });

    $("#games-container").on("click", ".btn-add-to-cart", function () {
        let clickedGameId = $(this).data("game-id");
        addToCart(clickedGameId);
    });

    // === לוגיקת פופ-אפ עריכת פרופיל ===
    const profileModal = document.getElementById("profileModal");

    // פתיחת הפופ-אפ
    $("#editProfileBtn").on("click", function () {
        const user = JSON.parse(localStorage.getItem("loggedInUser"));
        $("#editUserName").val(user.Name || user.name); // מילוי השם הנוכחי
        $("#editUserPassword").val(""); // סיסמה ריקה
        profileModal.showModal();
    });

    // סגירת הפופ-אפ
    $("#closeProfileBtn").on("click", function () {
        profileModal.close();
    });

    // שמירת שינויים (PUT לשרת)
    $("#saveProfileBtn").on("click", function () {
        const user = JSON.parse(localStorage.getItem("loggedInUser"));
        const userId = user.id || user.Id;
        const newName = $("#editUserName").val().trim();
        const newPassword = $("#editUserPassword").val().trim();

        if (!newName || !newPassword) {
            alert("Please fill in both name and password.");
            return;
        }

        const updatedUser = {
            Id: userId,
            Name: newName,
            Password: newPassword,
            Email: user.Email || user.email // שולחים גם את המייל הקיים כדי שלא יידרס
        };

        // הנתיב ל-PUT בקונטרולר שלך
        let api = `${SERVER_URL}/Users/${userId}`;

        ajaxCall("PUT", api, JSON.stringify(updatedUser),
            function (response) {
                // קוד בתוך ה-AJAX של שמירת העדכון:
                alert("Profile updated successfully!");

                // עדכון ה-localStorage עם השם החדש והסיסמה המוסווית
                user.name = newName;
                user.password = btoa(newPassword); // <--- כאן עושים את ההסוואה

                delete user.Name;
                delete user.Password;
                localStorage.setItem("loggedInUser", JSON.stringify(user));

                checkLoginState(); // ריענון הברכה למעלה
                profileModal.close();
            },
            function (err) {
                console.error(err);
                alert("Failed to update profile.");
            }
        );
    });
    // === לוגיקת המלצת משחקים ===
    const recModal = document.getElementById("recommendationModal");

    $("#btn-recommend").on("click", function () {
        const userJson = localStorage.getItem("loggedInUser");
        if (!userJson) {
            alert("You must be logged in to get a recommendation.");
            return;
        }

        const user = JSON.parse(userJson);
        const userId = user.id || user.Id;

        // הראוט שהכנת מראש בקונטרולר
        let api = `${SERVER_URL}/Games/GetRecommendations/${userId}`;

        ajaxCall("GET", api, "",
            function (recommendedGame) {
                // השרת אמור להחזיר משחק בודד או רשימה. אם זו רשימה ניקח את הראשון.
                let game = Array.isArray(recommendedGame) ? recommendedGame[0] : recommendedGame;

                if (!game) {
                    alert("Add some games to your library first so we can learn your taste!");
                    return;
                }

                // בניית התצוגה של המשחק המומלץ בפופ-אפ
                let score = parseFloat(game.review_summary || game.Review_summary) || 0;
                let recHtml = `
                    <img src="${game.image || game.Image}" style="width: 100%; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 0 10px #ff3366;">
                    <h3 style="margin-bottom: 5px;">${game.name || game.Name}</h3>
                    <p style="margin: 5px 0;"><strong>Release:</strong> ${game.release_date || game.Release_date}</p>
                    <p style="margin: 5px 0; color: #00ffcc;"><strong>Score:</strong> ${score}%</p>
                    <p style="margin: 5px 0; font-size: 1.2em;"><strong>Price:</strong> $${game.price || game.Price}</p>
                `;

                $("#recGameDetails").html(recHtml);
                recModal.showModal(); // פתיחת הפופ-אפ
            },
            function (err) {
                console.error("Error getting recommendation:", err);
                alert("We couldn't generate a recommendation right now. Check if you have games in your library.");
            }
        );
    });

    // סגירת פופ-אפ ההמלצה
    $("#closeRecBtn").on("click", function () {
        recModal.close();
    });
});

function successCB(games) {
    globalGamesList = games;
    console.log(games[0]);
    applyFiltersAndRender();
}

function errorCB(err) {
    console.log(err);
}

function GetGames() {
    // קריאה לשרת C# שלך (בהתחלה ללוקאל-הוסט כדי לבדוק, ובסוף לשרת האמיתי)
    let api_url = `${SERVER_URL}/Games`;
    ajaxCall("GET", api_url, "", successCB, errorCB);
}

function applyFiltersAndRender() {
    // יוצרים עותק של הרשימה כדי לא לדרוס את הנתונים המקוריים
    let gamesToRender = [...globalGamesList];

    if (Array.isArray(gamesToRender) && gamesToRender.length > 0) {

        // 1. לוגיקת הסינון לפי מערכות הפעלה
        if (currentFilter !== 'all') {
            gamesToRender = gamesToRender.filter(game => {
                if (currentFilter === 'windows') return game.windows === true || game.Windows === true;
                if (currentFilter === 'mac') return game.mac === true || game.Mac === true;
                if (currentFilter === 'linux') return game.linux === true || game.Linux === true;
                return true;
            });
        }

        // 2. לוגיקת המיון (מחיר, דירוג)
        let currentSort = $("#sort-select").val();

        if (currentSort === 'price-asc') {
            gamesToRender.sort((a, b) => (parseFloat(a.price || a.Price) || 0) - (parseFloat(b.price || b.Price) || 0));
        }
        else if (currentSort === 'price-desc') {
            gamesToRender.sort((a, b) => (parseFloat(b.price || b.Price) || 0) - (parseFloat(a.price || a.Price) || 0));
        }
        else if (currentSort === 'best') {
            gamesToRender.sort((a, b) => {
                let scoreA = parseFloat(a.review_summary || a.Review_summary) || 0;
                let scoreB = parseFloat(b.review_summary || b.Review_summary) || 0;
                return scoreB - scoreA;
            });
        }
    }

    // אם המשתמש בחר בתצוגת טבלה נצייר אותה, אחרת נצייר כרטיסיות
    if (isTableView) {
        renderTable(gamesToRender);
    } else {
        renderGames(gamesToRender);
    }
}

function addToCart(gameId) {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) {
        alert("You must be logged in to add games to your cart.");
        window.location.href = "login.html";
        return;
    }

    const user = JSON.parse(userJson);

    // וידוא מוחלט שהמזהים הם מספרים ולא מחרוזות
    const userId = parseInt(user.id || user.Id);
    const parsedGameId = parseInt(gameId);

    // שליפת התגיות מהמשחק שנבחר
    let selectedGame = globalGamesList.find(g => g.id === parsedGameId || g.Id === parsedGameId);
    let gameTags = selectedGame ? (selectedGame.tags || selectedGame.Tags || []) : [];

    let connectionData = {
        UserId: userId,
        GameId: parsedGameId,
        Tags: gameTags
    };

    let api = `${SERVER_URL}/Users/AddGame`;

    ajaxCall("POST", api, JSON.stringify(connectionData),
        function (response) {
            alert(`Game added successfully to your collection!`);
        },
        function (err) {
            console.error("Error:", err);
            // טיפול חכם בשגיאת 400 (המשחק כבר קיים או שגיאת נתונים)
            if (err.status === 400) {
                alert("Could not add game. It might already exist in your library.");
            } else {
                alert("Something went wrong. Could not add the game.");
            }
        }
    );
}

/**
 * Renders the game cards into the designated DOM container.
 * @param {Array} gamesArray - The array of game objects to render.
 */
function renderGames(gamesArray) {
    const $container = $("#games-container");

    if (!Array.isArray(gamesArray) || gamesArray.length === 0) {
        $container.html('<div class="empty-state">No games found.</div>');
        return;
    }

    const htmlString = gamesArray.map(createGameCardHtml).join('');

    $container.html(htmlString);
}

function createGameCardHtml(game) {
    // תשתמש ב-game.steam_url ולא ב-game.steamUrl
    let customButtonsHtml = `
        <button class="btn-primary btn-add-to-cart" data-game-id="${game.id}" ...>
            ${SVGS.cart} ADD
        </button>
        <a href="${game.steam_url}" target="_blank" ...>
            ${SVGS.steam}
        </a>
    `;
    return buildSharedGameCard(game, customButtonsHtml);
}

function renderTable(gamesArray) {
    if (dataTableInstance) {
        dataTableInstance.destroy();
    }

    const tbody = $("#gamesTable tbody");
    tbody.empty();

    gamesArray.forEach(game => {
        let score = parseFloat(game.review_summary || game.Review_summary) || 0;
        let hue = (score / 100) * 120;
        let bgColor = `hsla(${hue}, 70%, 25%, 0.8)`;

        // שים לב לעמודת ה-Price שהוספנו לה data-sort כדי שהטבלה תדע למיין אותה בעצמה!
        let tr = `<tr style="background-color: ${bgColor};">
            <td><img src="${game.image || game.Image}" style="width: 60px; border-radius: 4px;"></td>
            <td style="font-weight: bold;">${game.name || game.Name}</td>
            <td>${game.release_date || game.Release_date}</td>
            <td style="font-weight: bold;">${score}%</td>
            <td data-sort="${game.price || game.Price}">
                <input type="number" class="edit-price-input" data-game-id="${game.id || game.Id}" value="${game.price || game.Price}" style="width: 70px; padding: 4px; background: #16213e; color: white; border: 1px solid #00ffcc; border-radius: 4px;">
            </td>
            <td>
                <button class="btn-primary btn-add-to-cart" data-game-id="${game.id || game.Id}" style="padding: 5px 10px; font-size: 12px;">Add</button>
            </td>
        </tr>`;
        tbody.append(tr);
    });

    dataTableInstance = $('#gamesTable').DataTable({
        "paging": true,
        "searching": true,
        "ordering": true,
        "order": [], // <--- פקודת הקסם שמונעת מהטבלה לדרוס את המיון שעשינו ב-Dropdown!
        "info": false,
        "lengthChange": false
    });
}