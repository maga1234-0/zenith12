
'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';

/**
 * AuthGate gère l'accès sécurisé à l'application.
 * Elle vérifie non seulement l'authentification Firebase, mais aussi
 * l'existence et l'activité du profil dans Firestore (source de vérité).
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirection vers login si non connecté (et pas déjà sur login)
  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router]);

  useEffect(() => {
    async function verifyAccess() {
      // On ne vérifie que si l'utilisateur est authentifié via Firebase Auth
      if (user && db) {
        setLoading(true);
        try {
          const userRef = doc(db, "users", user.uid);
          const snap = await getDoc(userRef);
          
          // CONDITION STRICTE : Si le profil n'existe pas dans Firestore, 
          // c'est qu'il a été supprimé ou n'est pas autorisé.
          if (!snap.exists()) {
            await signOut(auth);
            router.push('/login?error=unauthorized');
            return;
          }

          // Vérification du statut d'activité
          const profile = snap.data();
          if (profile && profile.isActive === false) {
            await signOut(auth);
            router.push('/login?error=suspended');
            return;
          }

          // Tout est en règle
          setLoading(false);
        } catch (e) {
          console.error("AuthGate error:", e);
          setLoading(false);
        }
      } else if (!user && !isUserLoading) {
        setLoading(false);
      }
    }

    verifyAccess();
  }, [user, db, auth, router, pathname]);

  // Rendu de la page de login sans barrière
  if (pathname === '/login') return <>{children}</>;

  // Écran de chargement pendant la vérification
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
              Initialisation du profil sécurisé...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
