import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mweoiiswbdhktwjtflrn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2EGXflEqJgBgBAOryAFThQ_6oDoYsiv";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const SLOTS_COUNT = 5;
const OPTIONS_PER_QUESTION = 4;

const statusBannerText = document.getElementById("account-status-text");
const savedSection = document.getElementById("saved-quizzes-section");
const builderSection = document.getElementById("builder-section");
const playSection = document.getElementById("custom-play-section");

const savedListEl = document.getElementById("saved-quizzes-list");
const openBuilderBtn = document.getElementById("open-builder-btn");
const cancelBuilderBtn = document.getElementById("cancel-builder-btn");

const titleInput = document.getElementById("custom-quiz-title");
const slotsContainer = document.getElementById("question-slots-container");
const builderMessage = document.getElementById("builder-message");
const saveQuizBtn = document.getElementById("save-quiz-btn");
const playDraftBtn = document.getElementById("play-draft-btn");

const playTitleEl = document.getElementById("custom-play-title");
const progressTextEl = document.getElementById("custom-progress-text");
const playQuestionEl = document.getElementById("custom-question-text");
const playOptionsEl = document.getElementById("custom-options-container");
const playFeedbackBox = document.getElementById("custom-feedback-box");
const playFeedbackStatus = document.getElementById("custom-feedback-status");
const playNextWrap = document.getElementById("custom-next-wrap");
const playNextBtn = document.getElementById("custom-next-btn");
const exitPlayBtn = document.getElementById("exit-play-btn");

let currentUser = null;
let loadedQuizzes = [];
let activeGame = {
    title: "",
    questions: [],
    currentIndex: 0,
    score: 0
};

function renderBuilderSlots() {
    slotsContainer.innerHTML = "";

    for (let qIdx = 0; qIdx < SLOTS_COUNT; qIdx++) {
        const slotCard = document.createElement("div");
        slotCard.className = "box";
        slotCard.style.marginBottom = "14px";

        const heading = document.createElement("p");
        heading.innerHTML = `<strong>Запитання №${qIdx + 1}</strong> <span style="font-size: 12px; color: #4A352B;">(можна залишити порожнім, якщо потрібно менше запитань)</span>`;
        slotCard.appendChild(heading);

        const qInput = document.createElement("input");
        qInput.type = "text";
        qInput.className = "auth-input slot-question-input";
        qInput.placeholder = "Впиши текст запитання...";
        slotCard.appendChild(qInput);

        for (let optIdx = 0; optIdx < OPTIONS_PER_QUESTION; optIdx++) {
            const row = document.createElement("div");
            row.style.display = "flex";
            row.style.alignItems = "center";
            row.style.gap = "8px";
            row.style.marginBottom = "6px";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = `correct-q-${qIdx}`;
            radio.value = String(optIdx);
            if (optIdx === 0) radio.checked = true;
            radio.title = "Позначити як правильну відповідь";

            const optInput = document.createElement("input");
            optInput.type = "text";
            optInput.className = "auth-input slot-option-input";
            optInput.style.marginBottom = "0";
            optInput.placeholder = `Варіант відповіді ${optIdx + 1}`;

            const label = document.createElement("span");
            label.textContent = "Правильна";
            label.style.fontSize = "12px";
            label.style.fontWeight = "700";

            row.appendChild(radio);
            row.appendChild(optInput);
            row.appendChild(label);
            slotCard.appendChild(row);
        }

        slotsContainer.appendChild(slotCard);
    }
}

function clearBuilderForm() {
    titleInput.value = "";
    builderMessage.textContent = "";
    renderBuilderSlots();
}

