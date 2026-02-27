import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";
import { checkAuth } from "../helpers/auth";

export const generateInvoice = onCall(async (request) => {
  checkAuth(request);
  const db = getFirestore();
  const { reservationId, hotelId } = request.data;

  const resDoc = await db.collection("hotels").doc(hotelId).collection("reservations").doc(reservationId).get();
  if (!resDoc.exists) throw new HttpsError("not-found", "Réservation introuvable.");

  const data = resDoc.data();
  const invoiceId = `INV-${Date.now()}`;

  const invoice = {
    id: invoiceId,
    reservationId,
    guestName: data?.guestName,
    amount: data?.amount,
    date: new Date().toISOString(),
    status: "Générée"
  };

  // Simule l'enregistrement en base
  await db.collection("hotels").doc(hotelId).collection("invoices").doc(invoiceId).set(invoice);

  return { invoiceId, invoice };
});

export const createPayment = onCall(async (request) => {
  checkAuth(request);
  // Logique de traitement de paiement simplifiée
  return { success: true, transactionId: `TXN-${Math.random().toString(36).substr(2, 9)}` };
});
