import * as functions from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { writeAuditLog } from "../audit/writeAuditLog";

export const generateInvoice = functions.firestore
  .document("hotels/{hotelId}/payments/{paymentId}")
  .onCreate(async (snap, context) => {
    const { hotelId } = context.params;
    const payment = snap.data();
    const db = getFirestore();

    if (!payment) return;

    await db.collection("hotels").doc(hotelId).collection("invoices").add({
      reservationId: payment.reservationId,
      total: payment.amount,
      createdAt: new Date(),
      status: "Générée",
      paymentId: context.params.paymentId
    });

    await writeAuditLog(hotelId, "system", "FINANCE_GENERATE_INVOICE", {
      paymentId: context.params.paymentId,
      reservationId: payment.reservationId
    });
  });
