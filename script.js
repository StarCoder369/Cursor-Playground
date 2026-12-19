const canvas = document.querySelector("#playground");
const ctx = canvas.getContext("2d");

const startup = document.querySelector("#startup");
const settingsPanel = document.querySelector("#settings-panel");

const toolNumber = document.querySelector("#tool-number");
const toolName = document.querySelector("#tool-name");
const panelTitle = document.querySelector("#panel-title");
const subtoolIndicator = document.querySelector("#subtool-indicator");

const particleSettings = document.querySelector("#particle-settings");
const environmentSettings = document.querySelector("#environment-settings");
const placeholderSettings = document.querySelector("#placeholder-settings");

const customCursor = document.querySelector("#custom-cursor");
const cursorShape = document.querySelector("#cursor-shape");

const settingsToggle = document.querySelector("#settings-toggle");
const closeSettings = document.querySelector("#close-settings");

let width = window.innerWidth;
let height = window.innerHeight;

let particles = [];
let effectWaves = [];

let currentTool = "1";
let currentEffect = "push";

let lastFrame = performance.now();
let lastParticleCounterUpdate = 0;

let pointerDown = false;
let pointerX = 0;
let pointerY = 0;
let lastActionTime = 0;

// ========================================
// CONFIGURATION
// ========================================

const CLICK_COOLDOWN = 45; // Milliseconds

const colors = [
  "#ff4d6d",
  "#ffbe0b",
  "#3a86ff",
  "#8338ec",
  "#06d6a0",
  "#ffffff",
];

const defaultParticleSettings = {
  count: 25,
  size: 5,
  speed: 120,
  lifespan: 1.2,

  infiniteLifespan: false,
  maxParticles: 5000,

  gravityEnabled: false,
  gravity: 500,

  collisions: false,
  fade: true,

  randomColors: true,
  color: "#5265d8",
};

const defaultEffectSettings = {
  radius: 180,
  strength: 700,
  falloff: 2,
  showRadius: true,
};

let particleConfig = { ...defaultParticleSettings };
let effectConfig = { ...defaultEffectSettings };

// ========================================
// CANVAS
// ========================================

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ========================================
// TOOLS
// ========================================

const tools = {
  1: { name: "Particles", sides: 0 },
  2: { name: "Environment", sides: 3 },
  3: { name: "Tool 3", sides: 4 },
  4: { name: "Tool 4", sides: 5 },
  5: { name: "Tool 5", sides: 6 },
  6: { name: "Tool 6", sides: 7 },
  7: { name: "Tool 7", sides: 8 },
  8: { name: "Tool 8", sides: 9 },
  9: { name: "Tool 9", sides: 10 },
  0: { name: "Tool 10", sides: 11 },
};

const effects = ["push", "pull", "twist", "pulse"];

const effectNames = {
  push: "Push",
  pull: "Pull",
  twist: "Twist",
  pulse: "Pulse",
};

// ========================================
// CURSOR SHAPES
// ========================================

function createPolygon(sides) {
  const points = [];

  for (let i = 0; i < sides; i++) {
    const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;

    const x = 50 + Math.cos(angle) * 46;
    const y = 50 + Math.sin(angle) * 46;

    points.push(`${x}% ${y}%`);
  }

  return `polygon(${points.join(", ")})`;
}

function updateCursorShape() {
  const sides = tools[currentTool].sides;

  if (sides === 0) {
    cursorShape.style.clipPath = "none";
    cursorShape.style.borderRadius = "50%";
  } else {
    cursorShape.style.clipPath = createPolygon(sides);
    cursorShape.style.borderRadius = "0";
  }
}

// ========================================
// TOOL SELECTION
// ========================================

function selectTool(key) {
  if (!tools[key]) {
    return;
  }

  // Pressing 2 again cycles through environment effects.
  if (key === "2" && currentTool === "2") {
    const currentIndex = effects.indexOf(currentEffect);
    const nextIndex = (currentIndex + 1) % effects.length;

    selectEffect(effects[nextIndex]);
    return;
  }

  currentTool = key;

  const tool = tools[key];

  toolNumber.textContent = key;
  toolName.textContent = tool.name;
  panelTitle.textContent = tool.name;

  particleSettings.hidden = key !== "1";
  environmentSettings.hidden = key !== "2";
  placeholderSettings.hidden = key === "1" || key === "2";

  subtoolIndicator.hidden = key !== "2";

  updateCursorShape();

  if (key === "2") {
    updateEffectUI();
  }
}

function selectEffect(effect) {
  if (!effects.includes(effect)) {
    return;
  }

  currentEffect = effect;

  updateEffectUI();
}

