import { getFirestore } from "firebase-admin/firestore";
import { CallableRequest, HttpsError } from "firebase-functions/v2/https";

export function checkAuth(request: CallableRequest) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "L'utilisateur doit être connecté.");
  }
  return request.auth;
}

export async function getUserContext(uid: string) {
  const db = getFirestore();
  const userSnap = await db.doc(`users/${uid}`).get();

  if (!userSnap.exists) {
    throw new Error("User not found");
  }

  return userSnap.data();
}
