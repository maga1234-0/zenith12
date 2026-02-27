
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { useFirestore, useMemoFirebase } from "@/firebase";
import { doc, onSnapshot } from "firebase/firestore";

interface SystemLogos {
  primary?: { url: string; updatedAt: any };
  dark?: { url: string; updatedAt: any };
  icon?: { url: string; updatedAt: any };
}

interface SystemSettings {
  systemName: string;
  autoBackups: boolean;
  currency: string;
  language: string;
  logos?: SystemLogos;
}

const dictionaries: Record<string, Record<string, string>> = {
  "French (FR)": {
    dashboard: "Tableau de bord",
    reservations: "Réservations",
    inventory: "Inventaire",
    crm: "CRM Client",
    staff: "Personnel",
    housekeeping: "Gouvernance",
    activity: "Journal d'opérations",
    finance: "Finance",
    analytics: "Analytique",
    hotels: "Établissements",
    security: "Sécurité",
    settings: "Paramètres",
    logout: "Déconnexion",
    regionalization: "Régionalisation",
    system_config: "Configuration du système",
    save_system: "Sauvegarder Système",
    update_profile: "Mettre à jour mon profil",
    billing_currency: "Devise de facturation",
    interface_language: "Langue de l'interface",
    my_profile: "Mon Profil",
    firstName: "Prénom",
    lastName: "Nom",
    email: "Email",
    phone: "Téléphone",
    system_identity: "Identité du Système",
    auto_backups: "Sauvegardes automatiques cloud",
    active_backups_desc: "Activer la réplication quotidienne des données",
    pms_display_name: "Nom d'affichage PMS",
    global_search: "Recherche globale...",
    notifications: "Notifications",
    my_account: "Mon Compte",
    stats_occupancy: "Taux d'occupation",
    stats_revenue: "Revenus Encaissés",
    stats_adr: "ADR (Prix moyen)",
    stats_revpar: "RevPAR",
    weekly_analysis: "Analyse d'Activité Hebdomadaire",
    operational_flow: "Flux opérationnel",
    download_report: "Télécharger Rapport PDF",
    group_view: "Vue Groupe",
    collaborator_profile: "Mon Profil Collaborateur",
    required: "Obligatoire"
  },
  "English (UK)": {
    dashboard: "Dashboard",
    reservations: "Reservations",
    inventory: "Inventory",
    crm: "Guest CRM",
    staff: "Staff Management",
    housekeeping: "Housekeeping",
    activity: "Activity Logs",
    finance: "Finance",
    analytics: "Analytics",
    hotels: "Hotels",
    security: "Security",
    settings: "Settings",
    logout: "Logout",
    regionalization: "Regionalization",
    system_config: "System Configuration",
    save_system: "Save System",
    update_profile: "Update Profile",
    billing_currency: "Billing Currency",
    interface_language: "Interface Language",
    my_profile: "My Profile",
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    phone: "Phone",
    system_identity: "System Identity",
    auto_backups: "Auto Cloud Backups",
    active_backups_desc: "Enable daily data replication",
    pms_display_name: "PMS Display Name",
    global_search: "Global search...",
    notifications: "Notifications",
    my_account: "My Account",
    stats_occupancy: "Occupancy Rate",
    stats_revenue: "Collected Revenue",
    stats_adr: "ADR (Average Rate)",
    stats_revpar: "RevPAR",
    weekly_analysis: "Weekly Activity Analysis",
    operational_flow: "Operational Flow",
    download_report: "Download PDF Report",
    group_view: "Group View",
    collaborator_profile: "My Staff Profile",
    required: "Required"
  }
};

interface SettingsContextType {
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  currencySymbol: string;
  currencyCode: string;
  localeCode: string;
  t: (key: string) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const db = useFirestore();
  const [settings, setSettings] = useState<SystemSettings>({
    systemName: "Zenith Stay",
    autoBackups: true,
    currency: "US Dollar (USD)",
    language: "French (FR)",
  });

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem("zenith_settings");
    if (saved) {
      try {
        setSettings(prev => ({ ...prev, ...JSON.parse(saved) }));
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  // Subscribe to global system settings in Firestore
  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(doc(db, "system", "settings"), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<SystemSettings>;
        setSettings(prev => ({
          ...prev,
          ...data,
          logos: data.logos || prev.logos
        }));
      }
    });
    return () => unsub();
  }, [db]);

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem("zenith_settings", JSON.stringify(updated));
  };

  const currencySymbol = useMemo(() => {
    if (settings.currency.includes("USD")) return "$";
    if (settings.currency.includes("GBP")) return "£";
    if (settings.currency.includes("EUR")) return "€";
    if (settings.currency.includes("CDF")) return "FC";
    if (settings.currency.includes("RWF")) return "RF";
    if (settings.currency.includes("KES")) return "KSh";
    if (settings.currency.includes("UGX")) return "USh";
    return "$";
  }, [settings.currency]);

  const currencyCode = useMemo(() => {
    if (settings.currency.includes("USD")) return "USD";
    if (settings.currency.includes("GBP")) return "GBP";
    if (settings.currency.includes("EUR")) return "EUR";
    if (settings.currency.includes("CDF")) return "CDF";
    if (settings.currency.includes("RWF")) return "RWF";
    if (settings.currency.includes("KES")) return "KES";
    if (settings.currency.includes("UGX")) return "UGX";
    return "USD";
  }, [settings.currency]);

  const localeCode = useMemo(() => {
    if (settings.language.toLowerCase().includes("english")) return "en-GB";
    return "fr-FR";
  }, [settings.language]);

  const t = (key: string) => {
    const dict = dictionaries[settings.language] || dictionaries["French (FR)"];
    return dict[key] || key;
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, currencySymbol, currencyCode, localeCode, t }}>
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
