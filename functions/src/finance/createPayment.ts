import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";
import { getUserContext } from "../helpers/permissions";
import { writeAuditLog } from "../helpers/audit";
import { checkAuth } from "../helpers/auth";

/**
 * Traite un nouveau paiement pour une réservation.
 * Vérifie l'appartenance à l'hôtel et les permissions du rôle.
 */
export const createPayment = onCall(async (request) => {
  const auth = checkAuth(request);
  const { hotelId, reservationId, amount, method } = request.data;

  if (!hotelId || !reservationId || !amount) {
    throw new HttpsError("invalid-argument", "Données de paiement incomplètes.");
  }

  // Récupération du contexte utilisateur (rôle et hôtel rattaché)
  const user = await getUserContext(auth.uid);

  // Vérification de sécurité : l'utilisateur doit appartenir à l'hôtel et avoir un rôle autorisé
  if (
    (user.hotelId !== hotelId && user.role !== "super_admin") ||
    !["super_admin", "admin_hotel", "reception"].includes(user.role)
  ) {
    throw new HttpsError("permission-denied", "Accès refusé : vous n'avez pas les droits pour traiter ce paiement.");
  }

  const db = getFirestore();

  const paymentData = {
    reservationId,
    amount: Number(amount),
    method: method || "non spécifié",
    status: "paid",
    processedBy: auth.uid,
    createdAt: new Date(),
  };

  // Enregistrement du paiement dans la sous-collection de l'hôtel
  await db.collection("hotels").doc(hotelId).collection("payments").add(paymentData);

  // Journalisation de l'action dans l'audit log
  await writeAuditLog(hotelId, auth.uid, "CREATE_PAYMENT", {
    reservationId,
    amount,
    method,
  });

  return { success: true, message: "Paiement enregistré avec succès." };
});
