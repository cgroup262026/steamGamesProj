let button = document.getElementById("initButton");
button.onclick = function loadGamesToDB() {
        // 1. קריאת קובץ ה-JSON המקומי
        fetch('steamData.json')
            .then(response => response.json())
            .then(gamesArray => {

                // 2. סידור הנתונים כך שיתאימו למודל ה-C# שלך
                const formattedGames = gamesArray.map(game => {
                    return {
                        Id: game.appId, // שים לב: במסד הנתונים ה-Id הוא אוטומטי (IDENTITY), נתייחס לזה בצד שרת
                        Name: game.name,
                        Steam_url: game.steamUrl, // ודא שזה שם השדה ב-JSON של סטים
                        Image: game.capsuleImage,
                        Release_date: game.releaseDate,
                        Review_summary: game.reviewSummary,
                        Price: game.price,
                        Tags: game.tags, // מניח שזה כבר מערך של מחרוזות
                        Windows: game.windows,
                        Linux: game.linux,
                        Mac: game.mac
                    };
                });

                console.log(`Sending ${formattedGames.length} games to the server...`);

                // 3. שליחת המערך לשרת בקריאה אחת בעזרת פונקציית העזר שלך
                ajaxCall(
                    "POST",
                    "https://localhost:7157/api/Games/PostAllGames", // החלף לפורט/נתיב הנכון שלך
                    JSON.stringify(formattedGames),
                    bulkSuccessCB,
                    bulkErrorCB
                );
            })
            .catch(error => console.error("Error loading JSON file:", error));
    }

// קולבקים של ההצלחה והשגיאה
function bulkSuccessCB(response) {
    console.log("Data inserted successfully!", response);
    alert("כל המשחקים נטענו בהצלחה למסד הנתונים!");
}

function bulkErrorCB(error) {
    console.error("Error inserting data to DB:", error);
    alert("שגיאה בטעינת הנתונים לשרת. בדוק את ה-Console.");
}



