import { getFirestore } from "firebase-admin/firestore";

export async function isRoomAvailable(hotelId: string, roomId: string, checkIn: string, checkOut: string): Promise<boolean> {
  const db = getFirestore();
  
  const reservationsSnapshot = await db
    .collection("hotels")
    .doc(hotelId)
    .collection("reservations")
    .where("roomId", "==", roomId)
    .where("status", "in", ["Confirmé", "Arrivé"])
    .get();

  for (const doc of reservationsSnapshot.docs) {
    const res = doc.data();
    // Logique simple de chevauchement de dates
    const overlap = (checkIn < res.checkOutDate) && (checkOut > res.checkInDate);
    if (overlap) return false;
  }

  return true;
}
