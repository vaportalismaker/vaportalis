import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mweoiiswbdhktwjtflrn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2EGXflEqJgBgBAOryAFThQ_6oDoYsiv";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const formBox = document.getElementById("review-form-box");
const loginPrompt = document.getElementById("review-login-prompt");
const reviewInput = document.getElementById("review-input");
const sendBtn = document.getElementById("send-review-btn");
const statusEl = document.getElementById("review-status");
const reviewsList = document.getElementById("reviews-list");

let currentUser = null;

function checkUserState(session) {
    currentUser = session?.user || null;
    if (currentUser) {
        formBox.classList.remove("hidden");
        loginPrompt.classList.add("hidden");
    } else {
        formBox.classList.add("hidden");
        loginPrompt.classList.remove("hidden");
    }
}


async function loadReviews() {
    const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false }); 

    if (error) {
        reviewsList.innerHTML = "<p>Не вдалося завантажити відгуки.</p>";
        return;
    }

    if (!data || data.length === 0) {
        reviewsList.innerHTML = "<p>Поки що немає жодного відгуку. Стань першим!</p>";
        return;
    }

    reviewsList.innerHTML = "";
    data.forEach(item => {
        const card = document.createElement("div");
        card.className = "review-card";

        const date = new Date(item.created_at).toLocaleDateString("uk-UA", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        const header = document.createElement("div");
        header.className = "review-header";
        header.innerHTML = `<strong></strong><span>${date}</span>`;
        header.querySelector("strong").textContent = item.user_email;

        const body = document.createElement("p");
        body.className = "review-body";
        body.textContent = item.message;

        card.appendChild(header);
        card.appendChild(body);
        reviewsList.appendChild(card);
    });
}


sendBtn.addEventListener("click", async () => {
    const text = reviewInput.value.trim();
    if (!text) {
        statusEl.textContent = "Напиши хоч кілька слів перед відправкою!";
        return;
    }
    if (!currentUser) return;

    sendBtn.disabled = true;
    statusEl.textContent = "Публікуємо...";

    const { error } = await supabase
        .from("reviews")
        .insert([{ user_email: currentUser.email, message: text }]);

    sendBtn.disabled = false;

    if (error) {
        statusEl.textContent = "Помилка: " + error.message;
    } else {
        reviewInput.value = "";
        statusEl.textContent = "Відгук додано!";
        loadReviews();
    }
});


const { data: { session } } = await supabase.auth.getSession();
checkUserState(session);
loadReviews();

supabase.auth.onAuthStateChange((_event, newSession) => {
    checkUserState(newSession);
});
