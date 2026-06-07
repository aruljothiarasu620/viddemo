// RFID Smart Attendance System - Interactive Presentation Engine
// Designed with futuristic cybernetics and immersive audio

const scenes = [
  {
    id: 0,
    title: "Introduction",
    desc: "RFID Smart Attendance System Title Screen",
    voiceOver: "Introducing the RFID Smart Attendance System, an intelligent solution designed to automate student attendance tracking and provide real-time notifications to both schools and parents.",
    duration: 10,
    type: "intro",
    onEnter: () => {
      initIntroCanvas();
      playIntroSweep();
    },
    onExit: () => {
      cancelIntroCanvas();
    }
  },
  {
    id: 1,
    title: "Campus Entrance",
    desc: "School campus aerial view and arrivals",
    voiceOver: "Every school day begins with students arriving safely at the campus.",
    duration: 6,
    type: "standard",
    onEnter: () => {},
    onExit: () => {}
  },
  {
    id: 2,
    title: "Bus Standing Near Gate",
    desc: "School bus waiting at entrance with visible signboard",
    voiceOver: "The school bus arrives at the school entrance.",
    duration: 5,
    type: "standard",
    onEnter: () => {},
    onExit: () => {}
  },
  {
    id: 3,
    title: "Bus Entering School",
    desc: "School gate opens and bus enters campus",
    voiceOver: "As the bus enters the campus, the attendance process is ready to begin.",
    duration: 6,
    type: "standard",
    onEnter: () => {},
    onExit: () => {}
  },
  {
    id: 4,
    title: "Students get down from Bus",
    desc: "Bus stops and students walk to school building",
    voiceOver: "Students safely arrive and proceed toward the campus entry point.",
    duration: 6,
    type: "standard",
    onEnter: () => {},
    onExit: () => {}
  },
  {
    id: 5,
    title: "Girl Walking to Reader",
    desc: "Girl walking with RFID card on a lanyard",
    voiceOver: "Each student carries a unique RFID-enabled identification card.",
    duration: 6,
    type: "standard",
    onEnter: () => {},
    onExit: () => {}
  },
  {
    id: 6,
    title: "RFID Card Tap",
    desc: "Close-up of student card tap on RFID reader",
    voiceOver: "With a simple tap, attendance is captured instantly and accurately.",
    duration: 7,
    type: "tap-scene",
    onEnter: () => {
      // Automatic simulation inside player: tap card after 1.8 seconds
      window.scene6Timeout = setTimeout(() => {
        triggerRFIDTapEffect();
      }, 1800);
    },
    onExit: () => {
      clearTimeout(window.scene6Timeout);
      const overlay = document.getElementById("scene6-tap-overlay");
      overlay.classList.remove("triggered");
    }
  },
  {
    id: 7,
    title: "Split Screen Notification",
    desc: "Real-time updates on admin dashboard and parent phone",
    voiceOver: "The attendance record is instantly updated in the attendance management system while parents receive real-time confirmation of their child's arrival.",
    duration: 9,
    type: "standard",
    onEnter: () => {
      // Simulate database sync and parent push notification in the sandbox console
      window.scene7Timeout1 = setTimeout(() => {
        playBeep(1200, 0.05, "sine");
        addSandboxLog("Database Sync: PRIYA SHARMA tagged PRESENT (Grade 8-A)", "success");
      }, 1200);

      window.scene7Timeout2 = setTimeout(() => {
        playNotificationSound();
        addSandboxLog("SMS gateway: Notification pushed to mobile +91 98XXX XXXXX", "system");
      }, 2400);
    },
    onExit: () => {
      clearTimeout(window.scene7Timeout1);
      clearTimeout(window.scene7Timeout2);
    }
  },
  {
    id: 8,
    title: "Conclusion",
    desc: "Summary of key systems features & RFID benefits",
    voiceOver: "In conclusion, the RFID Smart Attendance System delivers automated, secure, and real-time monitoring to enhance student safety, eliminate manual errors, and provide absolute peace of mind for both schools and parents.",
    duration: 10,
    type: "conclusion",
    onEnter: () => {
      // Trigger canvas burst or local grids
      playIntroSweep();
    },
    onExit: () => {}
  }
];

