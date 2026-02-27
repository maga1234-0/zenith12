import { getFirestore } from "firebase-admin/firestore";

/**
 * Enregistre manuellement une action dans le journal d'audit d'un hôtel.
 * Utile pour les actions qui ne sont pas déclenchées par un onWrite Firestore.
 * 
 * @param hotelId - L'identifiant de l'hôtel.
 * @param userId - L'identifiant de l'utilisateur ayant effectué l'action.
 * @param action - Le type d'action (ex: "LOGIN", "EXPORT_PDF").
 * @param payload - Les données additionnelles liées à l'événement.
 */
export async function writeAuditLog(
  hotelId: string,
  userId: string,
  action: string,
  payload: any
) {
  const db = getFirestore();

  await db.collection(`hotels/${hotelId}/auditLogs`).add({
    userId,
    action,
    payload,
    createdAt: new Date(),
  });
}
