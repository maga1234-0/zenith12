import * as functions from "firebase-functions";
import { getFirestore } from "firebase-admin/firestore";
import { getUserContext } from "../helpers/auth";
import { writeAuditLog } from "../audit/writeAuditLog";

export const createPayment = functions.https.onCall(
  async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError("unauthenticated", "Login required");
    }

    const { hotelId, reservationId, amount, method } = data;
    const user = await getUserContext(context.auth.uid);

    if (
      (user as any).hotelId !== hotelId && (user as any).role !== "super_admin" ||
      !["super_admin", "admin_hotel", "reception"].includes((user as any).role)
    ) {
      throw new functions.https.HttpsError("permission-denied", "Not allowed");
    }

    const db = getFirestore();

    const paymentData = {
      reservationId,
      amount: Number(amount),
      method: method || "non spécifié",
      status: "paid",
      processedBy: context.auth.uid,
      createdAt: new Date(),
    };

    await db.collection("hotels").doc(hotelId).collection("payments").add(paymentData);

    await writeAuditLog(hotelId, context.auth.uid, "FINANCE_CREATE_PAYMENT", {
      reservationId,
      amount,
      method
    });

    return { success: true };
  }
);
