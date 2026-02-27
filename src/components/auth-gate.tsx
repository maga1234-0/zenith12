
'use client';

import { useEffect, useState, useRef } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, LogOut, AlertCircle } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);
  const [mounted, setMounted] = useState(false);
  const provisioningAttempted = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    } else if (user && pathname === '/login') {
      router.push('/');
    }
  }, [user, isUserLoading, pathname, router]);

  useEffect(() => {
    const runProvisioning = async () => {
      // On ne lance le provisioning que si l'utilisateur est connecté et le profil chargé
      if (user && db && !isProfileLoading && !provisioningAttempted.current) {
        
        // ✅ STRATÉGIE : VÉRIFIER AVANT D'ÉCRASER (Logique suggérée)
        // 1. Vérifier si le rôle existe déjà dans le cache du hook useDoc
        if (profile && profile.role) {
          provisioningAttempted.current = true;
          return;
        }

        // 2. Vérifier avec une lecture directe pour éviter toute condition de course
        const freshSnap = await getDoc(doc(db, "users", user.uid));
        if (freshSnap.exists() && freshSnap.data()?.role) {
          provisioningAttempted.current = true;
          return;
        }

        // Sinon, on entame le processus de création unique
        provisioningAttempted.current = true;
        setIsProvisioning(true);

        try {
          let invitationData = null;
          
          // Chercher une invitation par e-mail
          if (user.email) {
            const emailDocRef = doc(db, 'users', user.email);
            const emailDocSnap = await getDoc(emailDocRef);

            if (emailDocSnap.exists()) {
              invitationData = emailDocSnap.data();
              deleteDocumentNonBlocking(emailDocRef);
            }
          }

          const emailLower = user.email?.toLowerCase() || '';
          const isSuperEmail = emailLower.includes('super') || emailLower === 'admin@zenith-stay.com';
          const isReceptionEmail = emailLower.includes('reception');

          let autoRole = 'staff';
          if (isSuperEmail) autoRole = 'super_admin';
          else if (isReceptionEmail) autoRole = 'reception';

          const userProfile = {
            id: user.uid,
            hotelId: invitationData?.hotelId || (isSuperEmail ? 'global' : 'zenith-01'),
            firstName: invitationData?.firstName || (isSuperEmail ? 'Super' : (isReceptionEmail ? 'Réception' : (user.displayName?.split(' ')[0] || 'Utilisateur'))),
            lastName: invitationData?.lastName || (isSuperEmail ? 'Admin' : (isReceptionEmail ? 'Hôtel' : (user.displayName?.split(' ')[1] || 'Zenith'))),
            email: user.email || 'user@zenith.com',
            phone: invitationData?.phone || "+33 0 00 00 00 00",
            role: invitationData?.role || autoRole,
            isActive: invitationData?.isActive ?? true,
            createdAt: invitationData?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          
          // Créer le document seulement si le rôle n'est pas déjà défini (Merge par sécurité)
          setDocumentNonBlocking(doc(db, 'users', user.uid), userProfile, { merge: true });
          
        } catch (e) {
          console.error("Provisioning error:", e);
        } finally {
          setTimeout(() => setIsProvisioning(false), 800);
        }
      }
    };

    runProvisioning();
  }, [user, isProfileLoading, profile, db]);

  useEffect(() => {
    if (!user) {
      provisioningAttempted.current = false;
    }
  }, [user]);

  useEffect(() => {
    let timeoutTimer: NodeJS.Timeout;
    if (user && !profile && !isUserLoading) {
      timeoutTimer = setTimeout(() => {
        setShowTimeoutMessage(true);
      }, 10000);
    } else {
      setShowTimeoutMessage(false);
    }
    return () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };
  }, [user, profile, isUserLoading]);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  const showLoading = isUserLoading || (user && (isProfileLoading || isProvisioning || (!profile && !provisioningAttempted.current)));

  // Correction de l'erreur d'hydratation : le texte initial doit être identique au serveur
  if (!mounted || showLoading) {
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

          {mounted && showTimeoutMessage && (
            <div className="pt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="flex items-center gap-2 justify-center text-accent text-xs">
                <AlertCircle className="w-4 h-4" />
                <p>Tentative de reconnexion en cours...</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="text-[10px] uppercase font-bold tracking-widest border-muted rounded-xl">
                  Actualiser la page
                </Button>
                <Button variant="ghost" size="sm" onClick={async () => { await signOut(auth); router.push('/login'); }} className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-destructive">
                  Déconnexion
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
