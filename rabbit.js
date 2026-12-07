document.addEventListener('DOMContentLoaded', () => {
  const img = document.getElementById('rabbit-img');
  const avatar = document.getElementById('rabbit-avatar');
  const bubble = document.getElementById('rabbit-bubble');
  const chat = document.getElementById('rabbit-chat');
  const closeBtn = document.getElementById('rabbit-close');
  const messages = document.getElementById('rabbit-messages');
  const input = document.getElementById('rabbit-input');
  const sendBtn = document.getElementById('rabbit-send');
  const WORKER_URL = 'https://late-river-8c08.svistunovadaria16.workers.dev/';
  const IDLE_IMG = 'prostz.png';
  const TALK_IMG = 'jappinz.png';

  let talkInterval = null;
  function speakText(targetElement, text, speed = 30) {
    clearInterval(talkInterval);
    targetElement.textContent = '';
    let i = 0;
    let mouthOpen = false;
    talkInterval = setInterval(() => {
      if (i < text.length) {
        targetElement.textContent += text[i];
        i++;
        if (i % 2 === 0) {
          mouthOpen = !mouthOpen;
          img.src = mouthOpen ? TALK_IMG : IDLE_IMG;
        }
      } else {
        clearInterval(talkInterval);
        img.src = IDLE_IMG;
      }
    }, speed);
  }

  speakText(bubble, 'Привіт, Мандрівнику! Натисни на мене, якщо хочеш побалакати 🎩');

  avatar.addEventListener('click', () => {
    chat.classList.toggle('hidden');
    bubble.style.display = chat.classList.contains('hidden') ? 'block' : 'none';
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      chat.classList.add('hidden');
      bubble.style.display = 'block';
    });
  }

  async function askGemini(userMessage) {
    try {
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await response.json();
      return data.reply || 'Шестерня заклинила, спробуй ще раз';
    } catch (error) {
      console.error('Помилка з’єднання з ШІ:', error);
      return 'Ой, зв’язок із майстернею перервався... Спробуй трохи пізніше!';
    }
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    messages.innerHTML += `<div class="msg-user">${text}</div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    const botDiv = document.createElement('div');
    botDiv.className = 'msg-bot';
    botDiv.textContent = 'Кручу шестерні...';
    messages.appendChild(botDiv);
    messages.scrollTop = messages.scrollHeight;

    const reply = await askGemini(text);

    speakText(botDiv, reply, 25);
    messages.scrollTop = messages.scrollHeight;
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
});

