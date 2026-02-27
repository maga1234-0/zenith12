"use client";

import { useEffect } from "react";
import { useSettings } from "@/context/settings-context";
import { PlaceHolderImages } from "@/lib/placeholder-images";

/**
 * Composant client qui met à jour dynamiquement le favicon du navigateur
 * en fonction de l'URL définie dans les paramètres système (Firestore).
 */
export function DynamicFavicon() {
  const { settings } = useSettings();
  
  useEffect(() => {
    // URL de l'icône dans Firestore ou logo par défaut du système
    const defaultIcon = PlaceHolderImages.find(img => img.id === 'system-logo')?.imageUrl;
    const iconUrl = settings.logos?.icon?.url || settings.logos?.primary?.url || defaultIcon;

    if (!iconUrl) return;

    // Recherche de la balise link icon existante ou création d'une nouvelle
    let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
    
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    link.href = iconUrl;
  }, [settings.logos]);

  return null;
}