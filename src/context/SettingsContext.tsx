import Storage from "expo-sqlite/kv-store";
import { createContext, useContext, useState, type ReactNode } from "react";

import {
  DEFAULT_GOAL_TARGET,
  GOAL_OPTIONS,
  type GoalType,
} from "@/lib/goals";
import { ACCENTS, type AccentName } from "@/theme/colors";

export type ThemePreference = "system" | "light" | "dark";

export type Settings = {
  theme: ThemePreference;
  accent: AccentName;
  typingFontSize: number;
  hapticsEnabled: boolean;
  shakeToRestart: boolean;
  goalType: GoalType;
  goalTarget: number; // tests per day, or minutes per day
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  accent: "teal",
  typingFontSize: 20,
  hapticsEnabled: true,
  shakeToRestart: true,
  goalType: "tests",
  goalTarget: DEFAULT_GOAL_TARGET.tests,
};

const STORAGE_KEY = "settings";
const THEMES: ThemePreference[] = ["system", "light", "dark"];

type SettingsContextValue = {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  // For changes that touch more than one setting at once (e.g. goal type + target).
  updateSettings: (changes: Partial<Settings>) => void;
  resetSettings: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

// Reads synchronously so the first frame already has the saved theme (no flash).
function loadSettingsSync(): Settings {
  try {
    const raw = Storage.getItemSync(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as Settings;

    // A bad stored value shouldn't crash the theme lookup.
    if (!THEMES.includes(saved.theme)) saved.theme = DEFAULT_SETTINGS.theme;
    if (!(saved.accent in ACCENTS)) saved.accent = DEFAULT_SETTINGS.accent;
    if (!(saved.goalType in GOAL_OPTIONS)) saved.goalType = DEFAULT_SETTINGS.goalType;
    if (!GOAL_OPTIONS[saved.goalType].includes(saved.goalTarget)) {
      saved.goalTarget = DEFAULT_GOAL_TARGET[saved.goalType];
    }
    return saved;
  } catch (e) {
    console.warn("Couldn't load settings", e);
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: Settings) {
  Storage.setItem(STORAGE_KEY, JSON.stringify(settings)).catch(console.warn);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettingsSync());

  function updateSettings(changes: Partial<Settings>) {
    const next = { ...settings, ...changes };
    setSettings(next);
    saveSettings(next);
  }

  function updateSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    updateSettings({ [key]: value });
  }

  function resetSettings() {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
  }

  return (
    <SettingsContext.Provider
      value={{ settings, updateSetting, updateSettings, resetSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used inside a SettingsProvider");
  }
  return context;
}
