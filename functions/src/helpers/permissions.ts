import { getFirestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";

export async function checkRole(uid: string, allowedRoles: string[]) {
  const db = getFirestore();
  const userDoc = await db.collection("users").doc(uid).get();
  
  if (!userDoc.exists) {
    throw new HttpsError("not-found", "Profil utilisateur introuvable.");
  }

  const userData = userDoc.data();
  if (!userData || !allowedRoles.includes(userData.role)) {
    throw new HttpsError("permission-denied", "Accès refusé : privilèges insuffisants.");
  }

  return userData;
}

export async function getUserContext(uid: string) {
  const db = getFirestore();
  const userSnap = await db.doc(`users/${uid}`).get();

  if (!userSnap.exists) {
    throw new Error("User not found");
  }

  return userSnap.data();
}

export function hasPermission(role: string, allowed: string[]) {
  return allowed.includes(role);
}
