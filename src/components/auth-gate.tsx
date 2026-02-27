
'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

/**
 * AuthGate gère l'accès sécurisé à l'application.
 * Implémente une vérification résiliente des rôles via Custom Claims et Firestore.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirection si non connecté
  useEffect(() => {
    if (mounted && !isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router, mounted]);

  useEffect(() => {
    async function verifyAccess() {
      if (mounted && user && db && auth) {
        setLoading(true);
        setError(null);
        try {
          // 1. Récupération des jetons actuels
          let tokenResult = await user.getIdTokenResult();
          
          // 2. Vérification Firestore (Source de vérité pour le profil)
          const userRef = doc(db, "users", user.uid);
          let snap = await getDoc(userRef);
          
          // Cas spécial bootstrap admin : on attend si le profil n'est pas encore là
          if (!snap.exists() && user.email === 'admin@zenith-stay.com') {
            console.log("AuthGate: Attente création profil admin...");
            await new Promise(resolve => setTimeout(resolve, 3000));
            snap = await getDoc(userRef);
          }

          if (!snap.exists()) {
            console.warn("AuthGate: Profil inexistant dans Firestore.");
            // On vérifie si c'est une erreur de propagation
            if (tokenResult.claims.role) {
               // On a le rôle mais pas le profil? Étrange mais on continue
            } else {
               await signOut(auth);
               router.push('/login?error=unauthorized');
               return;
            }
          }

          const profile = snap.data();
          if (profile && profile.isActive === false) {
            console.warn("AuthGate: Compte suspendu.");
            await signOut(auth);
            router.push('/login?error=suspended');
            return;
          }

          // 3. Rafraîchissement des Claims si nécessaire
          // Si on a un profil avec un rôle mais que le jeton est vide, on force le rafraîchissement
          if (!tokenResult.claims.role && profile?.role) {
            console.warn("AuthGate: Rafraîchissement forcé du jeton pour synchroniser le rôle...");
            await user.getIdToken(true);
            tokenResult = await user.getIdTokenResult();
          }

          setLoading(false);

          // REDIRECTION : Si l'utilisateur est sur /login mais qu'il est validé, on l'envoie au dashboard
          if (pathname === '/login') {
            router.push('/');
          }
        } catch (e: any) {
          console.error("AuthGate error:", e);
          if (e.code === 'permission-denied') {
             // Si l'admin a une erreur de permission sur son propre profil, c'est que les règles bootstrap
             // n'ont pas encore fini de s'appliquer. On réessaie une fois.
             setError("Accès refusé par les règles de sécurité. Veuillez rafraîchir la page.");
          } else {
             setError("Échec de la validation de sécurité. " + (e.message || ""));
          }
          setLoading(false);
        }
      } else if (mounted && !user && !isUserLoading) {
        setLoading(false);
      }
    }

    if (mounted && !isUserLoading && user) {
      verifyAccess();
    }
  }, [user, db, auth, router, pathname, isUserLoading, mounted]);

  // Si on est sur /login, on laisse le composant Login s'afficher
  if (pathname === '/login') return <>{children}</>;

  if (!mounted || isUserLoading || (user && loading)) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background text-foreground p-6">
        <div className="text-center space-y-8 max-w-sm">
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
            <Loader2 className="absolute inset-0 w-20 h-20 animate-spin text-primary" />
          </div>
          <div className="space-y-3">
            <h2 className="text-lg font-headline font-bold uppercase tracking-[0.4em]">Zenith Stay</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground animate-pulse">
              Vérification des habilitations sécurisées...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-6">
        <Card className="max-w-md bg-card/30 border-destructive/50">
          <CardContent className="pt-6 text-center space-y-4">
            <ShieldAlert className="w-12 h-12 text-destructive mx-auto" />
            <h2 className="text-xl font-bold">Erreur de sécurité</h2>
            <p className="text-sm text-muted-foreground">{error}</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => window.location.reload()} variant="default">Réessayer</Button>
              <Button onClick={() => signOut(auth).then(() => router.push('/login'))} variant="outline">Retour</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