function updateEffectUI() {
  subtoolIndicator.textContent = effectNames[currentEffect];

  document.querySelectorAll(".subtool-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.effect === currentEffect);
  });
}

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) {
    return;
  }

  if (e.target.matches("input, textarea, select")) {
    return;
  }

  if (/^[0-9]$/.test(e.key)) {
    selectTool(e.key);
  }

  if (e.key === "Escape") {
    settingsPanel.classList.remove("open");
  }
});

// ========================================
// SETTINGS PANEL
// ========================================

settingsToggle.addEventListener("click", () => {
  settingsPanel.classList.toggle("open");
});

closeSettings.addEventListener("click", () => {
  settingsPanel.classList.remove("open");
});

// ========================================
// PARTICLE SETTINGS
// ========================================

function updateRange(id, config, property, formatter) {
  const input = document.querySelector(`#${id}`);
  const output = document.querySelector(`#${id}-value`);

  input.addEventListener("input", () => {
    config[property] = Number(input.value);

    if (output) {
      output.textContent = formatter(config[property]);
    }
  });
}

function updateCheckbox(id, config, property, callback) {
  const input = document.querySelector(`#${id}`);

  input.addEventListener("change", () => {
    config[property] = input.checked;

    if (callback) {
      callback();
    }
  });
}

updateRange("particle-count", particleConfig, "count", (v) => v);
updateRange("particle-size", particleConfig, "size", (v) => `${v} px`);
updateRange("particle-speed", particleConfig, "speed", (v) => `${v} px`);
updateRange(
  "particle-lifespan",
  particleConfig,
  "lifespan",
  (v) => `${v.toFixed(1)} s`,
);
updateRange("gravity-strength", particleConfig, "gravity", (v) => v);
updateRange("max-particles", particleConfig, "maxParticles", (v) => v);

updateCheckbox("gravity-enabled", particleConfig, "gravityEnabled", () => {
  document.querySelector("#gravity-strength-setting").style.opacity =
    particleConfig.gravityEnabled ? "1" : "0.35";
});

updateCheckbox("collision-enabled", particleConfig, "collisions");
updateCheckbox("fade-enabled", particleConfig, "fade");

updateCheckbox("random-colors", particleConfig, "randomColors", () => {
  document.querySelector("#color-setting").style.opacity =
    particleConfig.randomColors ? "0.35" : "1";
});

updateCheckbox("infinite-lifespan", particleConfig, "infiniteLifespan", () => {
  document.querySelector("#lifespan-setting").style.opacity =
    particleConfig.infiniteLifespan ? "0.35" : "1";

  document.querySelector("#particle-lifespan").disabled =
    particleConfig.infiniteLifespan;
});

// Color picker

document.querySelector("#particle-color").addEventListener("input", (e) => {
  particleConfig.color = e.target.value;
});

// Reset particle settings

function resetParticleSettings() {
  particleConfig = { ...defaultParticleSettings };

  document.querySelector("#particle-count").value = particleConfig.count;
  document.querySelector("#particle-size").value = particleConfig.size;
  document.querySelector("#particle-speed").value = particleConfig.speed;
  document.querySelector("#particle-lifespan").value = particleConfig.lifespan;
  document.querySelector("#gravity-strength").value = particleConfig.gravity;
  document.querySelector("#max-particles").value = particleConfig.maxParticles;

  document.querySelector("#gravity-enabled").checked =
    particleConfig.gravityEnabled;
  document.querySelector("#collision-enabled").checked =
    particleConfig.collisions;
  document.querySelector("#fade-enabled").checked = particleConfig.fade;
  document.querySelector("#random-colors").checked =
    particleConfig.randomColors;
  document.querySelector("#infinite-lifespan").checked =
    particleConfig.infiniteLifespan;
  document.querySelector("#particle-color").value = particleConfig.color;

  document.querySelector("#particle-count-value").textContent =
    particleConfig.count;
  document.querySelector("#particle-size-value").textContent =
    `${particleConfig.size} px`;
  document.querySelector("#particle-speed-value").textContent =
    `${particleConfig.speed} px`;
  document.querySelector("#particle-lifespan-value").textContent =
    `${particleConfig.lifespan.toFixed(1)} s`;
  document.querySelector("#gravity-strength-value").textContent =
    particleConfig.gravity;
  document.querySelector("#max-particles-value").textContent =
    particleConfig.maxParticles;

  document.querySelector("#gravity-strength-setting").style.opacity = "0.35";
  document.querySelector("#color-setting").style.opacity = "0.35";
  document.querySelector("#lifespan-setting").style.opacity = "1";

  document.querySelector("#particle-lifespan").disabled = false;
}

document
  .querySelector("#reset-settings")
  .addEventListener("click", resetParticleSettings);

// Clear particles

document.querySelector("#clear-particles").addEventListener("click", () => {
  particles = [];
  updateParticleCounter();
});

// ========================================
// ENVIRONMENT SETTINGS
// ========================================

