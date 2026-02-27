
import * as functions from "firebase-functions";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Trigger Cloud Function qui s'exécute à la création d'un utilisateur Firebase Auth.
 * Crée un profil par défaut dans Firestore seulement si aucun document n'existe déjà.
 */
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const userRef = db.doc(`users/${user.uid}`);
  
  // Vérifier si le document existe déjà (ex: invitation admin créée via l'onglet Personnel)
  const userSnap = await userRef.get();
  
  if (!userSnap.exists) {
    // Si aucune donnée n'existe, on crée un profil par défaut sécurisé
    await userRef.set({
      id: user.uid,
      role: "staff",
      hotelId: "zenith-01",
      email: user.email,
      firstName: user.displayName?.split(" ")[0] || "Nouvel",
      lastName: user.displayName?.split(" ")[1] || "Utilisateur",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
});
