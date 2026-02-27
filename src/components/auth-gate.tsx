
'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, ShieldAlert, RefreshCw } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

/**
 * AuthGate gère l'accès sécurisé à l'application.
 * Implémente une vérification résiliente des rôles via Custom Claims et Firestore.
 * Gère les erreurs 'internal' avec un mécanisme de retry.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [isValidated, setIsValidated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function verifyAccess() {
      // Attendre que tout soit prêt
      if (!mounted || isUserLoading || !user || !db || !auth) return;

      try {
        console.log(`AuthGate: Vérification des habilitations pour ${user.email} (Essai ${retryCount + 1})`);
        
        // 1. Récupération des jetons et claims
        let tokenResult = await user.getIdTokenResult();
        
        // 2. Vérification Firestore (Source de vérité pour le profil)
        const userRef = doc(db, "users", user.uid);
        let snap = await getDoc(userRef);
        
        // Cas spécial bootstrap admin principal
        if (!snap.exists() && user.email === 'admin@zenith-stay.com') {
          if (retryCount < 5) {
            console.log("AuthGate: Attente du profil Super Admin...");
            setTimeout(() => setRetryCount(prev => prev + 1), 2000);
            return;
          }
        }

        if (!snap.exists()) {
          // Si on n'a ni profil Firestore ni claim role, c'est un compte non autorisé
          if (!tokenResult.claims.role) {
            console.warn("AuthGate: Aucun profil et aucun claim trouvé.");
            await signOut(auth);
            router.push('/login?error=unauthorized');
            return;
          }
        }

        const profile = snap.data();
        if (profile && profile.isActive === false) {
          console.warn("AuthGate: Compte suspendu détecté.");
          await signOut(auth);
          router.push('/login?error=suspended');
          return;
        }

        // 3. Synchronisation Jeton / Profil
        // Si le profil dit qu'on a un rôle mais que le jeton est vide, on force le rafraîchissement
        if (!tokenResult.claims.role && profile?.role) {
          console.log("AuthGate: Rafraîchissement forcé du jeton...");
          await user.getIdToken(true);
        }

        setIsValidated(true);
        setError(null);

        // Redirection vers le dashboard si on est sur la page de login
        if (pathname === '/login') {
          router.push('/');
        }
      } catch (e: any) {
        console.error("AuthGate: Exception capturée:", e);
        
        // Gestion des erreurs internes avec retry
        if ((e.code === 'internal' || e.code === 'unavailable') && retryCount < 3) {
          console.log("AuthGate: Erreur système détectée, nouvelle tentative dans 1s...");
          setTimeout(() => setRetryCount(prev => prev + 1), 1000);
        } else {
          setError(`Erreur de validation (${e.code || 'unknown'}): ${e.message || 'Problème de communication avec le service de sécurité'}`);
        }
      }
    }

    if (mounted && user && !isUserLoading) {
      verifyAccess();
    } else if (mounted && !user && !isUserLoading && pathname !== '/login') {
      // Redirection vers login si non connecté
      router.push('/login');
    }
  }, [user, db, auth, router, pathname, isUserLoading, mounted, retryCount]);

  // Rendu de la page de login sans restriction
  if (pathname === '/login') return <>{children}</>;

  // Écran de chargement pendant la validation
  if (!mounted || isUserLoading || (user && !isValidated && !error)) {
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
              Authentification des habilitations...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Écran d'erreur fatale
  if (error) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4">
        <Card className="max-w-md bg-card/30 border-destructive/50 shadow-2xl">
          <CardContent className="pt-8 text-center space-y-6">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8 text-destructive" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-headline font-bold">Système Verrouillé</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Une erreur critique est survenue lors de la vérification de vos droits d'accès.
              </p>
              <div className="p-3 bg-muted/30 rounded-lg text-[10px] font-mono text-left overflow-auto max-h-24">
                {error}
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <Button onClick={() => window.location.reload()} className="bg-primary hover:bg-primary/90 rounded-xl gap-2 font-bold uppercase text-[10px] tracking-widest">
                <RefreshCw className="w-4 h-4" /> Réessayer la connexion
              </Button>
              <Button 
                variant="outline" 
                onClick={() => signOut(auth).then(() => router.push('/login'))}
                className="rounded-xl border-muted text-muted-foreground uppercase text-[10px] font-bold tracking-widest"
              >
                Changer de compte
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
