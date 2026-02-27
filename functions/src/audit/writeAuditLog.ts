import { getFirestore } from "firebase-admin/firestore";

/**
 * Enregistre une action dans le journal d'audit d'un hôtel.
 */
export async function writeAuditLog(
  hotelId: string,
  userId: string,
  action: string,
  payload: any
) {
  const db = getFirestore();

  await db.collection("hotels").doc(hotelId).collection("auditLogs").add({
    userId,
    action,
    payload,
    createdAt: new Date(),
  });
}
