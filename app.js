
const mic = document.getElementById('mic');
const statusEl = document.getElementById('status');
const reply = document.getElementById('reply');
const pulse = document.getElementById('pulse');
const voiceSelect = document.getElementById('voice');
const auto = document.getElementById('auto');

const AI_BACKEND_URL = 'https://script.google.com/macros/s/AKfycbyENkKKnTfgN0gFjljIhI98r353XSQeONFPjhL5NGiIjTTI4_B9wtw1-TLzLT0NzUZl/exec';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

function say(text) {
  if (!('speechSynthesis' in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const wanted = voiceSelect.value;

  const candidates = voices.filter(v =>
    wanted === 'female'
      ? /female|zira|samantha|victoria|karen|susan/i.test(v.name)
      : /male|david|mark|daniel|alex|james/i.test(v.name)
  );

  if (candidates.length) utterance.voice = candidates[0];

  utterance.rate = 0.96;
  utterance.pitch = wanted === 'female' ? 1.08 : 0.82;

  speechSynthesis.speak(utterance);
}

function askJarvis(message) {
  return new Promise((resolve, reject) => {
    const callbackName = 'jarvisCallback_' + Date.now();

    const script = document.createElement('script');
    let finished = false;

    const cleanup = () => {
      delete window[callbackName];
      script.remove();
    };

    const timeout = setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error('AI response timeout'));
    }, 30000);

    window[callbackName] = (data) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      cleanup();

      if (data && data.reply) {
        resolve(data.reply);
      } else {
        reject(new Error(data?.error || 'AI response unavailable'));
      }
    };

    script.onerror = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      cleanup();
      reject(new Error('Backend connection failed'));
    };

    script.src = AI_BACKEND_URL +
      '?message=' + encodeURIComponent(message) +
      '&callback=' + callbackName;

    document.body.appendChild(script);
  });
}

async function respond(text) {
  const command = text.toLowerCase().trim();

  if (command.includes('hello') ||
      command.includes('hi jarvis') ||
      command.includes('salam') ||
      command.includes('assalam')) {
    return 'Hello! Main online hoon. Bataiye, main aapki kya madad kar sakta hoon?';
  }

  if (command.includes('who are you')) {
    return 'I am JARVIS, your personal AI assistant.';
  }

  if (command.includes('time')) {
    return 'Aapke device par abhi ' +
      new Date().toLocaleTimeString() + ' baj rahe hain.';
  }

  if (command.includes('date')) {
    return 'Aaj ki date ' +
      new Date().toLocaleDateString() + ' hai.';
  }

  return await askJarvis(text);
}

async function startListening() {
  if (!SpeechRecognition) {
    statusEl.textContent = 'Speech recognition not supported';
    reply.textContent = 'Please use Chrome or a supported browser.';
    return;
  }

  if (listening) {
    recognition.stop();
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = 'ur-PK';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    mic.classList.add('listening');
    pulse.classList.add('active');
    statusEl.textContent = 'Listening…';
  };

  recognition.onresult = async (event) => {
    const spoken = event.results[0][0].transcript;

    reply.textContent = 'You: ' + spoken;
    statusEl.textContent = 'JARVIS is thinking…';

    try {
      const answer = await respond(spoken);
      reply.textContent = answer;
      say(answer);
    } catch (error) {
      reply.textContent = 'JARVIS connection error: ' + error.message;
      statusEl.textContent = 'Connection problem';
    }
  };

  recognition.onerror = (event) => {
    statusEl.textContent = 'Microphone: ' + event.error;
  };

  recognition.onend = () => {
    listening = false;
    mic.classList.remove('listening');
    pulse.classList.remove('active');
    statusEl.textContent = 'Ready when you are';
  };

  recognition.start();
}

mic.addEventListener('click', startListening);

window.addEventListener('load', () => {
  if (auto.checked) {
    statusEl.textContent = 'Tap the microphone to start';
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}); h