// Application State
let currentSceneIndex = 0;
let isPlaying = false;
let isMuted = false;
let autoAdvance = true;
let audioCtx = null;
let currentUtterance = null;
let timelineInterval = null;
let sceneTimeElapsed = 0; // in seconds
let voiceList = [];
let speechSynth = window.speechSynthesis;

// Canvas Background variables
let bgCanvas, bgCtx;
let bgAnimationId;
let bgParticles = [];

// Intro Scene Canvas variables
let introCanvas, introCtx;
let introAnimationId;
let introParticles = [];

// DOM Elements
const viewport = document.getElementById("player-viewport");
const narrationText = document.getElementById("narration-text");
const timeCurrent = document.getElementById("time-current");
const timeTotal = document.getElementById("time-total");
const timelineFill = document.getElementById("timeline-fill");
const timelineThumb = document.getElementById("timeline-thumb");
const btnPrev = document.getElementById("btn-prev");
const btnPlay = document.getElementById("btn-play");
const btnNext = document.getElementById("btn-next");
const btnMute = document.getElementById("btn-mute");
const toggleAutoPlay = document.getElementById("toggle-auto-play");
const voiceSelect = document.getElementById("voice-select");
const sceneMenuList = document.getElementById("scene-menu-list");
const sandboxBtnTap = document.getElementById("btn-sandbox-tap");
const sandboxLogs = document.getElementById("sandbox-console-logs");
const voiceIndicator = document.getElementById("voice-indicator");
const speechModeLabel = document.getElementById("speech-mode-label");

// Initialize application on load
window.addEventListener("DOMContentLoaded", () => {
  setupGlobalCanvas();
  buildSidebarMenu();
  loadScene(0);
  setupEventListeners();
  initVoices();
  
  if (speechSynth.onvoiceschanged !== undefined) {
    speechSynth.onvoiceschanged = initVoices;
  }
});

// Setup ambient / continuous background particle stream
function setupGlobalCanvas() {
  bgCanvas = document.getElementById("grid-canvas");
  bgCtx = bgCanvas.getContext("2d");
  
  resizeGlobalCanvas();
  window.addEventListener("resize", resizeGlobalCanvas);
  
  // Create nodes
  const particleCount = Math.min(60, Math.floor((bgCanvas.width * bgCanvas.height) / 20000));
  for (let i = 0; i < particleCount; i++) {
    bgParticles.push({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      color: i % 4 === 0 ? "rgba(168, 85, 247, 0.4)" : "rgba(0, 229, 255, 0.3)"
    });
  }
  
  drawGlobalCanvas();
}

function resizeGlobalCanvas() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}

function drawGlobalCanvas() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  
  // Draw glowing grid lines
  bgCtx.strokeStyle = "rgba(0, 229, 255, 0.03)";
  bgCtx.lineWidth = 1;
  const gridSize = 80;
  for (let x = 0; x < bgCanvas.width; x += gridSize) {
    bgCtx.beginPath();
    bgCtx.moveTo(x, 0);
    bgCtx.lineTo(x, bgCanvas.height);
    bgCtx.stroke();
  }
  for (let y = 0; y < bgCanvas.height; y += gridSize) {
    bgCtx.beginPath();
    bgCtx.moveTo(0, y);
    bgCtx.lineTo(bgCanvas.width, y);
    bgCtx.stroke();
  }
  
  // Draw and connect particles
  bgCtx.lineWidth = 0.5;
  for (let i = 0; i < bgParticles.length; i++) {
    const p = bgParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    
    // Bounce boundaries
    if (p.x < 0 || p.x > bgCanvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > bgCanvas.height) p.vy *= -1;
    
    bgCtx.fillStyle = p.color;
    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    bgCtx.fill();
    
    // Connect particles nearby
    for (let j = i + 1; j < bgParticles.length; j++) {
      const p2 = bgParticles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
      if (dist < 120) {
        const alpha = (1 - dist / 120) * 0.15;
        bgCtx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y);
        bgCtx.lineTo(p2.x, p2.y);
        bgCtx.stroke();
      }
    }
  }
  
  bgAnimationId = requestAnimationFrame(drawGlobalCanvas);
}

