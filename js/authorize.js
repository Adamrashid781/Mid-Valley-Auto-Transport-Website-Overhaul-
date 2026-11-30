// js/authorize.js — Create Account and Login forms (used by account.html and login.html)

// SETTING: where the server is. This is the only line to change when going live.
//   ""                          = this same website (local testing, or server.js on the live host)
//   "https://api.yoursite.com"  = a separate live server (must start with https://)
const API_URL = "";

// Send data to the server and return its reply, or { error } if something failed.
async function post(path, data) {
    if (API_URL.startsWith("http://")) {
        return { error: "API_URL must start with https:// so passwords are encrypted." };
    }
    try {
        const response = await fetch(API_URL + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const reply = await response.json();
        return response.ok ? reply : { error: reply.error || "Something went wrong." };
    } catch {
        return { error: "Can't reach the server. Is server.js running?" };
    }
}

// Show a green (success) or red (error) message in the card.
function showMessage(text, isError) {
    const msg = document.getElementById("form-message");
    msg.textContent = text;
    msg.classList.toggle("error", isError);
}

// Create Account page
const accountForm = document.querySelector("form.account-box");
if (accountForm) {
    accountForm.addEventListener("submit", async (event) => {
        event.preventDefault();                       // stop the page reloading
        const f = accountForm;

        if (f["password"].value !== f["confirm-password"].value) {
            return showMessage("Passwords do not match.", true);
        }

        const reply = await post("/api/register", {
            firstName: f["first-name"].value,
            lastName:  f["last-name"].value,
            email:     f["email"].value,
            password:  f["password"].value
        });
        if (reply.error) return showMessage(reply.error, true);

        showMessage("Account created! Taking you to the login page…", false);
        f.reset();
        setTimeout(() => { location.href = "login.html"; }, 1500);
    });
}

// Login page
const loginForm = document.querySelector("form.login-box");
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const reply = await post("/api/login", {
            email:    loginForm["email"].value,
            password: loginForm["password"].value
        });
        if (reply.error) return showMessage(reply.error, true);
        showMessage("Welcome back, " + reply.firstName + "!", false);
        setTimeout(() => { location.href = "profile.html"; }, 800);
    });
}

// Profile page: only for logged-in users. Not logged in, so send them to login.
if (document.body.classList.contains("profile")) {
    fetch(API_URL + "/api/me")
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(user => {
            // Fill in what we know. Remove these lines if your team wires the fields differently.
            const nameBox  = document.querySelector('#account-info input[type="text"]');
            const emailBox = document.querySelector('#account-info input[type="email"]');
            if (nameBox)  nameBox.value  = user.firstName + " " + user.lastName;
            if (emailBox) emailBox.value = user.email;
        })
        .catch(() => { location.href = "login.html"; });
}
 
// Any element with class "logout" (a link or button) logs the user out.
document.querySelectorAll(".logout").forEach(el => {
    el.addEventListener("click", async (event) => {
        event.preventDefault();
        await post("/api/logout", {});
        location.href = "login.html";
    });
});