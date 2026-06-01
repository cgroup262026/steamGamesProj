let isEditMode = false;
let allExistingGames = [];

$(document).ready(function () {

    // 1. טעינת המשחקים מהשרת (My Games) כדי שנדע מה קיים לעריכה
    ajaxCall("GET", SERVER_URL + "/Games", null,
        (games) => {
            allExistingGames = games;
            console.log("Games loaded for validation:", allExistingGames);
        },
        (err) => { console.error("Could not load games.", err); }
    );

    // 2. זיהוי ID על אירוע 'blur' (כשהמשתמש יוצא מהשדה)
    $("#gId").on("blur", function () {
        let currentId = $(this).val().trim();

        if (!currentId) {
            resetFormToMode(false);
            return;
        }

        // חיפוש המשחק: ממירים הכל ל-String כדי למנוע בעיות של int מול string
        let existingGame = allExistingGames.find(g =>
            String(g.id) === currentId || String(g.Id) === currentId
        );

        if (existingGame) {
            // המשחק נמצא! שואבים את הנתונים
            $("#gName").val(existingGame.name || existingGame.Name);
            $("#gSteamUrl").val(existingGame.steam_url || existingGame.Steam_url);
            $("#gImage").val(existingGame.image || existingGame.Image);
            $("#gRelease").val(existingGame.release_date || existingGame.Release_date);
            $("#gReview").val(existingGame.review_summary || existingGame.Review_summary);
            $("#gPrice").val(existingGame.price || existingGame.Price);

            $("#gWin").prop("checked", existingGame.windows || existingGame.Windows);
            $("#gMac").prop("checked", existingGame.mac || existingGame.Mac);
            $("#gLinux").prop("checked", existingGame.linux || existingGame.Linux);

            let tags = existingGame.tags || existingGame.Tags;
            if (tags) {
                $("#gTags").val(tags);
            }

            // העברה למצב עריכה
            resetFormToMode(true);

            // התראה קטנה וברורה כדי שתדע שהמנגנון עבד!
            $("#formError").css("color", "#66fcf1").text("Game found! Switched to Edit Mode.");
        } else {
            // ה-ID לא נמצא - זה משחק חדש
            resetFormToMode(false);
            $("#formError").text(""); // מנקה הודעות קודמות
        }
    });

    // 3. טיפול בשליחת הטופס (Submit)
    $("#gameForm").on("submit", function (e) {
        e.preventDefault();
        $("#formError").text("");

        let id = parseInt($("#gId").val());
        let name = $("#gName").val().trim();
        let steamUrl = $("#gSteamUrl").val().trim();
        let image = $("#gImage").val().trim();
        let releaseDate = $("#gRelease").val().trim();
        let reviewSummary = $("#gReview").val().trim();
        let price = parseFloat($("#gPrice").val());
        let tags = $("#gTags").val() || [];
        let windows = $("#gWin").is(":checked");
        let mac = $("#gMac").is(":checked");
        let linux = $("#gLinux").is(":checked");

        // ולידציות
        if (id <= 0 || isNaN(id)) {
            showError("ID must be a positive number.");
            return;
        }
        if (price < 0 || price > 100 || isNaN(price)) {
            showError("Price must be between 0 and 100.");
            return;
        }
        if (!steamUrl.startsWith("http")) {
            showError("Steam URL must be a valid link.");
            return;
        }

        // בניית האובייקט
        let gameData = {
            Id: id,
            Name: name,
            Steam_url: steamUrl,
            Image: image,
            Release_date: releaseDate,
            Review_summary: reviewSummary,
            Price: price,
            Tags: tags,
            Windows: windows,
            Mac: mac,
            Linux: linux
        };

        if (isEditMode) {
            // ==========================================
            // עריכה (PUT)
            // ==========================================
            let api = `${SERVER_URL}/Games/${id}`;
            ajaxCall("PUT", api, JSON.stringify(gameData),
                () => { finishSubmit("Game updated successfully!"); },
                submitError
            );
        } else {
            // ==========================================
            // הוספה (POST)
            // ==========================================
            let api = `${SERVER_URL}/Games`;
            ajaxCall("POST", api, JSON.stringify(gameData),
                (res) => {
                    if (res) finishSubmit("New game added successfully!");
                    else showError("Failed to add game. ID or Name might already exist.");
                },
                submitError
            );
        }
    });

    // מחליפה בין תצוגת "הוספה" ל"עריכה"
    function resetFormToMode(isEdit) {
        isEditMode = isEdit;
        const $title = $("#formTitle");
        const $btn = $("#submitBtn");

        if (isEdit) {
            $title.text("Edit Existing Game").css("color", "#ff007f");
            $btn.text("Update Game").css("background", "linear-gradient(90deg, #ff007f, #b30059)");
        } else {
            $title.text("Add New Game").css("color", "#66fcf1");
            $btn.text("Save Game").css("background", "linear-gradient(90deg, #33ccff, #007bff)");

            // מנקה את השדות (חוץ מה-ID שכבר מוקלד) כדי שלא יישארו נתונים ממשחק קודם
            $("#gameForm").find("input[type=text], input[type=url], input[type=number]").not("#gId").val("");
            $("#gWin, #gMac, #gLinux").prop("checked", false);
            $("#gTags").val([]);
        }
    }

    function showError(msg) {
        $("#formError").css("color", "#ff4d4d").text(msg);
    }

    function finishSubmit(successMsg) {
        alert(successMsg);
        window.location.href = "Mygames.html";
    }

    function submitError(err) {
        console.error(err);
        showError("Server error. Check if your API supports PUT requests properly.");
    }
});