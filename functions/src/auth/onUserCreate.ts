
import * as functions from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

/**
 * Trigger Cloud Function qui s'exécute à la création d'un utilisateur Firebase Auth.
 * Configure le Super Administrateur et définit les Custom Claims.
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

  // CAS SPÉCIAL : Super Administrateur principal
  if (user.email === "admin@zenith-stay.com") {
    role = "super_admin";
    hotelId = "hotel_zenith";
    status = "active";
    console.log(`Boostrapping Super Admin: ${user.email}`);
  } else if (userSnap.exists) {
    // Si un profil existe déjà (invité via UI), on respecte ses paramètres
    const data = userSnap.data();
    role = data?.role || role;
    hotelId = data?.hotelId || hotelId;
    status = data?.status || status;
  }

  // Création ou mise à jour du profil Firestore
  await userRef.set({
    id: user.uid,
    role: role,
    hotelId: hotelId,
    email: user.email,
    firstName: user.displayName?.split(" ")[0] || (role === "super_admin" ? "Admin" : "Nouveau"),
    lastName: user.displayName?.split(" ")[1] || (role === "super_admin" ? "Système" : "Membre"),
    isActive: status === "active",
    status: status,
    createdAt: userSnap.exists ? (userSnap.data()?.createdAt || new Date().toISOString()) : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  // Définition immédiate des Custom Claims pour la sécurité JWT
  await auth.setCustomUserClaims(user.uid, { 
    role: role,
    hotelId: hotelId
  });
  
  console.log(`Habilitations configurées pour ${user.email}: role=${role}, hotelId=${hotelId}`);
});
