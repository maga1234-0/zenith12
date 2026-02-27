'use client';

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";
import {
  getFirestore,
  doc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import { type SystemLogoType } from "@/lib/placeholder-images";

/**
 * Télécharge un nouveau logo système vers Firebase Storage et met à jour Firestore.
 * 
 * @param file Le fichier image à télécharger
 * @param logoType Le type de logo (primary, dark, icon)
 * @returns L'URL de téléchargement publique du logo
 */
export async function uploadSystemLogo(
  file: File,
  logoType: SystemLogoType
) {
  const storage = getStorage();
  const db = getFirestore();

  if (!file.type.startsWith("image/")) {
    throw new Error("Seules les images sont autorisées.");
  }

  if (file.size > 2 * 1024 * 1024) {
    throw new Error("La taille maximale est de 2 Mo.");
  }

  const path = `logos/system/${logoType}.png`;
  const logoRef = ref(storage, path);

  // 1️⃣ Téléchargement vers Storage
  await uploadBytes(logoRef, file, {
    contentType: file.type
  });

  // 2️⃣ Récupération de l'URL publique
  const url = await getDownloadURL(logoRef);

  // 3️⃣ Sauvegarde du lien dans les paramètres système de Firestore
  await updateDoc(doc(db, "system", "settings"), {
    [`logos.${logoType}`]: {
      url,
      updatedAt: serverTimestamp()
    }
  });

  return url;
}
