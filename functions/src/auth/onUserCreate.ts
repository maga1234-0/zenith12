
import * as functions from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

/**
 * Trigger Cloud Function qui s'exécute à la création d'un utilisateur Firebase Auth.
 * Définit les rôles et établissements, avec une configuration spéciale pour l'admin principal.
 */
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const auth = getAuth();
  const userRef = db.doc(`users/${user.uid}`);
  
  const userSnap = await userRef.get();
  
  // Configuration par défaut
  let role = "staff";
  let hotelId = "zenith-01";
  let status = "active";

  // Cas spécial : Administrateur principal
  if (user.email === "admin@zenith-stay.com") {
    role = "super_admin";
    hotelId = "hotel_zenith";
  }

  if (userSnap.exists) {
    // Si un profil existe déjà (invitation via UI), on récupère ses paramètres
    const data = userSnap.data();
    role = data?.role || role;
    hotelId = data?.hotelId || hotelId;
    status = data?.status || status;
  } else {
    // Sinon (premier login direct), on crée le profil
    await userRef.set({
      id: user.uid,
      role: role,
      hotelId: hotelId,
      email: user.email,
      firstName: user.displayName?.split(" ")[0] || (role === "super_admin" ? "Admin" : "Nouveau"),
      lastName: user.displayName?.split(" ")[1] || (role === "super_admin" ? "Système" : "Membre"),
      isActive: status === "active",
      status: status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  // CRITICAL: Définition des Custom Claims pour la sécurité via AuthGate
  // Cela permet à AuthGate de lire token.claims.role
  await auth.setCustomUserClaims(user.uid, { 
    role: role,
    hotelId: hotelId
  });
  
  console.log(`Claims set for ${user.email}: role=${role}, hotelId=${hotelId}`);
});
