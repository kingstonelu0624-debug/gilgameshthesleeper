import { loadSessions, saveSession } from "./storage.js";

const form = document.querySelector("#coach-form");
const button = document.querySelector("#coach-button");
const thinking = document.querySelector("#thinking");
const result = document.querySelector("#result");
const answer = document.querySelector("#answer");
const errorMessage = document.querySelector("#error");
const sessionList = document.querySelector("#session-list");
const breathingCircle = document.querySelector("#breathing-circle");
const breathingPhase = document.querySelector("#breathing-phase");
const breathingCount = document.querySelector("#breathing-count");
const breathingStart = document.querySelector("#breathing-start");
const breathingStop = document.querySelector("#breathing-stop");
const breathingStatus = document.querySelector("#breathing-status");
const soundStart = document.querySelector("#sound-start");
const soundStop = document.querySelector("#sound-stop");
const soundTimerDisplay = document.querySelector("#sound-timer");
const soundStatus = document.querySelector("#sound-status");
let breathingTimer;
let breathingPhaseIndex = 0;
let breathingSeconds = 4;
let breathingRound = 0;

const breathingPhases = [
  { label: "Breathe in", seconds: 4, className: "is-inhaling" },
  { label: "Breathe out", seconds: 6, className: "is-exhaling" }
];

let soundTimer;
let soundCountdown;
let soundPlayCountdown;
let audioContext;
let soundGain;
let soundOscillators = [];

function stopCalmingSound(message = "Ready when you are.") {
  clearTimeout(soundTimer);
  clearInterval(soundCountdown);
  clearInterval(soundPlayCountdown);
  soundTimer = undefined;
  soundCountdown = undefined;
  soundPlayCountdown = undefined;
  if (soundGain && audioContext) {
    const now = audioContext.currentTime;
    soundGain.gain.cancelScheduledValues(now);
    soundGain.gain.setTargetAtTime(0, now, 0.6);
    soundOscillators.forEach((oscillator) => oscillator.stop(now + 2));
  }
  soundOscillators = [];
  soundGain = undefined;
  soundStop.hidden = true;
  soundStart.hidden = false;
  soundTimerDisplay.textContent = "Starts in 5 seconds · plays for 60 seconds";
  soundStatus.textContent = message;
}

function playCalmingSound() {
  audioContext = audioContext || new AudioContext();
  soundGain = audioContext.createGain();
  soundGain.gain.setValueAtTime(0, audioContext.currentTime);
  soundGain.gain.linearRampToValueAtTime(0.035, audioContext.currentTime + 2);
  soundGain.connect(audioContext.destination);
  soundOscillators = [220, 329.63].map((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    oscillator.type = index ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index ? -3 : 3;
    oscillator.connect(soundGain);
    oscillator.start();
    return oscillator;
  });
  soundStatus.textContent = "Playing softly. It will fade out when the timer ends.";
  let secondsLeft = 60;
  soundTimerDisplay.textContent = "Ends in 60 seconds";
  soundPlayCountdown = setInterval(() => {
    secondsLeft -= 1;
    soundTimerDisplay.textContent = `Ends in ${secondsLeft} seconds`;
  }, 1000);
  soundTimer = setTimeout(() => stopCalmingSound("The calming sound finished."), 60000);
}

function startCalmingSound() {
  stopCalmingSound("Ready when you are.");
  soundStart.hidden = true;
  soundStop.hidden = false;
  let seconds = 5;
  soundTimerDisplay.textContent = `Starts in ${seconds} seconds`;
  soundStatus.textContent = `Starting in ${seconds}…`;
  soundCountdown = setInterval(() => {
    seconds -= 1;
    if (seconds <= 0) {
      clearInterval(soundCountdown);
      soundCountdown = undefined;
      playCalmingSound();
      return;
    }
    soundTimerDisplay.textContent = `Starts in ${seconds} seconds`;
    soundStatus.textContent = `Starting in ${seconds}…`;
  }, 1000);
}

function showBreathingStep() {
  const phase = breathingPhases[breathingPhaseIndex];
  breathingPhase.textContent = `${phase.label} ${breathingSeconds}`;
  breathingCount.textContent = `Round ${breathingRound + 1} of 6`;
  breathingCircle.classList.remove("is-inhaling", "is-exhaling");
  breathingCircle.classList.add(phase.className);
}

function finishBreathing() {
  clearInterval(breathingTimer);
  breathingTimer = undefined;
  breathingCircle.classList.remove("is-inhaling", "is-exhaling");
  breathingPhase.textContent = "Finished";
  breathingCount.textContent = "Nice work";
  breathingStart.hidden = false;
  breathingStop.hidden = true;
  breathingStatus.textContent = "Your breathing can return to its normal pace now.";
  renderSessions(saveSession({
    id: crypto.randomUUID(),
    kind: "breathing",
    label: "Breathing reset",
    text: "Completed a calm one-minute breathing routine.",
    createdAt: "Just now"
  }));
}

