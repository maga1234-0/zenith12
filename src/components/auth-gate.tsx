'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';

/**
 * AuthGate gère l'accès sécurisé à l'application.
 * Elle implémente le "CHECK AU LOGIN" via Custom Claims (getIdTokenResult)
 * et assure la synchronisation avec le statut du profil dans Firestore.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Étape 1 : On marque le composant comme monté pour stabiliser l'hydratation
  useEffect(() => {
    setMounted(true);
  }, []);

  // Étape 2 : Redirection vers login si non connecté (uniquement après montage)
  useEffect(() => {
    if (mounted && !isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router, mounted]);

  // Étape 3 : Vérification approfondie (Custom Claims + Firestore)
  useEffect(() => {
    async function verifyAccess() {
      if (mounted && user && db && auth) {
        setLoading(true);
        try {
          // --- CHECK AU LOGIN (Custom Claims) ---
          // On force le rafraîchissement du token pour obtenir les derniers claims
          const token = await user.getIdTokenResult(true);
          
          if (!token.claims.role) {
            // ❌ Pas de rôle = accès refusé
            console.warn("Accès refusé : Aucun rôle détecté dans les claims du token.");
            await signOut(auth);
            router.push('/login?error=unauthorized');
            return;
          }

          // --- VÉRIFICATION FIRESTORE (Source de vérité pour l'activité) ---
          const userRef = doc(db, "users", user.uid);
          const snap = await getDoc(userRef);
          
          if (!snap.exists()) {
            // Si le profil n'existe plus dans Firestore (supprimé de la liste Staff)
            await signOut(auth);
            router.push('/login?error=unauthorized');
            return;
          }

          const profile = snap.data();
          if (profile && profile.isActive === false) {
            // Si le compte est marqué comme suspendu
            await signOut(auth);
            router.push('/login?error=suspended');
            return;
          }

          // Tout est en règle, accès autorisé
          setLoading(false);
        } catch (e) {
          console.error("AuthGate verifyAccess error:", e);
          setLoading(false);
        }
      } else if (mounted && !user && !isUserLoading) {
        setLoading(false);
      }
    }

    if (mounted && !isUserLoading) {
      verifyAccess();
    }
  }, [user, db, auth, router, pathname, isUserLoading, mounted]);

  // Rendu de la page de login sans barrière
  if (pathname === '/login') return <>{children}</>;

  // Écran de verrouillage pendant la vérification de sécurité
  // Le texte "Vérification des habilitations sécurisées..." est désormais constant pour éviter les mismatches
  if (!mounted || isUserLoading || loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background text-foreground p-6">
        <div className="text-center space-y-8 max-w-sm">
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
            <Loader2 className="absolute inset-0 w-20 h-20 animate-spin text-primary" />
          </div>
          
          <div className="space-y-3">
            <h2 className="text-lg font-headline font-bold uppercase tracking-[0.4em] text-foreground">Zenith Stay</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground animate-pulse">
              Vérification des habilitations sécurisées...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