function collectQuizFromForm() {
    const title = titleInput.value.trim();
    if (!title) {
        return { error: "Вкажи назву категорії або вікторини." };
    }

    const slotCards = slotsContainer.querySelectorAll(".box");
    const questions = [];

    for (let i = 0; i < slotCards.length; i++) {
        const card = slotCards[i];
        const qText = card.querySelector(".slot-question-input").value.trim();
        const optInputs = Array.from(card.querySelectorAll(".slot-option-input"));
        const options = optInputs.map(inp => inp.value.trim());
        const checkedRadio = card.querySelector(`input[name="correct-q-${i}"]:checked`);
        const correctIndex = checkedRadio ? Number(checkedRadio.value) : 0;

        const hasAnyOption = options.some(o => o.length > 0);
        if (!qText && !hasAnyOption) {
            continue;
        }

        if (!qText) {
            return { error: `У запитанні №${i + 1} заповнені варіанти, але не вписано саме запитання.` };
        }

        if (options.some(o => !o)) {
            return { error: `У запитанні №${i + 1} мають бути заповнені всі 4 варіанти відповіді.` };
        }

        questions.push({
            question: qText,
            options: options,
            correct: correctIndex
        });
    }

    if (questions.length === 0) {
        return { error: "Заповни хоча б одне запитання та 4 варіанти відповіді." };
    }

    return { title, questions };
}

async function handleAuthChange(session) {
    currentUser = session?.user || null;

    if (currentUser) {
        statusBannerText.innerHTML = `Ти увійшла як <strong>${currentUser.email}</strong>. Створені вікторини зберігатимуться у твоєму акаунті.`;
        await loadUserQuizzes();
    } else {
        loadedQuizzes = [];
        statusBannerText.textContent = "Ти переглядаєш сторінку як гість: вікторину можна запустити одразу, але для збереження на акаунті потрібно увійти праворуч.";
        savedListEl.innerHTML = "<p>Увійди в акаунт у бічній панелі, щоб побачити свої збережені вікторини.</p>";
    }
}

async function loadUserQuizzes() {
    if (!currentUser) return;

    savedListEl.innerHTML = "<p>Завантаження...</p>";
    const { data, error } = await supabase
        .from("user_quizzes")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        savedListEl.innerHTML = "<p>Не вдалося завантажити збережені вікторини.</p>";
        return;
    }

    loadedQuizzes = data || [];
    renderSavedQuizzes();
}

function renderSavedQuizzes() {
    if (loadedQuizzes.length === 0) {
        savedListEl.innerHTML = "<p>У тебе ще немає збережених вікторин. Натисни «+ Нова вікторина», щоб створити першу!</p>";
        return;
    }

    savedListEl.innerHTML = "";
    loadedQuizzes.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "review-card";

        const header = document.createElement("div");
        header.className = "review-header";

        const titleEl = document.createElement("strong");
        titleEl.textContent = quiz.title;

        const countEl = document.createElement("span");
        const qCount = Array.isArray(quiz.questions) ? quiz.questions.length : 0;
        countEl.textContent = `Запитань: ${qCount}`;

        header.appendChild(titleEl);
        header.appendChild(countEl);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "8px";
        actions.style.marginTop = "8px";

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "btn-game";
        playBtn.style.padding = "7px 14px";
        playBtn.style.fontSize = "13px";
        playBtn.style.cursor = "pointer";
        playBtn.textContent = "Запустити";
        playBtn.addEventListener("click", () => startQuizGame(quiz.title, quiz.questions));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-small";
        delBtn.textContent = "Видалити";
        delBtn.addEventListener("click", () => deleteQuiz(quiz.id));

        actions.appendChild(playBtn);
        actions.appendChild(delBtn);

        card.appendChild(header);
        card.appendChild(actions);
        savedListEl.appendChild(card);
    });
}
saveQuizBtn.addEventListener("click", async () => {
    if (!currentUser) {
        builderMessage.textContent = "Збереження доступне лише зареєстрованим користувачам. Увійди в акаунт праворуч або натисни «Запустити вікторину» без збереження.";
        return;
    }

    const result = collectQuizFromForm();
    if (result.error) {
        builderMessage.textContent = result.error;
        return;
    }

    saveQuizBtn.disabled = true;
    builderMessage.textContent = "Зберігаємо...";

    const { error } = await supabase
        .from("user_quizzes")
        .insert([{
            user_id: currentUser.id,
            title: result.title,
            questions: result.questions
        }]);

    saveQuizBtn.disabled = false;

    if (error) {
        builderMessage.textContent = "Помилка збереження: " + error.message;
        return;
    }

    builderMessage.textContent = "Вікторину збережено у твоєму акаунті!";
    await loadUserQuizzes();
});