// Lazy Audio Context Setup
function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    startAmbientHum();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Web Audio API Ambient Hum
let ambientOsc1, ambientOsc2, ambientGain;
function startAmbientHum() {
  try {
    ambientOsc1 = audioCtx.createOscillator();
    ambientOsc2 = audioCtx.createOscillator();
    ambientGain = audioCtx.createGain();
    const lpFilter = audioCtx.createBiquadFilter();

    ambientOsc1.type = "sine";
    ambientOsc1.frequency.setValueAtTime(55, audioCtx.currentTime); // A1 note
    
    ambientOsc2.type = "sawtooth";
    ambientOsc2.frequency.setValueAtTime(55.2, audioCtx.currentTime); // Slight detune

    lpFilter.type = "lowpass";
    lpFilter.frequency.setValueAtTime(80, audioCtx.currentTime); // Keep it deep

    ambientGain.gain.setValueAtTime(0.005, audioCtx.currentTime); // Quiet

    ambientOsc1.connect(lpFilter);
    ambientOsc2.connect(lpFilter);
    lpFilter.connect(ambientGain);
    ambientGain.connect(audioCtx.destination);

    ambientOsc1.start();
    ambientOsc2.start();
  } catch (e) {
    console.warn("Could not start ambient hum: ", e);
  }
}

function updateAmbientHumVolume() {
  if (!ambientGain) return;
  const targetVolume = (isPlaying && !isMuted) ? 0.008 : 0.0;
  ambientGain.gain.setTargetAtTime(targetVolume, audioCtx.currentTime, 0.5);
}

// Web Audio Synthesizer: Simple Beep
function playBeep(freq, duration, type = "sine") {
  if (!audioCtx || isMuted) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Beep synthesis failed: ", e);
  }
}

// Web Audio Synthesizer: Chime
function playSuccessChime() {
  if (!audioCtx || isMuted) return;
  try {
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
    notes.forEach((freq, index) => {
      const time = now + index * 0.08;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(time);
      osc.stop(time + 0.45);
    });
  } catch(e) {
    console.warn("Chime synthesis failed: ", e);
  }
}

// Web Audio Synthesizer: Phone Notification
function playNotificationSound() {
  if (!audioCtx || isMuted) return;
  try {
    const now = audioCtx.currentTime;
    // Two rapid bell-like rings
    [880, 1109].forEach((freq, idx) => {
      const time = now + idx * 0.06;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0.06, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(time);
      osc.stop(time + 0.3);
    });
  } catch (e) {
    console.warn("Notification synthesis failed: ", e);
  }
}

// Web Audio Synthesizer: Cyber sweep
function playIntroSweep() {
  if (!audioCtx || isMuted) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 1.8);
    
    filter.type = "bandpass";
    filter.Q.setValueAtTime(5, now);
    filter.frequency.setValueAtTime(100, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 1.8);
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(now);
    osc.stop(now + 1.85);
  } catch (e) {
    console.warn("Cyber sweep synthesis failed: ", e);
  }
}

// Speech Synthesis setup
function initVoices() {
  if (!speechSynth) return;
  voiceList = speechSynth.getVoices();
  
  if (voiceSelect) {
    // Clear select
    voiceSelect.innerHTML = "";
  }
  
  let englishVoices = voiceList.filter(v => v.lang.startsWith("en"));
  
  if (englishVoices.length === 0) {
    englishVoices = voiceList; // fallback
  }

  englishVoices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    if (voice.name.includes("Google") && voice.lang === "en-US") {
      option.selected = true;
    } else if (index === 0) {
      option.selected = true;
    }
    if (voiceSelect) {
      voiceSelect.appendChild(option);
    }
  });
}

