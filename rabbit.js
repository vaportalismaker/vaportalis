const WORKER_URL = 'https://late-river-8c08.svistunovadaria16.workers.dev/';

async function askGemini(userMessage) {
  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage })
    });

    const data = await response.json();
    return data.reply;
  } catch (error) {
    return 'Ой, зв’язок із майстернею перервався... Спробуй ще раз!';
  }
}

