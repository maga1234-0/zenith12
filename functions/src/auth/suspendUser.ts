import * as functions from "firebase-functions/v1";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Suspend ou réactive un utilisateur dans Firebase Auth et Firestore.
 * Vérifie le rôle 'super_admin' via les Custom Claims.
 */
export const suspendUser = functions.https.onCall(async (data, context) => {
  // Sécurité : Vérification du rôle dans le token
  if (!context.auth || context.auth.token.role !== "super_admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Not authorized"
    );
  }

  const { uid, disabled } = data;
  if (!uid) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "L'identifiant de l'utilisateur (uid) est requis."
    );
  }

  try {
    // 1️⃣ Mettre à jour le statut dans Firebase Authentication (bloque la connexion)
    await getAuth().updateUser(uid, {
      disabled: disabled
    });

    // 2️⃣ Mettre à jour le document dans Firestore (bloque l'accès via AuthGate)
    await getFirestore().doc(`users/${uid}`).update({
      isActive: !disabled,
      status: disabled ? "suspended" : "active",
      updatedAt: new Date().toISOString()
    });

    return { success: true, message: disabled ? "Compte suspendu" : "Compte réactivé" };
  } catch (error: any) {
    console.error("Erreur lors de la suspension:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Une erreur est survenue : " + error.message
    );
  }
});