// Видалення вікторини
async function deleteQuiz(quizId) {
    if (!currentUser) return;
    const { error } = await supabase
        .from("user_quizzes")
        .delete()
        .eq("id", quizId)
        .eq("user_id", currentUser.id);

    if (!error) {
        await loadUserQuizzes();
    }
}

playDraftBtn.addEventListener("click", () => {
    const result = collectQuizFromForm();
    if (result.error) {
        builderMessage.textContent = result.error;
        return;
    }
    startQuizGame(result.title, result.questions);
});

function shuffleQuestions(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function startQuizGame(title, questions) {
    activeGame = {
        title,
        questions: shuffleQuestions(questions),
        currentIndex: 0,
        score: 0
    };

    savedSection.classList.add("hidden");
    builderSection.classList.add("hidden");
    playSection.classList.remove("hidden");
    playTitleEl.textContent = title;

    renderCurrentGameQuestion();
}

function renderCurrentGameQuestion() {
    const { questions, currentIndex } = activeGame;

    if (currentIndex >= questions.length) {
        progressTextEl.textContent = "Завершено!";
        playQuestionEl.textContent = `Результат: ${activeGame.score} з ${questions.length} правильних відповідей.`;
        playOptionsEl.innerHTML = "";
        playFeedbackBox.classList.add("hidden");
        playNextWrap.classList.add("hidden");
        return;
    }

    const q = questions[currentIndex];
    progressTextEl.textContent = `Запитання ${currentIndex + 1} з ${questions.length}`;
    playQuestionEl.textContent = q.question;
    playOptionsEl.innerHTML = "";
    playFeedbackBox.classList.add("hidden");
    playFeedbackBox.classList.remove("is-correct", "is-wrong");
    playNextWrap.classList.add("hidden");

    q.options.forEach((optText, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.textContent = optText;
        btn.addEventListener("click", () => handleGameAnswer(idx, q));
        playOptionsEl.appendChild(btn);
    });
}

function handleGameAnswer(selectedIdx, questionObj) {
    const buttons = playOptionsEl.querySelectorAll(".option-btn");
    const isCorrect = selectedIdx === questionObj.correct;

    if (isCorrect) {
        activeGame.score += 1;
    }

    buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === questionObj.correct) {
            btn.classList.add("correct");
        } else if (idx === selectedIdx && !isCorrect) {
            btn.classList.add("wrong");
        }
    });

    playFeedbackBox.classList.remove("hidden");
    if (isCorrect) {
        playFeedbackBox.classList.add("is-correct");
        playFeedbackStatus.textContent = "✔ Правильно!";
    } else {
        playFeedbackBox.classList.add("is-wrong");
        playFeedbackStatus.textContent = `✖ Неправильно! Правильна відповідь: «${questionObj.options[questionObj.correct]}»`;
    }

    playNextWrap.classList.remove("hidden");
}

playNextBtn.addEventListener("click", () => {
    activeGame.currentIndex += 1;
    renderCurrentGameQuestion();
});

exitPlayBtn.addEventListener("click", () => {
    playSection.classList.add("hidden");
    savedSection.classList.remove("hidden");
});

openBuilderBtn.addEventListener("click", () => {
    clearBuilderForm();
    savedSection.classList.add("hidden");
    builderSection.classList.remove("hidden");
});

cancelBuilderBtn.addEventListener("click", () => {
    builderSection.classList.add("hidden");
    savedSection.classList.remove("hidden");
});

renderBuilderSlots();
const { data: { session } } = await supabase.auth.getSession();
await handleAuthChange(session);

supabase.auth.onAuthStateChange((_event, newSession) => {
    handleAuthChange(newSession);
});
