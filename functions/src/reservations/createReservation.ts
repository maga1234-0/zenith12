import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { checkAuth } from "../helpers/auth";
import { isRoomAvailable } from "./checkOverbooking";
import { writeAuditLog } from "../audit/writeAuditLog";

export const createReservation = onCall(async (request) => {
  const auth = checkAuth(request);
  const db = getFirestore();
  
  const { hotelId, roomId, guestName, checkInDate, checkOutDate, amount } = request.data;

  if (!hotelId || !roomId || !guestName || !checkInDate || !checkOutDate) {
    throw new HttpsError("invalid-argument", "Données de réservation incomplètes.");
  }

  // Vérification de disponibilité côté serveur
  const available = await isRoomAvailable(hotelId, roomId, checkInDate, checkOutDate);
  if (!available) {
    throw new HttpsError("already-exists", "Cette chambre est déjà réservée pour ces dates.");
  }

  const reservationId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
  const resData = {
    id: reservationId,
    guestName,
    roomId,
    hotelId,
    checkInDate,
    checkOutDate,
    amount: Number(amount),
    status: "Confirmé",
    createdBy: auth.uid,
    createdAt: FieldValue.serverTimestamp(),
  };

  await db.collection("hotels").doc(hotelId).collection("reservations").doc(reservationId).set(resData);
  
  // Mise à jour optionnelle du statut de la chambre si arrivée immédiate
  if (new Date(checkInDate).toDateString() === new Date().toDateString()) {
    await db.collection("hotels").doc(hotelId).collection("rooms").doc(roomId).update({ status: "occupied" });
  }

  // Journalisation de l'opération
  await writeAuditLog(hotelId, auth.uid, "RES_CREATE_BOOKING", {
    reservationId,
    guestName,
    roomId,
    amount
  });

  return { success: true, reservationId };
});
