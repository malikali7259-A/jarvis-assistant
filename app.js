
const mic = document.getElementById('mic');
const statusEl = document.getElementById('status');
const reply = document.getElementById('reply');
const pulse = document.getElementById('pulse');
const voiceSelect = document.getElementById('voice');
const auto = document.getElementById('auto');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let listening = false;

function say(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const wanted = voiceSelect.value;
  const candidates = voices.filter(v => wanted === 'female'
    ? /female|zira|samantha|victoria|karen|susan/i.test(v.name)
    : /male|david|mark|daniel|alex|james/i.test(v.name));
  if (candidates.length) utterance.voice = candidates[0];
  utterance.rate = 0.96;
  utterance.pitch = wanted === 'female' ? 1.08 : 0.82;
  speechSynthesis.speak(utterance);
}

function respond(text) {
  const command = text.toLowerCase().trim();

  if (/hello|hi jarvis|hey jarvis|salam|assalam|السلام|سلام/i.test(command))
    return 'Wa Alaikum Assalam! Main JARVIS hoon. Aapki madad ke liye tayyar hoon.';

  if (/who are you|tum kon|aap kon|kaun ho|آپ کون/i.test(command))
    return 'Main JARVIS, aapka personal assistant hoon.';

  if (/how are you|kaise ho|kesay ho|kaisay ho/i.test(command))
    return 'Main bilkul theek hoon. Aap sunayein, kya madad karoon?';

  if (/your name|naam kya|tumhara naam|aap ka naam/i.test(command))
    return 'Mera naam JARVIS hai.';

  if (/time|waqt|kitne baj/i.test(command))
    return 'Abhi waqt hai ' + new Date().toLocaleTimeString('en-PK', {
      hour: 'numeric', minute: '2-digit'
    });

  if (/date|today|aaj ki tareekh|aaj kya date/i.test(command))
    return 'Aaj ' + new Date().toLocaleDateString('en-PK', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }) + ' hai.';

  if (/help|madad|commands|kya kar sakte/i.test(command))
    return 'Aap mujh se salam, time, date, mera naam aur haal chaal pooch sakte hain.';

  if (/thank you|thanks|shukriya/i.test(command))
    return 'Khushi hui. Main madad ke liye tayyar hoon.';

  if (/bye|goodbye|allah hafiz/i.test(command))
    return 'Allah Hafiz. Apna khayal rakhiye.';

  if (/open youtube|youtube kholo/i.test(command)) {
    window.open('https://www.youtube.com', '_blank');
    return 'YouTube khol raha hoon.';
  }

  if (/open google|google kholo/i.test(command)) {
    window.open('https://www.google.com', '_blank');
    return 'Google khol raha hoon.';
  }

  if (/search/i.test(command)) {
    const query = command.replace('search', '').trim();
    if (query) {
      window.open('https://www.google.com/search?q=' + encodeURIComponent(query), '_blank');
      return 'Google par search kar raha hoon: ' + query;
    }
  }

  return 'Aap ne kaha: ' + text + '. Ye command abhi meri basic list mein nahi hai.';
}

function startListening() {
  if (!SpeechRecognition) {
    statusEl.textContent = 'Speech recognition not supported';
    reply.textContent = 'Chrome browser mein try karein.';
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
    statusEl.textContent = 'Sun raha hoon...';
  };

  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    reply.textContent = 'Aap: ' + spoken;
    const answer = respond(spoken);
    setTimeout(() => {
      reply.textContent = answer;
      say(answer);
    }, 350);
  };

  recognition.onerror = (event) => {
    statusEl.textContent = 'Microphone: ' + event.error;
    if (event.error === 'not-allowed')
      reply.textContent = 'Microphone permission allow karein.';
  };

  recognition.onend = () => {
    listening = false;
    mic.classList.remove('listening');
    pulse.classList.remove('active');
    statusEl.textContent = 'Ready when you are';
  };

  try {
    recognition.start();
  } catch (error) {
    statusEl.textContent = 'Mic button dobara dabayein.';
  }
}

mic.addEventListener('click', startListening);

window.addEventListener('load', () => {
  if (auto.checked) {
    statusEl.textContent = 'Mic start karne ke liye button dabayein.';
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
