JARVIS STARTER — FIRST PROTOTYPE

What this is:
- A mobile-first web app that can also be used on a Windows laptop.
- Includes a simple interface, microphone button, speech recognition (where supported),
  and device text-to-speech with a male-style/female-style voice preference.
- This is a starter prototype, NOT a fully connected AI assistant yet.

Important limitations:
- The AI brain, web search, cloud memory, reminders, and device actions are not connected yet.
- Browser speech recognition support varies by browser and region.
- Browsers generally require a user tap before microphone access; reliable always-on listening
  when the app opens is not guaranteed. It should not secretly listen in the background.
- Voice labels are best-effort: the actual available voices depend on the device.
- Do not put an AI provider API key in app.js or any browser file. The AI connection must use
  a secure backend so the key is not exposed.

Test locally:
1. Extract this ZIP on a computer.
2. Open the folder in a code editor.
3. For a quick visual preview, open index.html in Chrome.
4. For microphone and install/PWA features, host it over HTTPS (or use localhost).
5. On Android Chrome, open the hosted HTTPS address, browser menu, then "Install app" or
   "Add to Home screen".
6. On Windows Chrome/Edge, open the same HTTPS address and use the install icon/menu.

Next development stage:
- Add a secure backend and connect an AI model.
- Add user login and cloud database for shared memory across phone and laptop.
- Add opt-in reminders and only those device actions Android/browser permissions allow.
