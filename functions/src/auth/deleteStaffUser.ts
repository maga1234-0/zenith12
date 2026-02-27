
import * as functions from "firebase-functions/v1";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Supprime un utilisateur de Firebase Auth et de Firestore.
 * Vérifie le rôle 'super_admin' via les Custom Claims du token.
 */
export const deleteStaffUser = functions.https.onCall(async (data, context) => {
  // Sécurité : Vérification du claim 'role' dans le token d'authentification
  if (!context.auth || context.auth.token.role !== "super_admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Accès refusé : Seul un Super Administrateur peut supprimer un compte."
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
    // 1️⃣ Suppression dans Firebase Authentication (Empêche toute reconnexion)
    await getAuth().deleteUser(uid);
    
    // 2️⃣ Suppression dans Firestore (Nettoie les données de profil)
    await getFirestore().doc(`users/${uid}`).delete();

    return { success: true, message: "Utilisateur supprimé avec succès." };
  } catch (error: any) {
    console.error("Erreur lors de la suppression:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Une erreur est survenue lors de la suppression : " + error.message
    );
  }
});