function stopBreathing() {
  clearInterval(breathingTimer);
  breathingTimer = undefined;
  breathingCircle.classList.remove("is-inhaling", "is-exhaling");
  breathingPhase.textContent = "Paused";
  breathingCount.textContent = "Ready to try again";
  breathingStart.hidden = false;
  breathingStop.hidden = true;
  breathingStatus.textContent = "That is okay. Start again whenever you feel ready.";
}

function startBreathing() {
  clearInterval(breathingTimer);
  breathingPhaseIndex = 0;
  breathingSeconds = 4;
  breathingRound = 0;
  breathingStart.hidden = true;
  breathingStop.hidden = false;
  breathingStatus.textContent = "Follow the circle and keep the breath gentle.";
  showBreathingStep();
  breathingTimer = setInterval(() => {
    breathingSeconds -= 1;
    if (breathingSeconds > 0) {
      showBreathingStep();
      return;
    }
    if (breathingPhaseIndex === 1) {
      breathingRound += 1;
      if (breathingRound === 6) {
        finishBreathing();
        return;
      }
    }
    breathingPhaseIndex = breathingPhaseIndex === 0 ? 1 : 0;
    breathingSeconds = breathingPhases[breathingPhaseIndex].seconds;
    showBreathingStep();
  }, 1000);
}

function renderSessions(sessions = loadSessions()) {
  sessionList.replaceChildren();
  sessions.slice(0, 4).forEach((session) => {
    const item = document.createElement("article");
    item.className = "session-item";
    item.innerHTML = `<span class="session-dot"></span><div><strong>${session.label}</strong><p>${session.text}</p></div><time>${session.createdAt}</time>`;
    sessionList.append(item);
  });
}

function setLoading(isLoading) {
  button.disabled = isLoading;
  button.setAttribute("aria-busy", String(isLoading));
  thinking.hidden = !isLoading;
  if (isLoading) {
    result.hidden = true;
    errorMessage.hidden = true;
    answer.textContent = "";
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function showResult(text) {
  answer.textContent = text;
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "start" });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const concern = formData.get("concern");
  const extra = formData.get("extra") || "";
  const language = formData.get("language") || "English";
  const mode = formData.get("mode") || "normal";
  if (!concern) return;
  setLoading(true);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch("/api/sleep-coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concern, extra, language, mode }),
      signal: controller.signal
    });
    if (!response.ok) {
      const data = await response.json();
        throw new Error(data.error === "missing-key" ? "I cannot reach the sleep guide yet. Please add an OpenAI key to .env, then restart the app." : data.error === "invalid-key" ? "The OpenAI key was rejected. Replace the key in .env, then restart the app." : "I could not reach the sleep guide. Please check the key and your internet connection, then try again.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullAnswer = "";
    let finished = false;
    while (!finished) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";
      for (const eventText of events) {
        const dataLine = eventText.split("\n").find((line) => line.startsWith("data:"));
        if (!dataLine) continue;
        const event = JSON.parse(dataLine.slice(5).trim());
        if (event.type === "delta") {
          fullAnswer += event.text;
          thinking.hidden = true;
          showResult(fullAnswer);
        }
        if (event.type === "error") {
          const message = typeof event.error === "object" ? event.error.message : event.error;
          throw new Error(message === "missing-key" ? "I cannot reach the sleep guide yet. Please add the MindDo values to .env, then restart the app." : message === "invalid-key" ? "The AI key was rejected. Replace the MindDo values in .env, then restart the app." : message || "I could not reach the sleep guide. Please check the key and your internet connection, then try again.");
        }
        if (event.type === "done") finished = true;
      }
    }
    if (!fullAnswer) throw new Error("I could not reach the sleep guide. Please check the key and your internet connection, then try again.");
    renderSessions(saveSession({
      id: crypto.randomUUID(),
      kind: "session",
      label: "Tonight: guided reset",
      text: `${concern}${extra ? ` — ${extra}` : ""}`,
      createdAt: "Just now"
    }));
  } catch (error) {
    showError(error.name === "AbortError" ? "This is taking longer than expected. Please check the key and your internet connection, then try again." : (error.message || "I could not reach the sleep guide. Please check the key and try again."));
  } finally {
    clearTimeout(timeout);
    setLoading(false);
  }
});

document.querySelector("#start-over").addEventListener("click", () => {
  result.hidden = true;
  errorMessage.hidden = true;
  form.reset();
  document.querySelector("#coach-title").scrollIntoView({ behavior: "smooth", block: "center" });
});

breathingStart.addEventListener("click", startBreathing);
breathingStop.addEventListener("click", stopBreathing);
breathingCircle.addEventListener("click", () => {
  if (!breathingTimer) startBreathing();
});
soundStart.addEventListener("click", startCalmingSound);
soundStop.addEventListener("click", () => stopCalmingSound("The calming sound stopped."));

renderSessions();