updateRange("effect-radius", effectConfig, "radius", (v) => `${v} px`);
updateRange("effect-strength", effectConfig, "strength", (v) => v);
updateRange("effect-falloff", effectConfig, "falloff", (v) => v.toFixed(1));

updateCheckbox("show-effect-radius", effectConfig, "showRadius");

document.querySelectorAll(".subtool-button").forEach((button) => {
  button.addEventListener("click", () => {
    selectEffect(button.dataset.effect);
  });
});

function resetEffectSettings() {
  effectConfig = { ...defaultEffectSettings };

  document.querySelector("#effect-radius").value = effectConfig.radius;
  document.querySelector("#effect-strength").value = effectConfig.strength;
  document.querySelector("#effect-falloff").value = effectConfig.falloff;
  document.querySelector("#show-effect-radius").checked =
    effectConfig.showRadius;

  document.querySelector("#effect-radius-value").textContent =
    `${effectConfig.radius} px`;
  document.querySelector("#effect-strength-value").textContent =
    effectConfig.strength;
  document.querySelector("#effect-falloff-value").textContent =
    effectConfig.falloff;
}

document
  .querySelector("#reset-effect-settings")
  .addEventListener("click", resetEffectSettings);

// ========================================
// CURSOR MOVEMENT
// ========================================

let mouseX = -100;
let mouseY = -100;

window.addEventListener("pointermove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  // Use the pointer's actual screen position.
  // Do not hide or reposition the cursor based on UI hover.
  customCursor.style.left = `${mouseX}px`;
  customCursor.style.top = `${mouseY}px`;
});

window.addEventListener("pointerdown", () => {
  customCursor.classList.add("clicking");
});

window.addEventListener("pointerup", () => {
  customCursor.classList.remove("clicking");
});

window.addEventListener("blur", () => {
  pointerDown = false;
  customCursor.classList.remove("clicking");
});

// ========================================
// PARTICLE CREATION
// ========================================

function createParticles(x, y) {
  const available = Math.max(0, particleConfig.maxParticles - particles.length);

  const amount = Math.min(particleConfig.count, available);

  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = particleConfig.speed * (0.4 + Math.random() * 0.8);

    particles.push({
      x,
      y,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: particleConfig.size * (0.6 + Math.random() * 0.8),

      age: 0,
      lifespan: particleConfig.lifespan * (0.75 + Math.random() * 0.5),

      color: particleConfig.randomColors
        ? colors[Math.floor(Math.random() * colors.length)]
        : particleConfig.color,
    });
  }
}

// ========================================
// ENVIRONMENT EFFECTS
// ========================================

function applyEnvironmentEffect(x, y) {
  const radius = effectConfig.radius;
  const strength = effectConfig.strength;
  const falloff = effectConfig.falloff;

  for (const p of particles) {
    const dx = p.x - x;
    const dy = p.y - y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance >= radius || distance < 0.001) {
      continue;
    }

    // Distance-based falloff.
    const normalizedDistance = 1 - distance / radius;
    const influence = Math.pow(normalizedDistance, falloff);

    const nx = dx / distance;
    const ny = dy / distance;

    // Convert strength into an instantaneous velocity change.
    const force = strength * influence * 0.025;

    switch (currentEffect) {
      case "push": {
        p.vx += nx * force;
        p.vy += ny * force;
        break;
      }

      case "pull": {
        p.vx -= nx * force;
        p.vy -= ny * force;
        break;
      }

      case "twist": {
        // Tangential force rotates particles around the center.
        p.vx += -ny * force;
        p.vy += nx * force;
        break;
      }

      case "pulse": {
        // A stronger outward burst with a sharper center.
        const pulseForce = force * 2.2;
        p.vx += nx * pulseForce;
        p.vy += ny * pulseForce;
        break;
      }
    }

    // Prevent extreme particle velocities.
    const maxSpeed = 2500;
    const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);

    if (speed > maxSpeed) {
      p.vx = (p.vx / speed) * maxSpeed;
      p.vy = (p.vy / speed) * maxSpeed;
    }
  }

  // Visual effect ring.
  effectWaves.push({
    x,
    y,
    radius: 0,
    maxRadius: radius,
    age: 0,
    lifespan: 0.35,
    color:
      currentEffect === "pull"
        ? "#64aaff"
        : currentEffect === "twist"
          ? "#c084fc"
          : currentEffect === "pulse"
            ? "#ffbe6d"
            : "#aaaaff",
  });
}

// ========================================
// INPUT AND CLICK COOLDOWN
// ========================================

function triggerCurrentTool(x, y) {
  if (currentTool === "1") {
    createParticles(x, y);
  }

  if (currentTool === "2") {
    applyEnvironmentEffect(x, y);
  }
}

