$(document).ready(function () {

    // --- הרשמה (Register) ---
    $("#registerForm").on("submit", function (e) {
        e.preventDefault();

        $("#registerError").text("");
        $("#registerSuccess").text("");

        // אין יותר קריאה ל-ID מהטופס! ה-DB מייצר אותו
        let name = $("#regName").val().trim();
        let email = $("#regEmail").val().trim();
        let password = $("#regPassword").val();
        let active = true; // נסתר מהמשתמש לפי המטלה

        let nameRegex = /^[A-Za-zא-ת\s]{2,}$/;
        if (!nameRegex.test(name)) {
            $("#registerError").text("Name must contain only letters and be at least 2 characters long.");
            return;
        }

        let passRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passRegex.test(password)) {
            $("#registerError").text("Password must be at least 8 characters, include an uppercase letter and a number.");
            return;
        }

        // אובייקט מדויק ל-C# (ללא ID)
        let newUser = {
            Name: name,
            Email: email,
            Password: password,
            Active: active
        };

        let api = SERVER_URL + "/Users/Register";
        ajaxCall("POST", api, JSON.stringify(newUser), regSuccess, regError);
    });

    function regSuccess(response) {
        if (response) {
            $("#registerSuccess").text("Registration successful! Redirecting to login...");
            setTimeout(() => { window.location.href = "login.html"; }, 2000);
        } else {
            $("#registerError").text("Registration failed.");
        }
    }

    function regError(err) {
        $("#registerError").text("An error occurred. Please try again.");
        console.error(err);
    }

    // --- התחברות (Login) ---
    $("#loginForm").on("submit", function (e) {
        e.preventDefault();
        $("#loginError").text("");

        let email = $("#loginEmail").val().trim();
        let password = $("#loginPassword").val();

        // שליחת אובייקט פשוט להתחברות
        let loginData = {
            Email: email,
            Password: password,
            Name: "dummy_user", // השרת חייב את זה כדי לא לזרוק 400
            Id: 0,              // שדה מספרי חובה במודל
            Active: true
        };

        let api = SERVER_URL + "/Users/Login";
        ajaxCall("POST", api, JSON.stringify(loginData), loginSuccess, loginError);
    });

    function loginSuccess(user) {
        if (user && user !== "") {
            // תופסים את הסיסמה הגלויה לפני השמירה
            let plainTextPassword = user.Password || user.password;

            if (plainTextPassword) {
                // הופכים את הסיסמה לג'יבריש (Base64)
                user.password = btoa(plainTextPassword);
                // מוחקים את המפתח הישן (עם P גדולה) כדי שהאובייקט יהיה נקי
                delete user.Password;
            }

            // שומרים את המשתמש עם הסיסמה המוסווית
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            window.location.href = "index.html";
        } else {
            alert("Login failed! Please check your credentials.");
        }
    }

    function loginError(err) {
        if (err.status === 404) {
            $("#loginError").text("User not found or incorrect credentials.");
        } else {
            $("#loginError").text("An error occurred during login. Please try again.");
        }
        console.error(err);
    }
});