
import { auth } from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";

export const onUserCreate = auth.user().onCreate(async (user) => {
  const db = getFirestore();
  const userRef = db.collection("users").doc(user.uid);
  
  // 1. Vérifier si un profil existe déjà par UID (créé par AuthGate ou manuellement)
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
      // On supprimera l'invitation après migration vers UID document
      await emailRef.delete();
    }
  }

  const isSuperAdmin = user.email === "admin@zenith-stay.com" || user.email?.includes("superadmin");
  
  const userProfile = {
    id: user.uid,
    hotelId: invitationData?.hotelId || (isSuperAdmin ? "global" : "zenith-01"),
    firstName: invitationData?.firstName || user.displayName?.split(" ")[0] || "Nouvel",
    lastName: invitationData?.lastName || user.displayName?.split(" ")[1] || "Utilisateur",
    email: user.email,
    phone: invitationData?.phone || user.phoneNumber || "",
    password: invitationData?.password || "",
    role: invitationData?.role || (isSuperAdmin ? "super_admin" : "staff"),
    isActive: invitationData?.isActive ?? true,
    createdAt: invitationData?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await userRef.set(userProfile, { merge: true });
});
