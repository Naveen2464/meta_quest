import { XRExperience } from "/src/core/XRExperience.js";

const experience = new XRExperience({
  container: document.getElementById("app"),
  statusElement: document.getElementById("status-text"),
  sessionLabel: document.getElementById("session-label"),
  endSessionButton: document.getElementById("end-session-button"),
  fullscreenButton: document.getElementById("fullscreen-button"),
});

experience.init().catch((error) => {
  console.error(error);
  document.getElementById("status-text").textContent = `Initialization failed: ${error.message}`;
});