// Scene loading & navigation
function loadScene(index) {
  if (index < 0 || index >= scenes.length) return;
  
  // Exit callback of previous scene
  scenes[currentSceneIndex].onExit();
  
  // Update state
  currentSceneIndex = index;
  sceneTimeElapsed = 0;
  
  // Update viewport scene classes
  const activeScene = viewport.querySelector(".viewport-scene.active");
  if (activeScene) activeScene.classList.remove("active");
  
  const targetScene = document.getElementById(`scene-${index}`);
  targetScene.classList.add("active");
  
  // Update sidebar menu items
  if (sceneMenuList) {
    const menuItems = sceneMenuList.querySelectorAll(".scene-nav-item");
    menuItems.forEach((item, idx) => {
      item.classList.remove("active");
      if (idx === index) {
        item.classList.add("active");
        item.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else if (idx < index) {
        item.classList.add("completed");
      } else {
        item.classList.remove("completed");
      }
    });
  }
  
  // Enter callback of new scene
  scenes[index].onEnter();
  
  // Update timeline calculations
  updateTimelineDisplay();
  
  // Trigger speech/subtitles
  speakScene(scenes[index]);
}

// Narrate scene script
let subtitleTimer = null;
function speakScene(scene) {
  // Clear current typing timers
  if (subtitleTimer) clearInterval(subtitleTimer);
  
  // Sync voice indicator
  if (isPlaying && !isMuted) {
    voiceIndicator.classList.add("playing");
  } else {
    voiceIndicator.classList.remove("playing");
  }

  // Set initial text display
  narrationText.textContent = "";
  
  // Speak voiceover
  if (isPlaying && !isMuted && speechSynth) {
    speechSynth.cancel(); // cancel current spoken text
    
    currentUtterance = new SpeechSynthesisUtterance(scene.voiceOver);
    let selectedVoiceName = "default";
    if (voiceSelect) {
      selectedVoiceName = voiceSelect.value;
    } else {
      // Find a good default voice from voiceList
      const googleVoice = voiceList.find(v => v.name.includes("Google") && v.lang === "en-US");
      if (googleVoice) {
        selectedVoiceName = googleVoice.name;
      } else {
        const enVoice = voiceList.find(v => v.lang.startsWith("en"));
        if (enVoice) {
          selectedVoiceName = enVoice.name;
        }
      }
    }
    const voice = voiceList.find(v => v.name === selectedVoiceName);
    if (voice) {
      currentUtterance.voice = voice;
    }
    
    currentUtterance.rate = 1.05; // Slightly faster for clarity
    currentUtterance.pitch = 1.0;
    
    currentUtterance.onerror = (e) => {
      console.warn("Speech synthesis error: ", e);
      typeText(scene.voiceOver, scene.duration * 1000);
    };
    
    currentUtterance.onend = () => {
      if (isPlaying && autoAdvance) {
        // Wait a slight beat (1s) before advancing automatically
        setTimeout(() => {
          if (isPlaying && currentSceneIndex === scene.id) {
            navigateNext();
          }
        }, 1200);
      }
    };
    
    speechSynth.speak(currentUtterance);
    
    // Type matching words alongside Speech if possible, or just print it nicely
    typeText(scene.voiceOver, scene.duration * 1000);
  } else {
    // If paused, muted, or TTS unsupported: just do the typing animation
    typeText(scene.voiceOver, scene.duration * 1000);
  }
}

// Typing Text Effect
function typeText(text, totalDurationMs) {
  const words = text.split(" ");
  let currentWordIdx = 0;
  
  // Speed of typing relative to duration
  const intervalMs = Math.max(50, Math.floor(totalDurationMs / (words.length + 5)));
  
  narrationText.textContent = "";
  
  subtitleTimer = setInterval(() => {
    if (currentWordIdx < words.length) {
      narrationText.textContent += (currentWordIdx === 0 ? "" : " ") + words[currentWordIdx];
      currentWordIdx++;
    } else {
      clearInterval(subtitleTimer);
    }
  }, intervalMs);
}

// Playback Logic
function playPresentation() {
  if (isPlaying) return;
  
  initAudioContext();
  isPlaying = true;
  btnPlay.innerHTML = "&#9208;"; // Pause symbol
  btnPlay.title = "Pause presentation";
  btnPlay.classList.add("playing");
  
  updateAmbientHumVolume();
  
  // Resume TTS if paused
  if (speechSynth && speechSynth.paused) {
    speechSynth.resume();
  } else {
    // Reload scene speech
    speakScene(scenes[currentSceneIndex]);
  }
  
  // Start timeline clock
  timelineInterval = setInterval(() => {
    sceneTimeElapsed += 0.25;
    updateTimelineDisplay();
    
    // If auto-advance is on and we aren't using TTS (or TTS fails/is muted)
    // Advance scene when time limit is reached
    const threshold = scenes[currentSceneIndex].duration;
    if (sceneTimeElapsed >= threshold) {
      if (autoAdvance) {
        navigateNext();
      } else {
        pausePresentation();
      }
    }
  }, 250);
}

function pausePresentation() {
  if (!isPlaying) return;
  
  isPlaying = false;
  btnPlay.innerHTML = "&#9658;"; // Play symbol
  btnPlay.title = "Play presentation";
  btnPlay.classList.remove("playing");
  
  updateAmbientHumVolume();
  
  if (timelineInterval) clearInterval(timelineInterval);
  
  if (speechSynth) {
    speechSynth.pause();
  }
  
  voiceIndicator.classList.remove("playing");
}

function navigateNext() {
  if (currentSceneIndex < scenes.length - 1) {
    loadScene(currentSceneIndex + 1);
  } else {
    // Wrap around to beginning or pause
    pausePresentation();
    loadScene(0);
  }
}

function navigatePrev() {
  if (currentSceneIndex > 0) {
    loadScene(currentSceneIndex - 1);
  } else {
    loadScene(scenes.length - 1); // wrap to end
  }
}

function updateTimelineDisplay() {
  const currentScene = scenes[currentSceneIndex];
  const progressPercent = Math.min(100, (sceneTimeElapsed / currentScene.duration) * 100);
  
  if (timelineFill) timelineFill.style.width = `${progressPercent}%`;
  if (timelineThumb) timelineThumb.style.left = `${progressPercent}%`;
  
  // Display timecode
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };
  
  if (timeCurrent) timeCurrent.textContent = formatTime(sceneTimeElapsed);
  if (timeTotal) timeTotal.textContent = formatTime(currentScene.duration);
}

