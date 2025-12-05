// src/App.tsx
import { useEffect, useState } from "react";

import type { FormEvent } from "react";


type Screen = "today" | "meal" | "gas" | "stool" | "doctor";

type GasLevel = "none" | "mild" | "moderate" | "severe";
type BloatLevel = "none" | "mild" | "moderate" | "severe";

type StoolType = "soft" | "formed" | "loose" | "watery";
type UrgencyLevel = "calm" | "rushed" | "couldnt-wait";
type PainLevel = "none" | "mild" | "strong";
type GasRelief = "no-change" | "some-relief" | "big-relief";
type BloodFlag = "no" | "yes" | "unsure";

interface MealEntry {
  id: number;
  createdAt: string;
  description: string;
  note?: string;
}

interface GasEntry {
  id: number;
  createdAt: string;
  gasLevel: GasLevel;
  bloatLevel: BloatLevel;
  note?: string;
}

interface StoolEntry {
  id: number;
  createdAt: string;
  stoolType: StoolType;
  urgency: UrgencyLevel;
  pain: PainLevel;
  gasRelief: GasRelief;
  bloodFlag: BloodFlag;
  note?: string;
}

const MEAL_STORAGE_KEY = "whippletrack_meal_entries";
const GAS_STORAGE_KEY = "whippletrack_gas_entries";
const STOOL_STORAGE_KEY = "whippletrack_stool_entries";

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function App() {
  const [screen, setScreen] = useState<Screen>("today");

  // Initialize from localStorage so refresh works
  const [mealEntries, setMealEntries] = useState<MealEntry[]>(() => {
    try {
      const raw = localStorage.getItem(MEAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [gasEntries, setGasEntries] = useState<GasEntry[]>(() => {
    try {
      const raw = localStorage.getItem(GAS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [stoolEntries, setStoolEntries] = useState<StoolEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STOOL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [mealDescription, setMealDescription] = useState("");
  const [mealNote, setMealNote] = useState("");

  const [gasLevel, setGasLevel] = useState<GasLevel>("mild");
  const [bloatLevel, setBloatLevel] = useState<BloatLevel>("mild");
  const [gasNote, setGasNote] = useState("");

  const [stoolType, setStoolType] = useState<StoolType>("formed");
  const [urgency, setUrgency] = useState<UrgencyLevel>("calm");
  const [pain, setPain] = useState<PainLevel>("none");
  const [gasRelief, setGasRelief] = useState<GasRelief>("no-change");
  const [bloodFlag, setBloodFlag] = useState<BloodFlag>("no");
  const [stoolNote, setStoolNote] = useState("");

  // Persist to localStorage when entries change
  useEffect(() => {
    localStorage.setItem(MEAL_STORAGE_KEY, JSON.stringify(mealEntries));
  }, [mealEntries]);

  useEffect(() => {
    localStorage.setItem(GAS_STORAGE_KEY, JSON.stringify(gasEntries));
  }, [gasEntries]);

  useEffect(() => {
    localStorage.setItem(STOOL_STORAGE_KEY, JSON.stringify(stoolEntries));
  }, [stoolEntries]);

  // Delete helpers (no animation, just delete)
  const deleteMeal = (id: number) => {
    setMealEntries(prev => prev.filter(e => e.id !== id));
  };

  const deleteGas = (id: number) => {
    setGasEntries(prev => prev.filter(e => e.id !== id));
  };

  const deleteStool = (id: number) => {
    setStoolEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleSaveMeal = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();

    if (!mealDescription.trim() && !mealNote.trim()) {
      setScreen("today");
      return;
    }

    const newEntry: MealEntry = {
      id: now.getTime(),
      createdAt: formatTime(now),
      description: mealDescription.trim() || "Meal logged",
      note: mealNote.trim() ? mealNote.trim() : undefined,
    };

    setMealEntries(prev => [newEntry, ...prev]);
    setMealDescription("");
    setMealNote("");
    setScreen("today");
  };

  const handleSaveGas = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();

    const newEntry: GasEntry = {
      id: now.getTime(),
      createdAt: formatTime(now),
      gasLevel,
      bloatLevel,
      note: gasNote.trim() ? gasNote.trim() : undefined,
    };

    setGasEntries(prev => [newEntry, ...prev]);
    setGasNote("");
    setGasLevel("mild");
    setBloatLevel("mild");
    setScreen("today");
  };

  const handleSaveStool = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();

    const newEntry: StoolEntry = {
      id: now.getTime(),
      createdAt: formatTime(now),
      stoolType,
      urgency,
      pain,
      gasRelief,
      bloodFlag,
      note: stoolNote.trim() ? stoolNote.trim() : undefined,
    };

    setStoolEntries(prev => [newEntry, ...prev]);
    // reset fields so setters are used and TypeScript is happy
    setStoolType("formed");
    setUrgency("calm");
    setPain("none");
    setGasRelief("no-change");
    setBloodFlag("no");
    setStoolNote("");
    setScreen("today");
  };

  // Unified recent log (meals + gas + stool), newest first, labeled
  type LogItemType = "meal" | "gas" | "stool";

  interface LogItem {
    id: number;
    createdAt: string;
    type: LogItemType;
    text: string;
  }

  const logItems: LogItem[] = [
    ...mealEntries.map<LogItem>(m => ({
      id: m.id,
      createdAt: m.createdAt,
      type: "meal",
      text: `Meal: ${m.description}`,
    })),
    ...gasEntries.map<LogItem>(g => ({
      id: g.id,
      createdAt: g.createdAt,
      type: "gas",
      text: `Gas: ${g.gasLevel} gas • ${g.bloatLevel} bloating`,
    })),
    ...stoolEntries.map<LogItem>(s => ({
      id: s.id,
      createdAt: s.createdAt,
      type: "stool",
      text: `Stool: ${s.stoolType} stool`,
    })),
  ]
    .sort((a, b) => b.id - a.id)
    .slice(0, 10);

  // Simple overall summary (all-time counts)
  const mealCount = mealEntries.length;
  const gasCount = gasEntries.length;
  const stoolCount = stoolEntries.length;
  const hasAnyLogs = mealCount + gasCount + stoolCount > 0;

  const summaryParts: string[] = [];
  if (mealCount > 0) {
    summaryParts.push(`${mealCount} meal${mealCount > 1 ? "s" : ""}`);
  }
  if (gasCount > 0) {
    summaryParts.push(`${gasCount} gas log${gasCount > 1 ? "s" : ""}`);
  }
  if (stoolCount > 0) {
    summaryParts.push(
      `${stoolCount} stool log${stoolCount > 1 ? "s" : ""}`
    );
  }
  const summaryText = hasAnyLogs ? `So far: ${summaryParts.join(" • ")}` : "";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title">WhippleTrack</div>
        <div className="app-subtitle">
          Calm daily tracking for post-Whipple life.
        </div>
      </header>

      <main className="screen">
        {screen === "today" && (
          <div>
            <section className="card today-card">
              <h2 className="card-title">Today</h2>

              <button onClick={() => setScreen("meal")}>Add Meal</button>
              <button onClick={() => setScreen("gas")}>
                Add Gas / Bloating
              </button>
              <button onClick={() => setScreen("stool")}>
                Add Stool / Bowel Movement
              </button>

              <h3>Recent log</h3>

              <button
                onClick={() => {
                  setMealEntries([]);
                  setGasEntries([]);
                  setStoolEntries([]);
                  localStorage.removeItem(MEAL_STORAGE_KEY);
                  localStorage.removeItem(GAS_STORAGE_KEY);
                  localStorage.removeItem(STOOL_STORAGE_KEY);
                }}
                style={{ marginBottom: "0.75rem" }}
              >
                Clear All Logs
              </button>

              {hasAnyLogs && (
                <div className="today-summary">{summaryText}</div>
              )}

              {logItems.length === 0 && (
                <div className="today-empty">
                  <div className="today-empty-title">No entries yet.</div>
                  <div className="today-empty-text">
                    When you eat, feel gas or bloating, or have a bowel
                    movement, tap one of the buttons above. This screen is here
                    to keep a gentle record, not to judge you.
                  </div>
                </div>
              )}

              {logItems.map(item => (
                <div
                  key={`${item.type}-${item.id}`}
                  className={`log-row log-${item.type}`}
                >
                  <span className={`log-label log-${item.type}`}>
                    {item.type.toUpperCase()}
                  </span>

                  <span className="log-text">
                    {item.text.replace(/^Meal:\s*/i, "")}
                  </span>

                  <span className="log-time">• {item.createdAt}</span>

                  <button
                    onClick={() => {
                      if (item.type === "meal") deleteMeal(item.id);
                      if (item.type === "gas") deleteGas(item.id);
                      if (item.type === "stool") deleteStool(item.id);
                    }}
                    style={{ marginLeft: "0.5rem" }}
                  >
                    X
                  </button>
                </div>
              ))}
            </section>
          </div>
        )}

        {screen === "meal" && (
          <section className="card today-card meal-card">
            <h2 className="card-title">Meal</h2>
            <form onSubmit={handleSaveMeal}>
              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>What did you eat?</div>
                <input
                  type="text"
                  value={mealDescription}
                  onChange={e => setMealDescription(e.target.value)}
                  style={{ width: "100%" }}
                  placeholder="Example: Cheerios with banana and 6 Creon"
                />
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>
                  Optional notes (how you felt, timing, meds, etc.)
                </div>
                <textarea
                  value={mealNote}
                  onChange={e => setMealNote(e.target.value)}
                  style={{ width: "100%", minHeight: "4rem" }}
                  placeholder="Anything you want to remember about this meal."
                />
              </div>

              <button type="submit">Save</button>
              <button
                type="button"
                onClick={() => {
                  setMealDescription("");
                  setMealNote("");
                  setScreen("today");
                }}
                style={{ marginLeft: "0.5rem" }}
              >
                Cancel
              </button>
            </form>
          </section>
        )}

        {screen === "gas" && (
          <section className="card today-card">
            <h2 className="card-title">Gas / Bloating</h2>
            <form onSubmit={handleSaveGas}>
              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Gas level</div>
                <select
                  value={gasLevel}
                  onChange={e => setGasLevel(e.target.value as GasLevel)}
                  style={{ width: "100%" }}
                >
                  <option value="none">None</option>
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Bloating level</div>
                <select
                  value={bloatLevel}
                  onChange={e =>
                    setBloatLevel(e.target.value as BloatLevel)
                  }
                  style={{ width: "100%" }}
                >
                  <option value="none">None</option>
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>
                  Optional notes (what it felt like, what you tried)
                </div>
                <textarea
                  value={gasNote}
                  onChange={e => setGasNote(e.target.value)}
                  style={{ width: "100%", minHeight: "4rem" }}
                  placeholder="For example: gas woke me up at 3am, walking helped a bit."
                />
              </div>

              <button type="submit">Save</button>
              <button
                type="button"
                onClick={() => {
                  setGasNote("");
                  setGasLevel("mild");
                  setBloatLevel("mild");
                  setScreen("today");
                }}
                style={{ marginLeft: "0.5rem" }}
              >
                Cancel
              </button>
            </form>
          </section>
        )}

        {screen === "stool" && (
          <section className="card today-card">
            <h2 className="card-title">Stool / Bowel Movement</h2>
            <form onSubmit={handleSaveStool}>
              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Stool type</div>
                <select
                  value={stoolType}
                  onChange={e =>
                    setStoolType(e.target.value as StoolType)
                  }
                  style={{ width: "100%" }}
                >
                  <option value="soft">Soft</option>
                  <option value="formed">Formed</option>
                  <option value="loose">Loose</option>
                  <option value="watery">Watery</option>
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Urgency</div>
                <select
                  value={urgency}
                  onChange={e =>
                    setUrgency(e.target.value as UrgencyLevel)
                  }
                  style={{ width: "100%" }}
                >
                  <option value="calm">Calm</option>
                  <option value="rushed">Rushed</option>
                  <option value="couldnt-wait">Couldn't wait</option>
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Blood?</div>
                <select
                  value={bloodFlag}
                  onChange={e =>
                    setBloodFlag(e.target.value as BloodFlag)
                  }
                  style={{ width: "100%" }}
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                  <option value="unsure">Unsure</option>
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>
                  Optional notes (pain, gas relief, anything else)
                </div>
                <textarea
                  value={stoolNote}
                  onChange={e => setStoolNote(e.target.value)}
                  style={{ width: "100%", minHeight: "4rem" }}
                  placeholder="Example: cramping before, relief after, took Creon late."
                />
              </div>

              <button type="submit">Save</button>
              <button
                type="button"
                onClick={() => {
                  setStoolType("formed");
                  setUrgency("calm");
                  setPain("none");
                  setGasRelief("no-change");
                  setBloodFlag("no");
                  setStoolNote("");
                  setScreen("today");
                }}
                style={{ marginLeft: "0.5rem" }}
              >
                Cancel
              </button>
            </form>
          </section>
        )}
      {screen === "doctor" && (
  <section className="card">
    <h2 style={{ fontSize: "1.6rem", marginBottom: "1rem" }}>
      Doctor Summary
    </h2>

    <p style={{ fontSize: "1.1rem", lineHeight: "1.6", opacity: 0.9 }}>
      This screen will soon show a simple visit summary you can share with
      your doctor.
    </p>

    <div
      style={{
        marginTop: "1.5rem",
        padding: "1rem",
        borderRadius: "12px",
        background: "rgba(255,255,255,0.06)",
        fontSize: "1.1rem",
        textAlign: "center"
      }}
    >
      <strong>Doctor Visit Summary</strong>
<br />
A simple, shareable summary of your recent logs is coming soon.
<br />
No files. No spreadsheets. Just a clean screen for your appointment.
<div id="copy-status" style={{ marginTop: "0.75rem", color: "#9aa4ff", fontSize: "0.9rem" }}></div>

<br /><br />
<button
onClick={() => {
  const lines: string[] = [];

  lines.push("WhippleTrack – Doctor Visit Summary");
  lines.push("");

  if (!hasAnyLogs) {
    lines.push(
      "No meals, gas/bloating, or stool logs have been recorded yet."
    );
  } else {
    if (summaryText) {
      lines.push(summaryText);
      lines.push("");
    }

    if (mealEntries.length > 0) {
      lines.push("Meals (most recent first):");
      mealEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
        lines.push(
          `- ${entry.createdAt}: ${entry.description}${notePart}`
        );
      });
      lines.push("");
    }

    if (gasEntries.length > 0) {
      lines.push("Gas / bloating (most recent first):");
      gasEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
        lines.push(
          `- ${entry.createdAt}: Gas ${entry.gasLevel}, Bloating ${entry.bloatLevel}${notePart}`
        );
      });
      lines.push("");
    }

    if (stoolEntries.length > 0) {
      lines.push("Stool / bowel movements (most recent first):");
      stoolEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
        const bloodText =
          entry.bloodFlag === "no"
            ? "Blood: no"
            : entry.bloodFlag === "yes"
            ? "Blood: yes"
            : "Blood: unsure";

        lines.push(
          `- ${entry.createdAt}: ${entry.stoolType} stool, Urgency ${entry.urgency}, ${bloodText}${notePart}`
        );
      });
    }
  }

  const summaryToCopy = lines.join("\n");

  navigator.clipboard.writeText(summaryToCopy);

  const msg = document.getElementById("copy-status");
  if (msg) {
    msg.innerText = "Summary copied.";
    setTimeout(() => {
      msg.innerText = "";
    }, 2000);
  }
}}
  style={{
    padding: "0.75rem 1.25rem",
    borderRadius: "10px",
    background: "#1e293b",
    color: "white",
    border: "1px solid rgba(255,255,255,0.2)",
    cursor: "pointer",
    fontSize: "0.95rem"
  }}
>
  Copy Summary
</button>

    </div>
  </section>
)}

      </main>

      <nav className="bottom-nav">
        <button onClick={() => setScreen("today")}>Today</button>
        <button onClick={() => setScreen("meal")}>Meal</button>
        <button onClick={() => setScreen("gas")}>Gas</button>
        <button onClick={() => setScreen("stool")}>Stool</button>
        <button onClick={() => setScreen("doctor")}>Doctor</button>

      </nav>
    </div>
  );
}

export default App;
