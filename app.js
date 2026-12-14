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
  const command = text.toLowerCase();
  if (command.includes('hello') || command.includes('hi jarvis') || command.includes('salam')) {
    return 'Hello! I am online and ready to help.';
  }
  if (command.includes('time')) return 'I can add live time and reminders when the AI service is connected.';
  if (command.includes('who are you')) return 'I am JARVIS, your personal assistant prototype.';
  return 'I heard you say: ' + text + '. My AI brain and online search will be connected in the next setup step.';
}

function startListening() {
  if (!SpeechRecognition) {
    statusEl.textContent = 'Speech recognition not supported';
    reply.textContent = 'Try Chrome on Android or a supported desktop browser.';
    return;
  }
  if (listening) { recognition.stop(); return; }
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    listening = true; mic.classList.add('listening'); pulse.classList.add('active');
    statusEl.textContent = 'Listening…'; 
  };
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    reply.textContent = 'You: ' + spoken;
    const answer = respond(spoken);
    setTimeout(() => { reply.textContent = answer; say(answer); }, 350);
  };
  recognition.onerror = (event) => {
    statusEl.textContent = 'Microphone: ' + event.error;
  };
  recognition.onend = () => {
    listening = false; mic.classList.remove('listening'); pulse.classList.remove('active');
    statusEl.textContent = 'Ready when you are';
  };
  recognition.start();
}
mic.addEventListener('click', startListening);
window.addEventListener('load', () => {
  if (auto.checked) {
    // Browsers may block microphone auto-start until the user interacts with the page.
    statusEl.textContent = 'Tap the microphone to grant permission and start';
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
