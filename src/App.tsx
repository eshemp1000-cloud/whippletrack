// src/App.tsx
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Screen = "today" | "meal" | "gas" | "stool" | "med" | "doctor";
type DoctorSummaryRange = "today" | "7days" | "30days";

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

interface MedicationEntry {
  id: number;
  createdAt: string;
  name: string;
  dose?: string;
  note?: string;
}

const MEAL_STORAGE_KEY = "whippletrack_meal_entries";
const GAS_STORAGE_KEY = "whippletrack_gas_entries";
const STOOL_STORAGE_KEY = "whippletrack_stool_entries";
const MED_STORAGE_KEY = "whippletrack_med_entries";

function formatTime(date: Date | string | number): string {
  if (!date) return "Unknown time";

  const actualDate =
    date instanceof Date
      ? date
      : new Date(
          typeof date === "string" || typeof date === "number"
            ? date
            : ""
        );

  if (isNaN(actualDate.getTime())) {
    return "Unknown time";
  }

  return actualDate.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}



function App() {
  const [screen, setScreen] = useState<Screen>("today");
const [summaryRange, setSummaryRange] =
  useState<DoctorSummaryRange>("today");
const [copyStatus, setCopyStatus] = useState("");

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

  const [medEntries, setMedEntries] = useState<MedicationEntry[]>(() => {
    try {
      const raw = localStorage.getItem(MED_STORAGE_KEY);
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

  const [medName, setMedName] = useState("");
  const [medDose, setMedDose] = useState("");
  const [medNote, setMedNote] = useState("");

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

  useEffect(() => {
    localStorage.setItem(MED_STORAGE_KEY, JSON.stringify(medEntries));
  }, [medEntries]);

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

  const deleteMedication = (id: number) => {
    setMedEntries(prev => prev.filter(e => e.id !== id));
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

  const handleSaveMedication = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();

    if (!medName.trim() && !medDose.trim() && !medNote.trim()) {
      setScreen("today");
      return;
    }

    const newEntry: MedicationEntry = {
      id: now.getTime(),
      createdAt: formatTime(now),
      name: medName.trim() || "Medication logged",
      dose: medDose.trim() ? medDose.trim() : undefined,
      note: medNote.trim() ? medNote.trim() : undefined,
    };

    setMedEntries(prev => [newEntry, ...prev]);
    setMedName("");
    setMedDose("");
    setMedNote("");
    setScreen("today");
  };

  // Unified recent log (meals + gas + stool + meds), newest first, labeled
  type LogItemType = "meal" | "gas" | "stool" | "med";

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
    ...medEntries.map<LogItem>(m => ({
      id: m.id,
      createdAt: m.createdAt,
      type: "med",
      text: `Med: ${m.name}${m.dose ? ` (${m.dose})` : ""}`,
    })),
  ]
    .sort((a, b) => b.id - a.id)
    .slice(0, 10);

  // Simple overall summary (all-time counts)
  const mealCount = mealEntries.length;
  const gasCount = gasEntries.length;
  const stoolCount = stoolEntries.length;
  const medCount = medEntries.length;
  const hasAnyLogs = mealCount + gasCount + stoolCount + medCount > 0;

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
  if (medCount > 0) {
    summaryParts.push(
      `${medCount} medication log${medCount > 1 ? "s" : ""}`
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
              <button onClick={() => setScreen("med")}>
                Add Medication
              </button>

              <h3>Recent log</h3>

              <button
                onClick={() => {
                  setMealEntries([]);
                  setGasEntries([]);
                  setStoolEntries([]);
                  setMedEntries([]);
                  localStorage.removeItem(MEAL_STORAGE_KEY);
                  localStorage.removeItem(GAS_STORAGE_KEY);
                  localStorage.removeItem(STOOL_STORAGE_KEY);
                  localStorage.removeItem(MED_STORAGE_KEY);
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
                    When you eat, take medication, feel gas or bloating, or
                    have a bowel movement, tap one of the buttons above. This
                    screen is here to keep a gentle record, not to judge you.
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
                      if (item.type === "med") deleteMedication(item.id);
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

        {screen === "med" && (
          <section className="card today-card">
            <h2 className="card-title">Medication</h2>
            <form onSubmit={handleSaveMedication}>
              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>
                  Medication name
                </div>
                <input
                  type="text"
                  value={medName}
                  onChange={e => setMedName(e.target.value)}
                  style={{ width: "100%" }}
                  placeholder="Example: Creon, Omeprazole, Imodium"
                />
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>Dose (optional)</div>
                <input
                  type="text"
                  value={medDose}
                  onChange={e => setMedDose(e.target.value)}
                  style={{ width: "100%" }}
                  placeholder="Example: 25,000 x 6, 20 mg"
                />
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ marginBottom: "0.25rem" }}>
                  Optional notes (timing, why you took it, effects)
                </div>
                <textarea
                  value={medNote}
                  onChange={e => setMedNote(e.target.value)}
                  style={{ width: "100%", minHeight: "4rem" }}
                  placeholder="Example: took with dinner, helped with cramping."
                />
              </div>

              <button type="submit">Save</button>
              <button
                type="button"
                onClick={() => {
                  setMedName("");
                  setMedDose("");
                  setMedNote("");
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
              This screen shows a simple visit summary you can share with your
              doctor.
            </p>          <div
            style={{
              marginTop: "1rem",
              marginBottom: "0.75rem",
              fontSize: "0.95rem",
            }}
          >
            <span style={{ marginRight: "0.5rem", opacity: 0.8 }}>
              Time range:
            </span>

            <button
              type="button"
              onClick={() => setSummaryRange("today")}
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.3)",
                background:
                  summaryRange === "today"
                    ? "rgba(148,163,253,0.35)"
                    : "transparent",
                color: "white",
                marginRight: "0.25rem",
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setSummaryRange("7days")}
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.3)",
                background:
                  summaryRange === "7days"
                    ? "rgba(148,163,253,0.35)"
                    : "transparent",
                color: "white",
                marginRight: "0.25rem",
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              Last 7 days
            </button>

            <button
              type="button"
              onClick={() => setSummaryRange("30days")}
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.3)",
                background:
                  summaryRange === "30days"
                    ? "rgba(148,163,253,0.35)"
                    : "transparent",
                color: "white",
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              Last 30 days
            </button>
          </div>


            <div
              style={{
                marginTop: "1.5rem",
                padding: "1rem",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.06)",
                fontSize: "1.1rem",
                textAlign: "center",
              }}
            >
              <strong>Doctor Visit Summary</strong>
              <br />
              A simple, shareable summary of your recent logs.
              <br />
              No files. No spreadsheets. Just a clean screen for your
              appointment.
              <div
                id="copy-status"
                style={{
                  marginTop: "0.75rem",
                  color: "#9aa4ff",
                  fontSize: "0.9rem",
                }}
              ></div>

              <br />
              <br />
              <button
                onClick={() => {
  const now = new Date();

  const isInRange = (createdAt: string): boolean => {
    const d = new Date(createdAt);
    if (Number.isNaN(d.getTime())) {
      // If we somehow have a bad date, keep it in the summary
      return true;
    }

    if (summaryRange === "today") {
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    }

    const daysAgo = (n: number) => {
      const copy = new Date(now);
      copy.setDate(copy.getDate() - n);
      return copy;
    };

    if (summaryRange === "7days") {
      const sevenDaysAgo = daysAgo(7);
      return d >= sevenDaysAgo;
    }

    if (summaryRange === "30days") {
      const thirtyDaysAgo = daysAgo(30);
      return d >= thirtyDaysAgo;
    }

    return true;
  };

  const filteredMealEntries = mealEntries.filter(entry =>
    isInRange(entry.createdAt)
  );
  const filteredGasEntries = gasEntries.filter(entry =>
    isInRange(entry.createdAt)
  );
  const filteredStoolEntries = stoolEntries.filter(entry =>
    isInRange(entry.createdAt)
  );
  const filteredMedEntries = medEntries.filter(entry =>
    isInRange(entry.createdAt)
  );

  const hasAnyLogsInRange =
    filteredMealEntries.length > 0 ||
    filteredGasEntries.length > 0 ||
    filteredStoolEntries.length > 0 ||
    filteredMedEntries.length > 0;

  const lines: string[] = [];

  // Header that reflects the chosen time range
  const header =
    summaryRange === "today"
      ? "WhippleTrack – Doctor Visit Summary TODAY"
      : summaryRange === "7days"
      ? "WhippleTrack – Doctor Visit Summary LAST 7 DAYS"
      : "WhippleTrack – Doctor Visit Summary LAST 30 DAYS";

  lines.push(header);
  lines.push("");

  if (!hasAnyLogsInRange) {
    lines.push(
      "No meals, gas/bloating, stool, or medication logs in the selected time range."
    );
  } else {
    // Optional free-text summary from the user, if you already have this
    if (summaryText) {
      lines.push(summaryText);
      lines.push("");
    }

    // Meals
    if (filteredMealEntries.length > 0) {
      lines.push("Meals (most recent first):");
      filteredMealEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
lines.push(
  `- ${entry.description}${notePart}`
);

      });
      lines.push("");
    }

    // Gas / bloating
    if (filteredGasEntries.length > 0) {
      lines.push("Gas / bloating (most recent first):");
      filteredGasEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
lines.push(
  `- Gas ${entry.gasLevel}, Bloating ${entry.bloatLevel}${notePart}`
);

      });
      lines.push("");
    }

      // Stool / bowel movements
  if (filteredStoolEntries.length > 0) {
    lines.push("Stool / bowel movements (most recent first):");
    filteredStoolEntries.slice(0, 5).forEach(entry => {
      const notePart = entry.note ? ` — Note: ${entry.note}` : "";
lines.push(
  `- Stool ${entry.stoolType}, Urgency ${entry.urgency}, Blood: ${entry.bloodFlag}${notePart}`
);

    });
    lines.push("");
  }


    // Medications
    if (filteredMedEntries.length > 0) {
      lines.push("Medications (most recent first):");
      filteredMedEntries.slice(0, 5).forEach(entry => {
        const notePart = entry.note ? ` – Note: ${entry.note}` : "";
        // We lean on the note here, since your note already carries rich detail.
lines.push(
  `- ${notePart ? notePart.slice(3) : "Medication taken"}`
);

      });
      lines.push("");
    }
  }

  const fullSummary = lines.join("\n");
  void navigator.clipboard.writeText(fullSummary);
  setCopyStatus("Summary copied");
}}

              >
                Copy Summary
                {copyStatus && <div id="copy-status">{copyStatus}</div>}

              </button>
              <button
  type="button"
  onClick={() => window.print()}
  style={{ marginLeft: "0.75rem", padding: "0.25rem 0.75rem", borderRadius: "999px" }}
>
  Print / Save PDF for MyChart

</button>
<p style={{ marginTop: "0.75rem", fontSize: "0.8rem", opacity: 0.8 }}>
  To share this in MyChart, tap “Print / Save PDF for MyChart”, choose “Save as PDF”
  in the print dialog, then upload that file in MyChart or your hospital portal.
</p>


            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button onClick={() => setScreen("today")}>Today</button>
        <button onClick={() => setScreen("meal")}>Meal</button>
        <button onClick={() => setScreen("gas")}>Gas</button>
        <button onClick={() => setScreen("stool")}>Stool</button>
        <button onClick={() => setScreen("med")}>Med</button>
        <button onClick={() => setScreen("doctor")}>Doctor</button>
      </nav>
    </div>
  );
}

export default App;
