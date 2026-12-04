  const img = document.getElementById('rabbit-img');
  const avatar = document.getElementById('rabbit-avatar');
  const bubble = document.getElementById('rabbit-bubble');
  const chat = document.getElementById('rabbit-chat');
  const closeBtn = document.getElementById('rabbit-close');
  const messages = document.getElementById('rabbit-messages');
  const input = document.getElementById('rabbit-input');
  const sendBtn = document.getElementById('rabbit-send');

  const IDLE_IMG = 'prostz.png';
  const TALK_IMG = 'jappinz.png';

  let talkInterval = null;

  function speakText(targetElement, text, speed = 35) {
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

  window.addEventListener('load', () => {
    speakText(bubble, 'Натисни на мене, щоб побалакати');
  });

  avatar.addEventListener('click', () => {
    chat.classList.toggle('hidden');
    bubble.style.display = chat.classList.contains('hidden') ? 'block' : 'none';
  });

  closeBtn.addEventListener('click', () => {
    chat.classList.add('hidden');
    bubble.style.display = 'block';
  });

  const idlePhrases = [
    "В тебе є капусточка?",
    "Потрібна допомога?",
    "Клікни на сюди, я не кусаюсь"
  ];

  setInterval(() => {
    if (chat.classList.contains('hidden')) {
      const phrase = idlePhrases[Math.floor(Math.random() * idlePhrases.length)];
      speakText(bubble, phrase);
    }
  }, 12000);
function getRabbitReply(text) {
  const q = text.toLowerCase();
  
  if (q.includes('привіт') || q.includes('хай') || q.includes('вітаю') || q.includes('добрий день') || q.includes('хеллоу')) {
    return 'Вітаю у нашій майстерні! Як твої справи?';
  }
  if (q.includes('погано') || q.includes('не дуже') || q.includes('50/50') || q.includes('бувало краще')) {
    return 'Шкода(( Але я впевнений, що все стане краще!';
  }
  if (q.includes('чудово') || q.includes('добре') || q.includes('прекрасно') || q.includes('нормально')) {
    return 'Радий це чути! Якщо потрібно щось уточнити, питайся в мене';
  }
  if (q.includes('як справи') || q.includes('як ти') || q.includes('як там') || q.includes('шо ти')) {
    return 'Чудово! Після капусточки завжди чудово';
  }
  if (q.includes('хто ти') || q.includes('що ти таке') || q.includes('як тебе звати')) {
    return 'Я Петрик. Твій помічник і житель Вапорталіс';
  }
  if (q.includes('розкажи про гру') || q.includes('гра') || q.includes('вапорталіс')) {
    return 'Вапорталіс це чудова можливість побувати в стімпанк світі, вивчити щось нове і випробувати свою удачу';
  }
  if (q.includes('розкажи про творців') || q.includes('розкажи про розробників') || q.includes('творці') || q.includes('розробники')) {
    return 'Це крута команда, яка складається з таких учасників: Даша, Оля, Аня і Ніка. Можу розказати про кожного окремо!';
  }
  if (q.includes('даш')) { 
    return 'Даша подала ідею про створення настільної гри і відповідала за розробку сайту і проєктування ігрового поля';
  }
  if (q.includes('ол')) { 
    return 'Оля відповідала за розробку запитань до вікторини і подавала ідеї для розширення можливостей сайту';
  }
  if (q.includes('ан')) { 
    return 'Аня відповідала за друк, ламінування ігрового поля і підготовку фішок до гри';
  }
  if (q.includes('нік')) { 
    return 'Ніка подала ідеї саме для концепції гри і відповідала за розрахунки';
  }
  if (q.includes('жарт') || q.includes('анекдот')) {
    return 'Мій годинник зупинився... Мабуть, кроляча лапка на щастя не спрацювала!';
  }
  
  return 'Хм, цікаво! Розкажи докладніше, я весь у вухах';
}

   function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    messages.innerHTML += `<div class="msg-user">${text}</div>`;
    input.value = '';

    setTimeout(() => {
      const botDiv = document.createElement('div');
      botDiv.className = 'msg-bot';
      messages.appendChild(botDiv);

      const reply = getRabbitReply(text);
      speakText(botDiv, reply, 30);
      messages.scrollTop = messages.scrollHeight;
    }, 300);
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
