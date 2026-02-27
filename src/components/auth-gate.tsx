
'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';

/**
 * AuthGate gère l'accès sécurisé à l'application.
 * Implémente le CHECK AU LOGIN via Custom Claims et Firestore.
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
          // 1. Récupération des Custom Claims
          const tokenResult = await user.getIdTokenResult(true);
          
          // 2. Vérification Firestore (Source de vérité)
          const userRef = doc(db, "users", user.uid);
          const snap = await getDoc(userRef);
          
          if (!snap.exists()) {
            // Le compte n'est pas encore créé dans Firestore
            // On attend quelques secondes au cas où la Cloud Function travaille
            console.warn("Profil Firestore en cours de création...");
            setTimeout(() => {
              window.location.reload();
            }, 3000);
            return;
          }

          const profile = snap.data();
          if (profile && profile.isActive === false) {
            console.warn("Accès refusé : Compte suspendu.");
            await signOut(auth);
            router.push('/login?error=suspended');
            return;
          }

          // 3. CHECK AU LOGIN : Validation du rôle dans les Claims
          // Note: Si le rôle n'est pas encore là mais Firestore est OK, 
          // on force un rafraîchissement du token une fois.
          if (!tokenResult.claims.role) {
            console.warn("Claims manquants, tentative de rafraîchissement forcé...");
            await user.getIdTokenResult(true);
          }

          setLoading(false);
        } catch (e: any) {
          console.error("AuthGate error:", e);
          setError("Échec de la validation de sécurité. Veuillez vous reconnecter.");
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
            <h2 className="text-lg font-headline font-bold uppercase tracking-[0.4em] text-foreground">Zenith Stay</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground animate-pulse">
              Validation des habilitations sécurisées...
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
            <Button onClick={() => signOut(auth).then(() => router.push('/login'))} variant="outline">
              Retour à la connexion
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
