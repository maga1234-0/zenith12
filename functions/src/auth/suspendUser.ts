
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
      "Action réservée aux Super Administrateurs."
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
    // 1️⃣ Mettre à jour le statut dans Firebase Authentication (bloque/autorise la connexion)
    await getAuth().updateUser(uid, {
      disabled: !!disabled
    });

    // 2️⃣ Mettre à jour le document dans Firestore
    await getFirestore().doc(`users/${uid}`).update({
      isActive: !disabled,
      status: disabled ? "suspended" : "active",
      updatedAt: new Date().toISOString()
    });

    return { 
      success: true, 
      message: disabled ? "Compte suspendu avec succès." : "Compte réactivé avec succès." 
    };
  } catch (error: any) {
    console.error("Erreur lors de l'opération de suspension:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Une erreur système est survenue : " + error.message
    );
  }
});