function tryTriggerAction(now) {
  if (now - lastActionTime < CLICK_COOLDOWN) {
    return;
  }

  lastActionTime = now;

  triggerCurrentTool(pointerX, pointerY);
}

canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) {
    return;
  }

  pointerDown = true;

  pointerX = e.clientX;
  pointerY = e.clientY;

  startup.classList.add("hidden");

  tryTriggerAction(performance.now());

  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
  if (!pointerDown) {
    return;
  }

  pointerX = e.clientX;
  pointerY = e.clientY;
});

canvas.addEventListener("pointerup", () => {
  pointerDown = false;
});

canvas.addEventListener("pointercancel", () => {
  pointerDown = false;
});

// ========================================
// PARTICLE PHYSICS
// ========================================

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.age += dt;

    // Lifetime

    if (!particleConfig.infiniteLifespan && p.age >= p.lifespan) {
      particles.splice(i, 1);
      continue;
    }

    // Gravity

    if (particleConfig.gravityEnabled) {
      p.vy += particleConfig.gravity * dt;
    }

    // Movement

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Screen collisions

    if (particleConfig.collisions) {
      const bounce = 0.7;

      if (p.x - p.size < 0) {
        p.x = p.size;
        p.vx = Math.abs(p.vx) * bounce;
      }

      if (p.x + p.size > width) {
        p.x = width - p.size;
        p.vx = -Math.abs(p.vx) * bounce;
      }

      if (p.y - p.size < 0) {
        p.y = p.size;
        p.vy = Math.abs(p.vy) * bounce;
      }

      if (p.y + p.size > height) {
        p.y = height - p.size;
        p.vy = -Math.abs(p.vy) * bounce;
      }
    }
  }
}

// ========================================
// PARTICLE RENDERING
// ========================================

function drawParticles() {
  for (const p of particles) {
    let progress = p.age / p.lifespan;

    // Infinite particles never fade due to age.
    const opacity = particleConfig.infiniteLifespan
      ? 1
      : particleConfig.fade
        ? Math.max(0, 1 - progress)
        : 1;

    const size =
      particleConfig.fade && !particleConfig.infiniteLifespan
        ? p.size * (1 - progress * 0.35)
        : p.size;

    ctx.globalAlpha = opacity;

    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0, size), 0, Math.PI * 2);

    ctx.fillStyle = p.color;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ========================================
// EFFECT VISUALS
// ========================================

function updateEffectWaves(dt) {
  for (let i = effectWaves.length - 1; i >= 0; i--) {
    const wave = effectWaves[i];

    wave.age += dt;

    if (wave.age >= wave.lifespan) {
      effectWaves.splice(i, 1);
      continue;
    }

    const progress = wave.age / wave.lifespan;

    wave.radius = wave.maxRadius * progress;
  }
}

function drawEffectWaves() {
  for (const wave of effectWaves) {
    const progress = wave.age / wave.lifespan;

    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);

    ctx.strokeStyle = wave.color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 1 - progress;

    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

function drawEffectRadius() {
  if (currentTool !== "2" || !effectConfig.showRadius) {
    return;
  }

  if (mouseX < 0 || mouseY < 0) {
    return;
  }

  const colors = {
    push: "170, 170, 255",
    pull: "100, 170, 255",
    twist: "192, 132, 252",
    pulse: "255, 190, 109",
  };

  const color = colors[currentEffect];

  ctx.beginPath();
  ctx.arc(mouseX, mouseY, effectConfig.radius, 0, Math.PI * 2);

  ctx.fillStyle = `rgba(${color}, 0.025)`;
  ctx.fill();

  ctx.strokeStyle = `rgba(${color}, 0.25)`;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
}

// ========================================
// PARTICLE COUNTER
// ========================================

function updateParticleCounter() {
  document.querySelector("#particle-counter").textContent =
    `${particles.length.toLocaleString()} / ${particleConfig.maxParticles.toLocaleString()}`;
}

// ========================================
// MAIN LOOP
// ========================================

function animate(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.033);

  lastFrame = now;

  ctx.clearRect(0, 0, width, height);

  // Repeated input uses the same cooldown as individual clicks.
  if (pointerDown) {
    tryTriggerAction(now);
  }

  // Physics always runs, regardless of selected tool.
  updateParticles(dt);
  updateEffectWaves(dt);

  // Render
  drawParticles();
  drawEffectWaves();
  drawEffectRadius();

  // Update UI occasionally instead of every frame.
  if (now - lastParticleCounterUpdate > 200) {
    updateParticleCounter();
    lastParticleCounterUpdate = now;
  }

  requestAnimationFrame(animate);
}

// ========================================
// INITIALIZATION
// ========================================

selectTool("1");
updateEffectUI();
updateParticleCounter();

requestAnimationFrame(animate);
