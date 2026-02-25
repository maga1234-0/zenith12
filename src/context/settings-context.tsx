"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";

interface SystemSettings {
  systemName: string;
  autoBackups: boolean;
  currency: string;
  language: string;
}

interface SettingsContextType {
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  currencySymbol: string;
  localeCode: string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings>({
    systemName: "Zenith Stay",
    autoBackups: true,
    currency: "Euro (EUR)",
    language: "English (UK)",
  });

  useEffect(() => {
    const saved = localStorage.getItem("zenith_settings");
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem("zenith_settings", JSON.stringify(updated));
  };

  const currencySymbol = useMemo(() => {
    if (settings.currency.includes("USD")) return "$";
    if (settings.currency.includes("GBP")) return "£";
    return "€";
  }, [settings.currency]);

  const localeCode = useMemo(() => {
    if (settings.language.includes("French")) return "fr-FR";
    if (settings.language.includes("German")) return "de-DE";
    if (settings.language.includes("US")) return "en-US";
    return "en-GB";
  }, [settings.language]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, currencySymbol, localeCode }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