// Side Menu Builder
function buildSidebarMenu() {
  if (!sceneMenuList) return;
  sceneMenuList.innerHTML = "";
  scenes.forEach((scene, index) => {
    const item = document.createElement("li");
    item.className = "scene-nav-item";
    if (index === 0) item.className += " active";
    
    item.innerHTML = `
      <div class="scene-nav-num">${index}</div>
      <div class="scene-nav-details">
        <div class="scene-nav-title">${scene.title}</div>
        <div class="scene-nav-desc">${scene.desc}</div>
      </div>
      <div class="scene-nav-status">&bull;</div>
    `;
    
    item.addEventListener("click", () => {
      initAudioContext();
      const wasPlaying = isPlaying;
      pausePresentation();
      loadScene(index);
      if (wasPlaying) {
        // Keep playing state
        setTimeout(playPresentation, 100);
      }
    });
    
    sceneMenuList.appendChild(item);
  });
}

// Event Bindings
function setupEventListeners() {
  if (btnPlay) {
    btnPlay.addEventListener("click", () => {
      if (isPlaying) {
        pausePresentation();
      } else {
        playPresentation();
      }
    });
  }
  
  if (btnNext) {
    btnNext.addEventListener("click", () => {
      initAudioContext();
      const wasPlaying = isPlaying;
      pausePresentation();
      navigateNext();
      if (wasPlaying) setTimeout(playPresentation, 100);
    });
  }
  
  if (btnPrev) {
    btnPrev.addEventListener("click", () => {
      initAudioContext();
      const wasPlaying = isPlaying;
      pausePresentation();
      navigatePrev();
      if (wasPlaying) setTimeout(playPresentation, 100);
    });
  }
  
  if (btnMute) {
    btnMute.addEventListener("click", () => {
      isMuted = !isMuted;
      if (isMuted) {
        btnMute.innerHTML = "&#128263;"; // Muted icon
        btnMute.style.color = "var(--accent-red)";
        if (speechModeLabel) speechModeLabel.textContent = "TTS: Muted";
        if (speechSynth) speechSynth.cancel();
        if (voiceIndicator) voiceIndicator.classList.remove("playing");
      } else {
        btnMute.innerHTML = "&#128266;"; // Loud icon
        btnMute.style.color = "var(--accent-cyan)";
        if (speechModeLabel) speechModeLabel.textContent = "TTS: Active";
        initAudioContext();
        if (isPlaying) {
          speakScene(scenes[currentSceneIndex]);
        }
      }
      updateAmbientHumVolume();
    });
  }
  
  if (toggleAutoPlay) {
    toggleAutoPlay.addEventListener("change", (e) => {
      autoAdvance = e.target.checked;
    });
  }
  
  if (voiceSelect) {
    voiceSelect.addEventListener("change", () => {
      initAudioContext();
      if (isPlaying && !isMuted) {
        speakScene(scenes[currentSceneIndex]);
      }
    });
  }
  
  // Timeline scrubbing (clicking on progress track)
  const timelineTrack = document.getElementById("timeline-track");
  if (timelineTrack) {
    timelineTrack.addEventListener("click", (e) => {
      initAudioContext();
      const rect = timelineTrack.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      
      const currentScene = scenes[currentSceneIndex];
      sceneTimeElapsed = currentScene.duration * ratio;
      updateTimelineDisplay();
      
      if (isPlaying) {
        // Restart speech from this point if possible, or just restart full scene narration
        speakScene(currentScene);
      }
    });
  }

  // Sandbox tap card button
  if (sandboxBtnTap) {
    sandboxBtnTap.addEventListener("click", () => {
      initAudioContext();
      triggerRFIDTapEffect();
    });
  }
}

