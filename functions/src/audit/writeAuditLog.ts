import { getFirestore } from "firebase-admin/firestore";

/**
 * Enregistre une action dans le journal d'audit d'un hôtel.
 * Utilise le chemin normalisé 'audit_logs'.
 */
export async function writeAuditLog(
  hotelId: string,
  userId: string,
  action: string,
  payload: any
) {
  const db = getFirestore();

  await db.collection("hotels").doc(hotelId).collection("audit_logs").add({
    userId,
    action,
    payload: JSON.stringify(payload),
    timestamp: new Date().toISOString(),
    createdAt: new Date(), // Pour le tri Firestore
  });
}
