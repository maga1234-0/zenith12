
import { auth } from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";

export const onUserCreate = auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const userRef = db.collection("users").doc(user.uid);
  
  // 1. VÉRIFICATION : Ne rien faire si le profil existe déjà avec un rôle
  // Cela évite d'écraser un rôle défini manuellement (ex: Manager) par un rôle par défaut.
  const userSnap = await userRef.get();
  if (userSnap.exists && userSnap.data()?.role) {
    return;
  }

  // 2. Vérifier si une invitation (document par email) existe
  let invitationData = null;
  if (user.email) {
    const emailRef = db.collection("users").doc(user.email);
    const emailSnap = await emailRef.get();
    if (emailSnap.exists()) {
      invitationData = emailSnap.data();
      // On supprime l'invitation temporaire après migration
      await emailRef.delete();
    }
  }

  const emailLower = user.email?.toLowerCase() || '';
  const isSuperAdmin = emailLower === "admin@zenith-stay.com" || emailLower.includes("superadmin");
  const isReception = emailLower.includes("reception");
  
  const userProfile = {
    id: user.uid,
    hotelId: invitationData?.hotelId || (isSuperAdmin ? "global" : "zenith-01"),
    firstName: invitationData?.firstName || user.displayName?.split(" ")[0] || (isSuperAdmin ? "Super" : (isReception ? "Réception" : "Nouvel")),
    lastName: invitationData?.lastName || user.displayName?.split(" ")[1] || (isSuperAdmin ? "Admin" : (isReception ? "Hôtel" : "Utilisateur")),
    email: user.email,
    phone: invitationData?.phone || user.phoneNumber || "+33 0 00 00 00 00",
    role: invitationData?.role || (isSuperAdmin ? "super_admin" : (isReception ? "reception" : "staff")),
    isActive: invitationData?.isActive ?? true,
    createdAt: invitationData?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // ✅ CRÉER LE USER SEULEMENT S'IL N'EXISTE PAS
  await userRef.set(userProfile, { merge: true });
});
