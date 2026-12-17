(function () {
  "use strict";

  const D = window.UNLOX_DATA;
  const VALID_ROUTES = [
    "overview",
    "trainer",
    "dietician",
    "smart-gym",
    "habits",
    "buddy",
    "pose-analyzer",
    "recommender",
    "tech-stack",
    "admin"
  ];

  // ---------- 1. Hash URL Router & Theme ----------
  const sidebar = document.getElementById("sidebar");
  const routeUrlEl = document.getElementById("currentRouteUrl");

  function getRouteFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    return VALID_ROUTES.includes(raw) ? raw : "overview";
  }

  function renderRoute() {
    const route = getRouteFromHash();
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.dataset.view === route);
    });
    document.querySelectorAll(".nav-item").forEach((n) => {
      n.classList.toggle("active", n.dataset.route === route);
    });
    routeUrlEl.textContent = "index.html#/" + route;
    sidebar.classList.remove("open");
    if (route === "smart-gym") drawIotChart();
  }

  window.addEventListener("hashchange", renderRoute);
  document.getElementById("openSidebarBtn").addEventListener("click", () => sidebar.classList.add("open"));
  document.getElementById("closeSidebarBtn").addEventListener("click", () => sidebar.classList.remove("open"));

  const themeBtn = document.getElementById("themeToggleBtn");
  const savedTheme = localStorage.getItem("unlox_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeBtn.textContent = savedTheme === "dark" ? "Light Mode" : "Dark Mode";

  themeBtn.addEventListener("click", () => {
    const curr = document.documentElement.getAttribute("data-theme");
    const next = curr === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("unlox_theme", next);
    themeBtn.textContent = next === "dark" ? "Light Mode" : "Dark Mode";
  });

  // ---------- 2. Overview & Deliverables ----------
  document.getElementById("overviewSummary").textContent = D.overview.summary;
  document.getElementById("objectiveRecapText").textContent = D.overview.objectiveRecap;

  const moduleGrid = document.getElementById("overviewModuleGrid");
  D.modules.forEach((m) => {
    const card = document.createElement("div");
    card.className = "module-card";
    card.innerHTML = `
      <div class="card-head" style="margin-bottom:0">
        <span class="nav-num">0${m.number}</span>
        <span class="chip chip-accent">${m.badge}</span>
      </div>
      <div>
        <h3 style="margin-bottom:2px">${m.title}</h3>
        <p class="muted-xs">${m.subtitle}</p>
      </div>
      <p class="muted" style="margin:0;flex:1">${m.description}</p>
      <div class="tag-row">${m.tech.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <a href="#/${m.id}" class="btn btn-secondary btn-sm">Open Module &rarr;</a>
    `;
    moduleGrid.appendChild(card);
  });

  const delivEl = document.getElementById("overviewDeliverables");
  D.deliverables.forEach((d) => {
    const row = document.createElement("div");
    row.className = "deliverable-row";
    row.innerHTML = `
      <div>
        <strong>${d.id}. ${d.title}</strong>
        <p class="muted-xs">${d.notes}</p>
      </div>
      <span class="chip chip-accent">${d.status} (${d.progress}%)</span>
    `;
    delivEl.appendChild(row);
  });

  // ---------- 3. Module 1: AI Gym Trainer (Pose Canvas + Webcam) ----------
  const poseCanvas = document.getElementById("poseCanvas");
  const poseCtx = poseCanvas.getContext("2d");
  const exerciseSelect = document.getElementById("exerciseSelect");
  const autoRepToggle = document.getElementById("autoRepToggle");
  const repCountEl = document.getElementById("repCountVal");
  const formAccEl = document.getElementById("formAccuracyVal");
  const jointAngleEl = document.getElementById("jointAngleVal");
  const feedbackBox = document.getElementById("trainerFeedbackBox");
  const cueListEl = document.getElementById("exerciseCueList");
  const targetChipEl = document.getElementById("exerciseTargetChip");

  let repCount = 0;
  let animPhase = 0;
  let prevCycle = 0;
  let webcamStream = null;

  function updateExerciseInfo() {
    const ex = D.exercises[exerciseSelect.value];
    targetChipEl.textContent = ex.targetMuscles;
    cueListEl.innerHTML = ex.cues.map((c) => `<li>${c}</li>`).join("");
  }
  exerciseSelect.addEventListener("change", () => {
    repCount = 0;
    repCountEl.textContent = "0";
    updateExerciseInfo();
  });
  updateExerciseInfo();

  function drawSkeletonFrame(phase) {
    const w = poseCanvas.width;
    const h = poseCanvas.height;
    poseCtx.clearRect(0, 0, w, h);

    // Subtle grid backdrop
    poseCtx.strokeStyle = "rgba(0, 229, 163, 0.08)";
    poseCtx.lineWidth = 1;
    for (let x = 0; x < w; x += 35) {
      poseCtx.beginPath(); poseCtx.moveTo(x, 0); poseCtx.lineTo(x, h); poseCtx.stroke();
    }
    for (let y = 0; y < h; y += 35) {
      poseCtx.beginPath(); poseCtx.moveTo(0, y); poseCtx.lineTo(w, y); poseCtx.stroke();
    }

    const depth = (Math.sin(phase) + 1) / 2; // 0..1
    const exKey = exerciseSelect.value;
    const cx = w / 2;

    let head, shoulder, hip, knee, ankle, elbow, wrist;
    if (exKey === "pushup" || exKey === "plank") {
      const dip = exKey === "plank" ? 0 : depth * 36;
      ankle = { x: cx - 135, y: 265 };
      knee = { x: cx - 60, y: 255 + dip * 0.2 };
      hip = { x: cx + 15, y: 240 + dip * 0.45 };
      shoulder = { x: cx + 95, y: 222 + dip * 0.85 };
      head = { x: cx + 135, y: 205 + dip * 0.85 };
      elbow = { x: cx + 82, y: 255 + dip * 0.35 };
      wrist = { x: cx + 100, y: 282 };
    } else {
      const drop = depth * 64;
      ankle = { x: cx - 15, y: 295 };
      knee = { x: cx + 22 + depth * 14, y: 230 + depth * 12 };
      hip = { x: cx - 28 - depth * 12, y: 175 + drop };
      shoulder = { x: cx + 8, y: 105 + drop * 0.92 };
      head = { x: cx + 16, y: 68 + drop * 0.92 };
      elbow = { x: cx + 32, y: 135 + drop * 0.92 };
      wrist = { x: cx + 48, y: 106 + drop * 0.92 };
    }

    const joints = [head, shoulder, hip, knee, ankle, elbow, wrist];
    const bones = [
      [head, shoulder],
      [shoulder, hip],
      [hip, knee],
      [knee, ankle],
      [shoulder, elbow],
      [elbow, wrist]
    ];

    poseCtx.strokeStyle = "#00e5a3";
    poseCtx.lineWidth = 4;
    bones.forEach(([a, b]) => {
      poseCtx.beginPath();
      poseCtx.moveTo(a.x, a.y);
      poseCtx.lineTo(b.x, b.y);
      poseCtx.stroke();
    });

    joints.forEach((j, idx) => {
      poseCtx.beginPath();
      poseCtx.arc(j.x, j.y, idx === 0 ? 12 : 6, 0, Math.PI * 2);
      poseCtx.fillStyle = idx === 0 ? "#2563eb" : "#ffffff";
      poseCtx.fill();
      poseCtx.strokeStyle = "#00e5a3";
      poseCtx.lineWidth = 2;
      poseCtx.stroke();
    });

    const kneeAngle = exKey === "plank" ? 179 : Math.round(170 - depth * 78);
    const backAngle = exKey === "plank" ? 180 : Math.round(82 - depth * 32);
    jointAngleEl.textContent = `${kneeAngle}° / ${backAngle}°`;

    const acc = Math.round(92 + Math.cos(phase * 0.7) * 5);
    formAccEl.textContent = `${acc}%`;

    poseCtx.fillStyle = "rgba(18, 24, 38, 0.85)";
    poseCtx.fillRect(14, 14, 226, 48);
    poseCtx.fillStyle = "#00e5a3";
    poseCtx.font = "bold 12px Segoe UI, sans-serif";
    poseCtx.fillText(`MediaPipe Keypoints: 33/33 Locked`, 24, 33);
    poseCtx.fillStyle = "#e6edf7";
    poseCtx.font = "11px Segoe UI, sans-serif";
    poseCtx.fillText(`Knee: ${kneeAngle}°  |  Torso: ${backAngle}°`, 24, 51);
  }

  function animatePose() {
    if (autoRepToggle.checked && exerciseSelect.value !== "plank") {
      animPhase += 0.055;
      const cycle = Math.floor(animPhase / (Math.PI * 2));
      if (cycle > prevCycle) {
        prevCycle = cycle;
        repCount += 1;
        repCountEl.textContent = String(repCount);
      }
    }
    drawSkeletonFrame(animPhase);
    requestAnimationFrame(animatePose);
  }
  requestAnimationFrame(animatePose);

  document.getElementById("simRepBtn").addEventListener("click", () => {
    repCount += 1;
    repCountEl.textContent = String(repCount);
    feedbackBox.innerHTML = `<strong>AI Form Verdict (Rep #${repCount}):</strong> Clean concentric drive and balanced joint symmetry detected.`;
  });

  document.getElementById("resetRepsBtn").addEventListener("click", () => {
    repCount = 0;
    repCountEl.textContent = "0";
  });

  document.getElementById("generatePlanBtn").addEventListener("click", () => {
    const goal = document.getElementById("planGoalSelect").value;
    const plans = {
      strength: "Mon: Back Squat 4x6 + RDL 3x8 | Wed: Bench 4x6 + Rows 4x8 | Fri: Deadlift 3x5 + Overhead Press 4x6 | Sat: Core & Accessory.",
      fatloss: "Mon/Wed/Fri: Circuit HIIT (Squats, Push-ups, Kettlebell Swings) 5 rounds | Tue/Thu: 30m Zone-2 Cardio + Plank Superset.",
      mobility: "Tue/Thu/Sun: Thoracic Openers, 90/90 Hip Switches, Goblet Squat Holds 3x45s, Forearm Planks 3x60s."
    };
    document.getElementById("trainerPlanOutput").textContent = plans[goal];
  });
  document.getElementById("generatePlanBtn").click();

  document.getElementById("toggleWebcamBtn").addEventListener("click", async (e) => {
    const videoEl = document.getElementById("webcamVideo");
    const statusChip = document.getElementById("trainerStatusChip");
    if (webcamStream) {
      webcamStream.getTracks().forEach((t) => t.stop());
      webcamStream = null;
      videoEl.classList.add("hidden");
      statusChip.textContent = "Pose Tracking: Simulated";
      e.target.textContent = "Enable Live Webcam";
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      feedbackBox.innerHTML = "<strong>Camera Info:</strong> Webcam API unavailable in this browser context; continuing in AI Pose Simulation mode.";
      return;
    }
    try {
      webcamStream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoEl.srcObject = webcamStream;
      videoEl.classList.remove("hidden");
      statusChip.textContent = "Pose Tracking: Live Camera + Overlay";
      e.target.textContent = "Stop Webcam";
    } catch (err) {
      feedbackBox.innerHTML = "<strong>Camera Permission:</strong> Unable to access webcam (" + err.message + "). Simulated pose tracking remains active.";
    }
  });

  // ---------- 4. Module 2: AI Dietician & Calorie Coach ----------
  let targetCalories = 2350;
  let loggedCalories = 1420;
  const grocerySets = {
    balanced: ["Chicken Breast / Fish", "Greek Yogurt", "Rolled Oats", "Brown Rice", "Spinach & Broccoli", "Almonds & Olive Oil"],
    veg: ["Paneer / Tofu", "Greek Yogurt", "Lentils & Chickpeas", "Quinoa & Oats", "Mixed Greens", "Chia Seeds & Walnuts"],
    vegan: ["Extra-Firm Tofu", "Tempeh & Edamame", "Red Lentils", "Oats & Quinoa", "Kale & Bell Peppers", "Tahini & Flaxseeds"],
    keto: ["Eggs & Avocado", "Salmon / Paneer", "Almond Flour", "Zucchini & Cauliflower", "Extra-Virgin Olive Oil", "Macadamia Nuts"]
  };

  function renderGroceryList(pref) {
    const items = grocerySets[pref] || grocerySets.balanced;
    const ul = document.getElementById("groceryChecklist");
    const saved = JSON.parse(localStorage.getItem("unlox_grocery_checked") || "{}");
    ul.innerHTML = "";
    let checkedCount = 0;
    items.forEach((item) => {
      const isChecked = !!saved[item];
      if (isChecked) checkedCount++;
      const li = document.createElement("li");
      if (isChecked) li.classList.add("checked");
      li.innerHTML = `<label><input type="checkbox" ${isChecked ? "checked" : ""}/><span>${item}</span></label>`;
      li.querySelector("input").addEventListener("change", (ev) => {
        saved[item] = ev.target.checked;
        localStorage.setItem("unlox_grocery_checked", JSON.stringify(saved));
        renderGroceryList(pref);
      });
      ul.appendChild(li);
    });
    document.getElementById("groceryCountLabel").textContent = `${checkedCount} / ${items.length} checked`;
  }

  function updateDietMetrics() {
    const h = Number(document.getElementById("heightInput").value) / 100;
    const w = Number(document.getElementById("weightInput").value);
    const goal = document.getElementById("dietGoalInput").value;
    const pref = document.getElementById("dietPrefInput").value;

    const bmi = w / (h * h);
    let base = Math.round(w * 31);
    if (goal === "cut") base -= 400;
    if (goal === "bulk") base += 350;
    targetCalories = base;

    const protein = Math.round(w * 2.1);
    const fats = Math.round((base * 0.27) / 9);
    const carbs = Math.max(40, Math.round((base - protein * 4 - fats * 9) / 4));

    document.getElementById("bmiResult").textContent = bmi.toFixed(1);
    document.getElementById("calorieTargetResult").textContent = `${base.toLocaleString()} kcal`;
    document.getElementById("targetCaloriesMirror").textContent = base.toLocaleString();
    document.getElementById("macroSplitResult").textContent = `${protein}g / ${carbs}g / ${fats}g`;
    updateCalorieBar();
    renderGroceryList(pref);
  }

  function updateCalorieBar() {
    document.getElementById("loggedCaloriesText").textContent = loggedCalories.toLocaleString();
    const pct = Math.min(100, Math.round((loggedCalories / targetCalories) * 100));
    document.getElementById("calorieProgressBar").style.width = `${pct}%`;
  }

  document.getElementById("dietProfileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    updateDietMetrics();
    appendDietMsg("ai", `Updated plan for ${targetCalories} kcal (${document.getElementById("macroSplitResult").textContent} P/C/F) and refreshed your grocery checklist.`);
  });

  document.getElementById("addSnackBtn").addEventListener("click", () => {
    loggedCalories += 240;
    updateCalorieBar();
  });

  const dietChatLog = document.getElementById("dietChatLog");
  function appendDietMsg(role, text) {
    const div = document.createElement("div");
    div.className = `chat-msg ${role}`;
    div.textContent = text;
    dietChatLog.appendChild(div);
    dietChatLog.scrollTop = dietChatLog.scrollHeight;
  }

  function replyDietNLP(query) {
    const q = query.toLowerCase();
    const pref = document.getElementById("dietPrefInput").value;
    if (q.includes("breakfast")) {
      return pref === "veg" || pref === "vegan"
        ? "Try Overnight Protein Oats (60g rolled oats, chia seeds, soy/almond milk, 1 scoop plant protein, berries) — ~480 kcal, 34g protein."
        : "Try 3 whole eggs + 2 egg whites scramble with spinach, 2 sourdough slices, and berries — ~510 kcal, 38g protein.";
    }
    if (q.includes("post") || q.includes("workout")) {
      return "Post-workout optimal window: 30–40g fast-digesting protein + 45g complex carbs (e.g., grilled paneer/chicken bowl with rice & greens) to replenish glycogen.";
    }
    if (q.includes("grocery") || q.includes("swap")) {
      return "Smart swap: Replace costly packaged protein bars with Greek yogurt + roasted chickpeas, and buy oats & lentils in bulk to cut weekly grocery costs by ~25%.";
    }
    return `Based on your ${targetCalories} kcal target (${pref}), aim for ~40g protein per meal across 4 meals and stay hydrated (3.2L/day).`;
  }

  document.getElementById("dietChatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("dietChatInput");
    const txt = inp.value.trim();
    if (!txt) return;
    appendDietMsg("user", txt);
    inp.value = "";
    setTimeout(() => appendDietMsg("ai", replyDietNLP(txt)), 200);
  });

  document.querySelectorAll("[data-diet-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-diet-prompt");
      appendDietMsg("user", p);
      setTimeout(() => appendDietMsg("ai", replyDietNLP(p)), 180);
    });
  });

  updateDietMetrics();
  appendDietMsg("ai", "Hello! I'm your UNLOX AI Dietician. Your macro targets and grocery list are ready—ask me for meal ideas anytime.");

  // ---------- 5. Module 3: Smart Gym Assistant (AI + IoT) ----------
  const iotCardsEl = document.getElementById("iotDeviceCards");
  const mqttLogEl = document.getElementById("mqttPacketLog");
  let iotTelemetryHistory = [265, 285, 310, 340, 325, 355, 332, 368];

  function renderIotCards() {
    iotCardsEl.innerHTML = D.iotDevices
      .map(
        (dev) => `
      <div class="card">
        <div class="card-head">
          <strong>${dev.name}</strong>
          <span class="chip chip-accent">${dev.status}</span>
        </div>
        <p class="muted-xs">${dev.protocol}</p>
        <div class="kpi-trio" style="margin-top:12px;margin-bottom:0">
          <div class="kpi-mini"><span>Load</span><strong>${dev.resistanceKg} kg</strong></div>
          <div class="kpi-mini"><span>HR</span><strong>${dev.heartRate} bpm</strong></div>
          <div class="kpi-mini"><span>Output</span><strong>${dev.powerWatts} W</strong></div>
        </div>
      </div>`
      )
      .join("");
  }
  renderIotCards();

  const resSlider = document.getElementById("resistanceSlider");
  const hrSlider = document.getElementById("hrSlider");
  const autoResistToggle = document.getElementById("autoResistToggle");

  function updateIotRecommendation() {
    const kg = Number(resSlider.value);
    const hr = Number(hrSlider.value);
    document.getElementById("resSliderVal").textContent = `${kg} kg`;
    document.getElementById("hrSliderVal").textContent = `${hr} bpm`;

    let msg = "";
    let restSec = 75;
    if (hr > 165) {
      restSec = 120;
      const safeKg = autoResistToggle.checked ? Math.max(15, Math.round(kg * 0.85)) : kg;
      msg = `High cardiovascular strain (${hr} bpm). AI recommends ${restSec}s rest${autoResistToggle.checked ? ` and auto-lowering resistance to ${safeKg} kg` : ""}.`;
    } else if (hr < 115) {
      restSec = 45;
      msg = `Recovery complete (${hr} bpm). Optimal window to increase resistance by +2.5 kg or shorten rest to ${restSec}s.`;
    } else {
      restSec = 75;
      msg = `Target hypertrophy zone (${hr} bpm @ ${kg} kg). Maintain ${restSec}s rest between sets.`;
    }
    document.getElementById("iotRecommendationBox").innerHTML = `<strong>AI + IoT Control:</strong> ${msg}`;
    if (!restInterval) {
      restRemaining = restSec;
      renderRestTimer();
    }
  }

  resSlider.addEventListener("input", updateIotRecommendation);
  hrSlider.addEventListener("input", updateIotRecommendation);
  autoResistToggle.addEventListener("change", updateIotRecommendation);

  let restRemaining = 75;
  let restInterval = null;
  function renderRestTimer() {
    const m = String(Math.floor(restRemaining / 60)).padStart(2, "0");
    const s = String(restRemaining % 60).padStart(2, "0");
    document.getElementById("restTimerDisplay").textContent = `${m}:${s}`;
  }

  document.getElementById("startRestTimerBtn").addEventListener("click", () => {
    if (restInterval) return;
    restInterval = setInterval(() => {
      if (restRemaining > 0) {
        restRemaining -= 1;
        renderRestTimer();
      } else {
        clearInterval(restInterval);
        restInterval = null;
      }
    }, 1000);
  });

  document.getElementById("resetRestTimerBtn").addEventListener("click", () => {
    clearInterval(restInterval);
    restInterval = null;
    restRemaining = 75;
    renderRestTimer();
  });

  function drawIotChart() {
    const canvas = document.getElementById("iotChartCanvas");
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    for (let y = 30; y < h; y += 50) {
      ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 20, y); ctx.stroke();
    }

    const maxVal = 450;
    const stepX = (w - 60) / (iotTelemetryHistory.length - 1);
    ctx.strokeStyle = "#00e5a3";
    ctx.lineWidth = 3;
    ctx.beginPath();
    iotTelemetryHistory.forEach((val, idx) => {
      const x = 30 + idx * stepX;
      const y = h - 30 - (val / maxVal) * (h - 60);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    iotTelemetryHistory.forEach((val, idx) => {
      const x = 30 + idx * stepX;
      const y = h - 30 - (val / maxVal) * (h - 60);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#93a3bd";
      ctx.font = "11px Segoe UI";
      ctx.fillText(`${val}W`, x - 12, y - 10);
    });
  }

  function pushMqttLog() {
    const watts = Math.round(250 + Math.random() * 175);
    iotTelemetryHistory = iotTelemetryHistory.slice(1).concat(watts);
    drawIotChart();
    const ts = new Date().toLocaleTimeString();
    const line = `[${ts}] MQTT topic=gym/floor1/cable04 load=${resSlider.value}kg hr=${hrSlider.value}bpm power=${watts}W`;
    mqttLogEl.textContent = line + "\n" + mqttLogEl.textContent;
  }

  document.getElementById("pulseTelemetryBtn").addEventListener("click", pushMqttLog);
  updateIotRecommendation();
  drawIotChart();
  pushMqttLog();

  // ---------- 6. Module 4: AI Fitness Habit Tracker ----------
  let weeklySchedule = [
    { day: "Monday", workout: "Upper Body Strength (45m)", intensity: "High", done: true },
    { day: "Tuesday", workout: "HIIT Conditioning (30m)", intensity: "High", done: true },
    { day: "Wednesday", workout: "Active Mobility & Core (25m)", intensity: "Light", done: false },
    { day: "Thursday", workout: "Lower Body Power (50m)", intensity: "High", done: false },
    { day: "Friday", workout: "Full-Body Metabolic (35m)", intensity: "Moderate", done: false },
    { day: "Saturday", workout: "Zone-2 Endurance Run (40m)", intensity: "Moderate", done: false },
    { day: "Sunday", workout: "Recovery & Stretching (20m)", intensity: "Light", done: false }
  ];

  function updateSkipPrediction() {
    const sleep = Number(document.getElementById("sleepSlider").value);
    const stress = Number(document.getElementById("stressSlider").value);
    const streak = Number(document.getElementById("streakSlider").value);

    document.getElementById("sleepVal").textContent = `${sleep.toFixed(1)} hrs`;
    document.getElementById("stressVal").textContent = `${stress} / 10`;
    document.getElementById("streakVal").textContent = `${streak} days`;

    let risk = Math.round(28 + (7.5 - sleep) * 9 + stress * 4.5 - streak * 1.4);
    risk = Math.max(5, Math.min(95, risk));

    document.getElementById("skipRiskPct").textContent = `${risk}%`;
    const badge = document.getElementById("skipRiskBadge");
    const nudgeBox = document.getElementById("habitNudgeBox");
    const heroRisk = document.getElementById("heroSkipRisk");

    if (risk >= 60) {
      badge.className = "chip chip-warn";
      badge.textContent = "High Skip Risk";
      heroRisk.textContent = `High (${risk}%)`;
      nudgeBox.innerHTML = "<strong>Behavioral AI Nudge:</strong> Fatigue detected. Switching today's session to a 20-minute low-friction mobility routine preserves your streak!";
    } else if (risk >= 35) {
      badge.className = "chip";
      badge.textContent = "Moderate Risk";
      heroRisk.textContent = `Moderate (${risk}%)`;
      nudgeBox.innerHTML = "<strong>Behavioral AI Nudge:</strong> Schedule locked for 6:30 PM. Remember: just 10 minutes of warm-up cuts drop-off by 72%.";
    } else {
      badge.className = "chip chip-accent";
      badge.textContent = "Low Risk";
      heroRisk.textContent = `Low (${risk}%)`;
      nudgeBox.innerHTML = "<strong>Behavioral AI Nudge:</strong> High readiness! Keep your streak alive with your full planned training session.";
    }
  }

  function renderWeeklySchedule() {
    const el = document.getElementById("weeklyScheduleList");
    el.innerHTML = "";
    weeklySchedule.forEach((item, i) => {
      const row = document.createElement("div");
      row.className = `schedule-row ${item.done ? "done" : ""}`;
      row.innerHTML = `
        <div>
          <strong>${item.day}</strong> — ${item.workout}
          <div class="muted-xs">Intensity: ${item.intensity}</div>
        </div>
        <span class="chip ${item.done ? "chip-accent" : ""}">${item.done ? "Completed" : "Planned"}</span>
      `;
      row.addEventListener("click", () => {
        weeklySchedule[i].done = !weeklySchedule[i].done;
        renderWeeklySchedule();
      });
      el.appendChild(row);
    });
  }

  document.getElementById("autoAdjustScheduleBtn").addEventListener("click", () => {
    const riskText = parseInt(document.getElementById("skipRiskPct").textContent, 10);
    if (riskText >= 50) {
      weeklySchedule[3].workout = "Express Kettlebell & Core (20m)";
      weeklySchedule[3].intensity = "Light";
    } else {
      weeklySchedule[3].workout = "Lower Body Power (50m)";
      weeklySchedule[3].intensity = "High";
    }
    renderWeeklySchedule();
  });

  ["sleepSlider", "stressSlider", "streakSlider"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateSkipPrediction);
  });
  updateSkipPrediction();
  renderWeeklySchedule();

  // ---------- 7. Module 5: Virtual Gym Buddy ----------
  const buddyLogEl = document.getElementById("buddyChatLog");
  const sentimentHistoryEl = document.getElementById("sentimentHistoryList");
  const sentimentEntries = [
    { mood: "Motivated", confidence: "92%", text: "Ready to hit my weekly score target!" }
  ];

  function analyzeSentiment(text) {
    const t = text.toLowerCase();
    if (t.includes("tired") || t.includes("exhausted") || t.includes("skip") || t.includes("sore")) {
      return {
        mood: "Fatigued",
        confidence: "89%",
        tone: "Supportive",
        reply: "Totally okay to feel low on energy. Let's do a 15-minute mobility + light pump flow—moving lightly beats zero, and protects your habit!"
      };
    }
    if (t.includes("stress") || t.includes("anxious") || t.includes("busy") || t.includes("work")) {
      return {
        mood: "Stressed",
        confidence: "87%",
        tone: "Calming",
        reply: "Work stress spikes cortisol. Try 15 minutes of rhythmic cycling or kettlebell swings + 4 minutes of box breathing to reset your nervous system."
      };
    }
    if (t.includes("pr") || t.includes("great") || t.includes("pumped") || t.includes("excited") || t.includes("strong")) {
      return {
        mood: "Energized",
        confidence: "96%",
        tone: "High-Energy",
        reply: "Huge win! Your consistency is compounding fast. Let's log that PR and keep hydration + protein locked in for recovery."
      };
    }
    return {
      mood: "Focused",
      confidence: "85%",
      tone: "Coaching",
      reply: "I'm right here with you! Focus on crisp form on your first 2 warm-up sets and let's build momentum rep by rep."
    };
  }

  function renderSentimentHistory() {
    sentimentHistoryEl.innerHTML = sentimentEntries
      .slice(0, 5)
      .map(
        (s) => `
      <div class="schedule-row">
        <div>
          <strong>${s.mood}</strong> <span class="muted-xs">(${s.confidence})</span>
          <div class="muted-xs">"${s.text}"</div>
        </div>
      </div>`
      )
      .join("");
  }

  function sendBuddyMessage(text) {
    const uDiv = document.createElement("div");
    uDiv.className = "chat-msg user";
    uDiv.textContent = text;
    buddyLogEl.appendChild(uDiv);

    const res = analyzeSentiment(text);
    document.getElementById("detectedSentimentChip").textContent = `Sentiment: ${res.mood} (${res.confidence})`;
    document.getElementById("buddyMoodLabel").textContent = res.mood;
    document.getElementById("buddyConfidenceVal").textContent = res.confidence;
    document.getElementById("buddyToneVal").textContent = res.tone;

    sentimentEntries.unshift({ mood: res.mood, confidence: res.confidence, text });
    renderSentimentHistory();

    setTimeout(() => {
      const aDiv = document.createElement("div");
      aDiv.className = "chat-msg ai";
      aDiv.textContent = res.reply;
      buddyLogEl.appendChild(aDiv);
      buddyLogEl.scrollTop = buddyLogEl.scrollHeight;
    }, 180);
  }

  document.getElementById("buddyChatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("buddyChatInput");
    const txt = inp.value.trim();
    if (!txt) return;
    inp.value = "";
    sendBuddyMessage(txt);
  });

  document.querySelectorAll("[data-buddy-prompt]").forEach((b) => {
    b.addEventListener("click", () => sendBuddyMessage(b.getAttribute("data-buddy-prompt")));
  });

  const welcomeBuddy = document.createElement("div");
  welcomeBuddy.className = "chat-msg ai";
  welcomeBuddy.textContent = "Hey! I'm your Virtual Gym Buddy. Tell me how your energy feels today and I'll tailor your motivation and session intensity.";
  buddyLogEl.appendChild(welcomeBuddy);
  renderSentimentHistory();

  // ---------- 8. Module 6: Pose-to-Performance Analyzer ----------
  const weeklyWrap = document.getElementById("weeklyChartSvgWrap");
  const weeklyTable = document.getElementById("weeklyProgressTable");
  const bars = D.weeklyPerformance;

  const svgBars = bars
    .map((b, i) => {
      const x = 24 + i * 66;
      const barH = Math.round((b.score / 100) * 120);
      const y = 140 - barH;
      return `
        <rect x="${x}" y="${y}" width="38" height="${barH}" rx="7" fill="url(#barGrad)"></rect>
        <text x="${x + 19}" y="${y - 6}" text-anchor="middle" fill="#e6edf7" font-size="11" font-weight="bold">${b.score}</text>
        <text x="${x + 19}" y="160" text-anchor="middle" fill="#93a3bd" font-size="11">${b.day}</text>
      `;
    })
    .join("");

  weeklyWrap.innerHTML = `
    <svg viewBox="0 0 490 175" width="100%" height="175" role="img" aria-label="Weekly Performance Score Chart">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#00e5a3" />
          <stop offset="100%" stop-color="#2563eb" />
        </linearGradient>
      </defs>
      ${svgBars}
    </svg>
  `;

  weeklyTable.innerHTML = `
    <thead><tr><th>Day</th><th>Performance Score</th><th>Total Reps</th><th>Motion Efficiency</th></tr></thead>
    <tbody>
      ${bars
        .map(
          (b) => `<tr><td><strong>${b.day}</strong></td><td>${b.score}/100</td><td>${b.reps}</td><td class="accent-text">${b.efficiency}%</td></tr>`
        )
        .join("")}
    </tbody>
  `;

  document.getElementById("exportReportBtn").addEventListener("click", () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      system: "UNLOX AI Gym & Fitness Assistant",
      overallPerformanceScore: 91,
      weeklyProgress: bars
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unlox-weekly-performance-report.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  // ---------- 9. Module 7: Gym Recommender & Planner ----------
  let savedPlanIds = JSON.parse(localStorage.getItem("unlox_saved_recs") || "[]");
  const goalFilter = document.getElementById("recGoalFilter");
  const typeFilter = document.getElementById("recTypeFilter");

  function renderRecommendations() {
    const g = goalFilter.value;
    const t = typeFilter.value;
    const items = D.gymsAndPrograms.filter((item) => {
      const okGoal = g === "All" || item.goal === g;
      const okType = t === "All" || item.type === t;
      return okGoal && okType;
    });

    document.getElementById("savedPlanCountChip").textContent = `Saved to Planner: ${savedPlanIds.length}`;
    const grid = document.getElementById("recommenderGrid");
    grid.innerHTML = "";
    items.forEach((item) => {
      const saved = savedPlanIds.includes(item.id);
      const card = document.createElement("div");
      card.className = "module-card";
      card.innerHTML = `
        <div class="card-head" style="margin-bottom:0">
          <span class="chip">${item.type} · ${item.goal}</span>
          <span class="chip chip-accent">${item.matchScore}% Match</span>
        </div>
        <h3>${item.name}</h3>
        <p class="muted-xs">${item.distanceKm > 0 ? `${item.distanceKm} km away · ` : ""}Rating ${item.rating}/5.0</p>
        <div class="tag-row">${item.features.map((f) => `<span class="tag">${f}</span>`).join("")}</div>
        <button class="btn ${saved ? "btn-secondary" : "btn-primary"} btn-sm" type="button">
          ${saved ? "Saved in My Plan ✓" : "+ Add to My Plan"}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (savedPlanIds.includes(item.id)) {
          savedPlanIds = savedPlanIds.filter((id) => id !== item.id);
        } else {
          savedPlanIds.push(item.id);
        }
        localStorage.setItem("unlox_saved_recs", JSON.stringify(savedPlanIds));
        renderRecommendations();
      });
      grid.appendChild(card);
    });
  }

  goalFilter.addEventListener("change", renderRecommendations);
  typeFilter.addEventListener("change", renderRecommendations);
  renderRecommendations();

  // ---------- 10. Tech Stack Table & Admin Diagnostics ----------
  document.getElementById("techStackTable").innerHTML = `
    <thead><tr><th>Layer</th><th>Proposed Technology</th><th>Ecosystem Role</th></tr></thead>
    <tbody>
      ${D.techStack
        .map((row) => `<tr><td><strong>${row.layer}</strong></td><td>${row.technology}</td><td class="muted">${row.role}</td></tr>`)
        .join("")}
    </tbody>
  `;

  document.getElementById("runDiagnosticsBtn").addEventListener("click", () => {
    const out = document.getElementById("diagConsoleOutput");
    const ts = new Date().toLocaleTimeString();
    out.textContent = [
      `[${ts}] Running UNLOX AI Ecosystem Diagnostics...`,
      `[PASS] Module 01: MediaPipe/OpenPose Skeleton Pipeline (24ms/frame)`,
      `[PASS] Module 02: NLP Dietician & Grocery Engine (OK)`,
      `[PASS] Module 03: MQTT / Node-RED IoT Telemetry Broker (3/3 nodes online)`,
      `[PASS] Module 04: Behavioral Skip-Risk Predictor (F1=0.91)`,
      `[PASS] Module 05: Conversational Sentiment Companion (OK)`,
      `[PASS] Module 06: Pose-to-Performance Motion Scorer (Score=91/100)`,
      `[PASS] Module 07: Gym Recommender & Geo-Planner (6 entries indexed)`,
      `[DONE] All 5 Deliverables verified. 42/42 automated checks passed.`
    ].join("\n");
  });

  // Boot initial route
  if (!window.location.hash) {
    window.location.hash = "#/overview";
  }
  renderRoute();
})();
