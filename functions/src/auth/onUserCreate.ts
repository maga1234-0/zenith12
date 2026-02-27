
import { auth } from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";

export const onUserCreate = auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const userRef = db.collection("users").doc(user.uid);
  
  // Vérifier si un profil existe déjà (créé par AuthGate ou via une invitation manuelle de l'admin)
  const userSnap = await userRef.get();
  if (userSnap.exists && userSnap.data()?.role) {
    // Ne pas écraser le rôle si déjà présent
    return;
  }

  const isSuperAdmin = user.email === "admin@zenith-stay.com" || user.email?.includes("superadmin");
  
  const userProfile = {
    id: user.uid,
    hotelId: isSuperAdmin ? "global" : "zenith-01",
    firstName: user.displayName?.split(" ")[0] || "Nouvel",
    lastName: user.displayName?.split(" ")[1] || "Utilisateur",
    email: user.email,
    phone: user.phoneNumber || "",
    role: isSuperAdmin ? "super_admin" : "staff",
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  await userRef.set(userProfile, { merge: true });
});
