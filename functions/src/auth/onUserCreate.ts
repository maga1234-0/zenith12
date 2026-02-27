
import * as functions from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

/**
 * Trigger Cloud Function qui s'exécute à la création d'un utilisateur Firebase Auth.
 * Crée un profil par défaut dans Firestore et définit les Custom Claims pour la sécurité.
 */
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const auth = getAuth();
  const userRef = db.doc(`users/${user.uid}`);
  
  // Vérifier si le document existe déjà (ex: invitation admin créée via l'onglet Personnel)
  const userSnap = await userRef.get();
  
  let role = "staff";
  let hotelId = "zenith-01";

  if (userSnap.exists) {
    // Si un profil existe déjà (invitation), on récupère ses paramètres
    const data = userSnap.data();
    role = data?.role || role;
    hotelId = data?.hotelId || hotelId;
  } else {
    // Sinon, on crée un profil par défaut sécurisé
    await userRef.set({
      id: user.uid,
      role: role,
      hotelId: hotelId,
      email: user.email,
      firstName: user.displayName?.split(" ")[0] || "Nouvel",
      lastName: user.displayName?.split(" ")[1] || "Utilisateur",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  // CRITICAL: Définir les Custom Claims pour le "CHECK AU LOGIN" et la sécurité des fonctions
  await auth.setCustomUserClaims(user.uid, { 
    role: role,
    hotelId: hotelId
  });
});
