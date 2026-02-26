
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
  currencyCode: string;
  localeCode: string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings>({
    systemName: "Zenith Stay",
    autoBackups: true,
    currency: "US Dollar (USD)",
    language: "French (FR)",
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
    if (settings.currency.includes("EUR")) return "€";
    return "$"; // Default to USD symbol
  }, [settings.currency]);

  const currencyCode = useMemo(() => {
    if (settings.currency.includes("USD")) return "USD";
    if (settings.currency.includes("GBP")) return "GBP";
    if (settings.currency.includes("EUR")) return "EUR";
    return "USD";
  }, [settings.currency]);

  const localeCode = useMemo(() => {
    if (settings.language.toLowerCase().includes("english")) return "en-GB";
    if (settings.language.toLowerCase().includes("german")) return "de-DE";
    return "fr-FR";
  }, [settings.language]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, currencySymbol, currencyCode, localeCode }}>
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
