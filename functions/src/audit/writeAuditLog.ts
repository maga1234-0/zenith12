import { firestore } from "firebase-functions/v1";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

export const auditLogTrigger = firestore
  .document("hotels/{hotelId}/reservations/{resId}")
  .onWrite(async (change, context) => {
    const db = getFirestore();
    const { hotelId, resId } = context.params;
    
    let action = "MODIFICATION";
    if (!change.before.exists) action = "CRÉATION";
    if (!change.after.exists) action = "SUPPRESSION";

    const auditEntry = {
      action,
      resource: `reservations/${resId}`,
      timestamp: FieldValue.serverTimestamp(),
      details: change.after.exists ? change.after.data() : change.before.data(),
    };

    await db.collection("hotels").doc(hotelId).collection("audit_logs").add(auditEntry);
  });
