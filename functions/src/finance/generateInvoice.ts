import { firestore } from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { writeAuditLog } from "../helpers/audit";

/**
 * Trigger automatique : génère une facture dès qu'un paiement est créé.
 */
export const generateInvoice = firestore
  .document("hotels/{hotelId}/payments/{paymentId}")
  .onCreate(async (snap, context) => {
    const { hotelId } = context.params;
    const payment = snap.data();
    const db = getFirestore();

    if (!payment) return;

    const invoiceData = {
      reservationId: payment.reservationId,
      guestName: payment.guestName || "Client", // Optionnel selon les données du paiement
      amount: payment.amount,
      total: payment.amount,
      date: new Date().toISOString(),
      createdAt: new Date(),
      status: "Générée",
      paymentId: context.params.paymentId
    };

    // Enregistrement de la facture dans la sous-collection de l'hôtel
    await db.collection("hotels").doc(hotelId).collection("invoices").add(invoiceData);

    // Journalisation automatique par le système
    await writeAuditLog(hotelId, "system", "GENERATE_INVOICE_AUTO", {
      paymentId: context.params.paymentId,
      reservationId: payment.reservationId,
      amount: payment.amount
    });
  });
