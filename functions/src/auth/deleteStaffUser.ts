import * as functions from "firebase-functions";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Supprime un utilisateur de Firebase Auth et de Firestore.
 * Seul un Super Admin peut exécuter cette action.
 */
export const deleteStaffUser = functions.https.onCall(async (data, context) => {
  // 1. Vérification de l'authentification
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "L'utilisateur doit être connecté pour effectuer cette action."
    );
  }

  const db = getFirestore();
  const callerSnap = await db.doc(`users/${context.auth.uid}`).get();
  const callerData = callerSnap.data();

  // 2. Vérification des droits (Seul super_admin peut supprimer un compte Auth)
  if (callerData?.role !== "super_admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Seul un Super Administrateur peut supprimer définitivement un compte."
    );
  }

  const { uid } = data;
  if (!uid) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "L'identifiant de l'utilisateur (uid) est requis."
    );
  }

  try {
    // 3. Suppression dans Firebase Auth
    await getAuth().deleteUser(uid);
    
    // 4. Suppression dans Firestore
    await db.doc(`users/${uid}`).delete();

    return { success: true, message: "Utilisateur supprimé avec succès." };
  } catch (error: any) {
    console.error("Erreur lors de la suppression de l'utilisateur:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Une erreur est survenue lors de la suppression : " + error.message
    );
  }
});