// Scene 6 Tapping Simulation Effect
function triggerRFIDTapEffect() {
  const overlay = document.getElementById("scene6-tap-overlay");
  
  // Play synthesized C-Major success chime
  playBeep(2400, 0.08, "square"); // sharp scan beep
  setTimeout(playSuccessChime, 120);

  // Add console log
  const now = new Date();
  const timeStr = now.toTimeString().split(" ")[0];
  addSandboxLog("RFID Reader: Card scanned - TagID 8C:E5:A2:3B", "system");
  
  // Highlight viewport if in Scene 6
  if (currentSceneIndex === 6) {
    overlay.classList.add("triggered");
    addSandboxLog("System response: Attendance recorded for PRIYA SHARMA", "success");
    
    // Auto clear overlay after scene duration or 4s
    setTimeout(() => {
      overlay.classList.remove("triggered");
    }, 4000);
  } else {
    // If not in Scene 6, just show a temporary popup overlay and log
    addSandboxLog("System response: Virtual scanner card tap processed successfully.", "success");
    
    // Alert user visually by temporarily flashing the status dot
    const statusDot = document.querySelector(".status-dot");
    if (statusDot) {
      statusDot.style.backgroundColor = "var(--accent-cyan)";
      statusDot.style.boxShadow = "var(--glow-cyan)";
      setTimeout(() => {
        statusDot.style.backgroundColor = "var(--accent-green)";
        statusDot.style.boxShadow = "0 0 8px var(--accent-green)";
      }, 1000);
    }
  }
}

