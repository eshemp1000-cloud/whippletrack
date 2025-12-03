// src/App.tsx
import React, { useEffect, useState, FormEvent } from "react";

type Screen = "today" | "meal" | "gas" | "stool";

type GasLevel = "none" | "mild" | "moderate" | "severe";
type BloatLevel = "none" | "mild" | "moderate" | "severe";

type StoolType = "soft" | "formed" | "loose" | "watery";
type UrgencyLevel = "calm" | "rushed" | "couldnt-wait";
type PainLevel = "none" | "mild" | "strong";
type GasRelief = "no-change" | "some-relief" | "big-relief";
type BloodFlag = "no" | "yes" | "unsure";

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

  const [gasEntries, setGasEntries] = useState<GasEntry[]>([]);
  const [stoolEntries, setStoolEntries] = useState<StoolEntry[]>([]);

  const [gasLevel, setGasLevel] = useState<GasLevel>("mild");
  const [bloatLevel, setBloatLevel] = useState<BloatLevel>("mild");
  const [gasNote, setGasNote] = useState("");

  const [stoolType, setStoolType] = useState<StoolType>("formed");
  const [urgency, setUrgency] = useState<UrgencyLevel>("calm");
  const [pain, setPain] = useState<PainLevel>("none");
  const [gasRelief, setGasRelief] = useState<GasRelief>("no-change");
  const [bloodFlag, setBloodFlag] = useState<BloodFlag>("no");
  const [stoolNote, setStoolNote] = useState("");

  useEffect(() => {
    const rawGas = localStorage.getItem(GAS_STORAGE_KEY);
    if (rawGas) setGasEntries(JSON.parse(rawGas));

    const rawStool = localStorage.getItem(STOOL_STORAGE_KEY);
    if (rawStool) setStoolEntries(JSON.parse(rawStool));
  }, []);

  useEffect(() => {
    localStorage.setItem(GAS_STORAGE_KEY, JSON.stringify(gasEntries));
  }, [gasEntries]);

  useEffect(() => {
    localStorage.setItem(STOOL_STORAGE_KEY, JSON.stringify(stoolEntries));
  }, [stoolEntries]);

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

    setGasEntries((prev) => [newEntry, ...prev]);
    setGasNote("");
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

    setStoolEntries((prev) => [newEntry, ...prev]);
    setStoolNote("");
    setScreen("today");
  };

  const latestGas = gasEntries[0];
  const latestStool = stoolEntries[0];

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

              {latestGas && (
                <div>
                  {latestGas.gasLevel} gas • {latestGas.bloatLevel} bloating •{" "}
                  {latestGas.createdAt}
                </div>
              )}

              {latestStool && (
                <div>
                  {latestStool.stoolType} stool • {latestStool.createdAt}
                </div>
              )}
            </section>
          </div>
        )}

        {screen === "meal" && (
          <section className="card">
            <h2 className="card-title">Meal</h2>
            <p>
              Simple meal screen placeholder. You can log what you ate and how
              you feel after in a future version.
            </p>
            <button type="button" onClick={() => setScreen("today")}>
              Back to Today
            </button>
          </section>
        )}

        {screen === "gas" && (
          <form onSubmit={handleSaveGas}>
            <h2>Gas / Bloating</h2>

            <select
              value={gasLevel}
              onChange={(e) => setGasLevel(e.target.value as GasLevel)}
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>

            <select
              value={bloatLevel}
              onChange={(e) => setBloatLevel(e.target.value as BloatLevel)}
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>

            <textarea
              value={gasNote}
              onChange={(e) => setGasNote(e.target.value)}
            />

            <button type="submit">Save</button>
            <button type="button" onClick={() => setScreen("today")}>
              Cancel
            </button>
          </form>
        )}

        {screen === "stool" && (
          <form onSubmit={handleSaveStool}>
            <h2>Stool</h2>

            <select
              value={stoolType}
              onChange={(e) => setStoolType(e.target.value as StoolType)}
            >
              <option value="soft">Soft</option>
              <option value="formed">Formed</option>
              <option value="loose">Loose</option>
              <option value="watery">Watery</option>
            </select>

            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
            >
              <option value="calm">Calm</option>
              <option value="rushed">Rushed</option>
              <option value="couldnt-wait">Couldn't wait</option>
            </select>

            <select
              value={bloodFlag}
              onChange={(e) => setBloodFlag(e.target.value as BloodFlag)}
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
              <option value="unsure">Unsure</option>
            </select>

            <textarea
              value={stoolNote}
              onChange={(e) => setStoolNote(e.target.value)}
            />

            <button type="submit">Save</button>
            <button type="button" onClick={() => setScreen("today")}>
              Cancel
            </button>
          </form>
        )}
      </main>

      <nav className="bottom-nav">
        <button onClick={() => setScreen("today")}>Today</button>
        <button onClick={() => setScreen("meal")}>Meal</button>
        <button onClick={() => setScreen("gas")}>Gas</button>
        <button onClick={() => setScreen("stool")}>Stool</button>
      </nav>
    </div>
  );
}

export default App;
