import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mweoiiswbdhktwjtflrn.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_2EGXflEqJgBgBAOryAFThQ_6oDoYsiv";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loggedOutView = document.getElementById("auth-logged-out");
const loggedInView = document.getElementById("auth-logged-in");
const userEmailDisplay = document.getElementById("user-email-display");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");
const messageEl = document.getElementById("auth-message");

const btnLogin = document.getElementById("btn-login");
const btnSignup = document.getElementById("btn-signup");
const btnLogout = document.getElementById("btn-logout");

function showMessage(text) {
    if (messageEl) messageEl.textContent = text;
}

function updateUI(session) {
    if (!loggedOutView || !loggedInView) return;

    if (session && session.user) {
        loggedOutView.classList.add("hidden");
        loggedInView.classList.remove("hidden");
        if (userEmailDisplay) {
            userEmailDisplay.textContent = session.user.email;
        }
    } else {
        loggedInView.classList.add("hidden");
        loggedOutView.classList.remove("hidden");
        if (userEmailDisplay) {
            userEmailDisplay.textContent = "";
        }
    }
}

// Вхід
btnLogin?.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Введи email і пароль.");
        return;
    }

    showMessage("Входимо...");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
        showMessage("Помилка входу: " + error.message);
    } else {
        showMessage("Успішний вхід!");
        passwordInput.value = "";
        updateUI(data.session);
    }
});

// Реєстрація
btnSignup?.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Введи email і пароль.");
        return;
    }

    showMessage("Реєструємо...");
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
        showMessage("Помилка реєстрації: " + error.message);
    } else if (data.session) {
        showMessage("Акаунт створено, ти в системі!");
        passwordInput.value = "";
        updateUI(data.session);
    } else {
        showMessage("Перевір пошту, щоб підтвердити акаунт!");
    }
});

// Вихід
btnLogout?.addEventListener("click", async () => {
    await supabase.auth.signOut();
    showMessage("Ти вийшов з акаунта.");
    updateUI(null);
});

// Перевірка поточної сесії при завантаженні та підписка на зміни між сторінками
const { data: { session } } = await supabase.auth.getSession();
updateUI(session);

supabase.auth.onAuthStateChange((_event, newSession) => {
    updateUI(newSession);
});