// Utility: Add Sandbox Logs
function addSandboxLog(message, type = "") {
  if (!sandboxLogs) return;
  const row = document.createElement("div");
  row.className = "console-log-row";
  
  const now = new Date();
  const timeStr = now.toTimeString().split(" ")[0];
  
  row.innerHTML = `
    <span class="console-time">[${timeStr}]</span>
    <span class="console-msg ${type}">${message}</span>
  `;
  
  sandboxLogs.appendChild(row);
  sandboxLogs.scrollTop = sandboxLogs.scrollHeight; // Scroll to bottom
}

// Intro Scene Specific Particle Animation (Circuit Node Grid)
function initIntroCanvas() {
  introCanvas = document.getElementById("intro-canvas");
  if (!introCanvas) return;
  introCtx = introCanvas.getContext("2d");
  
  resizeIntroCanvas();
  window.addEventListener("resize", resizeIntroCanvas);
  
  // Build circuits particles
  introParticles = [];
  const particleCount = 45;
  for (let i = 0; i < particleCount; i++) {
    introParticles.push({
      x: Math.random() * introCanvas.width,
      y: Math.random() * introCanvas.height,
      targetX: Math.random() * introCanvas.width,
      targetY: Math.random() * introCanvas.height,
      speed: Math.random() * 1.5 + 0.5,
      color: i % 3 === 0 ? "var(--accent-cyan)" : "var(--accent-purple)",
      radius: Math.random() * 3 + 1,
      connections: []
    });
  }
  
  drawIntroCanvas();
}

function resizeIntroCanvas() {
  if (!introCanvas) return;
  introCanvas.width = introCanvas.parentElement.clientWidth;
  introCanvas.height = introCanvas.parentElement.clientHeight;
}

function drawIntroCanvas() {
  if (!introCanvas) return;
  
  introCtx.fillStyle = "rgba(5, 6, 15, 0.15)"; // trails
  introCtx.fillRect(0, 0, introCanvas.width, introCanvas.height);
  
  // Move particles in orthogonal paths (glowing circuit board look)
  for (let i = 0; i < introParticles.length; i++) {
    const p = introParticles[i];
    
    // Smooth stepping towards target coordinates
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    
    if (Math.abs(dx) > 2) {
      p.x += Math.sign(dx) * p.speed;
    } else if (Math.abs(dy) > 2) {
      p.y += Math.sign(dy) * p.speed;
    } else {
      // Create a new orthogonal target
      if (Math.random() > 0.5) {
        p.targetX = Math.random() * introCanvas.width;
      } else {
        p.targetY = Math.random() * introCanvas.height;
      }
    }
    
    // Draw circuit node
    introCtx.fillStyle = p.color;
    introCtx.shadowBlur = 10;
    introCtx.shadowColor = p.color;
    introCtx.beginPath();
    introCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    introCtx.fill();
    introCtx.shadowBlur = 0; // reset
    
    // Connect to nearby nodes orthogonally
    for (let j = i + 1; j < introParticles.length; j++) {
      const p2 = introParticles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
      if (dist < 100) {
        introCtx.strokeStyle = "rgba(0, 229, 255, 0.05)";
        introCtx.beginPath();
        introCtx.moveTo(p.x, p.y);
        // Draw L-shape circuit line
        introCtx.lineTo(p2.x, p.y);
        introCtx.lineTo(p2.x, p2.y);
        introCtx.stroke();
      }
    }
  }
  
  introAnimationId = requestAnimationFrame(drawIntroCanvas);
}

function cancelIntroCanvas() {
  if (introAnimationId) {
    cancelAnimationFrame(introAnimationId);
    introAnimationId = null;
  }
}
