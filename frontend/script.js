const API_URL = "https://jet-engine-predictive-maintenance.onrender.com/predict";

// Full realistic NASA FD001 sensor snapshots for Healthy, Warning, and Critical states
const presets = {
  healthy: {
    setting_1: -0.0007, setting_2: -0.0004,
    s_2: 642.15, s_3: 1585.0, s_4: 1398.5, s_6: 21.61, s_7: 554.40,
    s_8: 2388.02, s_9: 9046.0, s_11: 47.20, s_12: 522.10, s_13: 2388.02,
    s_14: 8138.0, s_15: 8.40, s_17: 391.0, s_20: 39.06, s_21: 23.42,
  },
  warning: {
    setting_1: 0.0015, setting_2: 0.0002,
    s_2: 643.80, s_3: 1604.0, s_4: 1428.0, s_6: 21.61, s_7: 551.50,
    s_8: 2388.26, s_9: 9090.0, s_11: 48.20, s_12: 519.70, s_13: 2388.26,
    s_14: 8158.0, s_15: 8.53, s_17: 396.0, s_20: 38.38, s_21: 23.02,
  },
  critical: {
    setting_1: 0.0025, setting_2: 0.0004,
    s_2: 644.80, s_3: 1618.0, s_4: 1443.0, s_6: 21.61, s_7: 549.60,
    s_8: 2388.50, s_9: 9180.0, s_11: 48.95, s_12: 518.10, s_13: 2388.50,
    s_14: 8230.0, s_15: 8.64, s_17: 400.0, s_20: 37.95, s_21: 22.65,
  },
};

let activePreset = presets.healthy;

function loadPreset(type) {
  activePreset = presets[type];
  document.getElementById("s_2").value = activePreset.s_2;
  document.getElementById("s_4").value = activePreset.s_4;
  document.getElementById("s_11").value = activePreset.s_11;
  document.getElementById("s_12").value = activePreset.s_12;
  document.getElementById("predict-form").requestSubmit();
}

document.getElementById("predict-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const s_2 = parseFloat(document.getElementById("s_2").value);
  const s_4 = parseFloat(document.getElementById("s_4").value);
  const s_11 = parseFloat(document.getElementById("s_11").value);
  const s_12 = parseFloat(document.getElementById("s_12").value);

  const payload = {
    ...activePreset,
    s_2, s_4, s_11, s_12,
    s_2_roll5: s_2,
    s_4_roll5: s_4,
    s_11_roll5: s_11,
    s_12_roll5: s_12,
  };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    updateUI(data);
  } catch (err) {
    document.getElementById("action-text").textContent =
      "Error: Make sure FastAPI is running on http://127.0.0.1:8000";
  }
});

function updateUI(data) {
  const rul = data.predicted_rul_cycles;
  const status = data.status.toLowerCase();

  document.getElementById("rul-value").textContent = rul;
  document.getElementById("action-text").textContent = data.recommended_action;

  const badge = document.getElementById("status-badge");
  badge.textContent = data.status;
  badge.className = `badge ${status}`;

  const pct = Math.min(100, Math.round((rul / 125) * 100));
  const bar = document.getElementById("health-bar");
  bar.style.width = `${pct}%`;
  bar.style.background =
    status === "critical" ? "#f87171" : status === "warning" ? "#fbbf24" : "#34d399";
}