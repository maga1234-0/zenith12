
'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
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
    let provisioningTimer: NodeJS.Timeout;

    if (user && !isProfileLoading && !profile && db && !isProvisioning) {
      setIsProvisioning(true);
      
      // Mode démo Super Admin activé par le bouton de la login page
      const isSuperDemo = localStorage.getItem('zenith_super_admin_demo') === 'true';
      const isSuperEmail = user.email?.toLowerCase().includes('super') || user.email === 'admin@zenith-stay.com';
      const isSuper = isSuperDemo || isSuperEmail;
      
      const userProfile = {
        id: user.uid,
        hotelId: isSuper ? 'global' : 'zenith-01',
        firstName: isSuperDemo ? 'Super' : (user.isAnonymous ? 'Invité' : (user.displayName?.split(' ')[0] || 'Directeur')),
        lastName: isSuperDemo ? 'Admin' : (user.isAnonymous ? 'Utilisateur' : (user.displayName?.split(' ')[1] || 'Général')),
        email: user.email || (isSuperDemo ? 'super-demo@zenith.com' : 'invite@zenith.com'),
        phone: "+33 0 00 00 00 00", // Par défaut car obligatoire
        role: isSuper ? 'super_admin' : 'admin_hotel',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      
      setDocumentNonBlocking(doc(db, 'users', user.uid), userProfile, { merge: true });
      
      // On nettoie le flag après usage
      if (isSuperDemo) localStorage.removeItem('zenith_super_admin_demo');

      provisioningTimer = setTimeout(() => {
        setIsProvisioning(false);
      }, 2000);
    }

    return () => {
      if (provisioningTimer) clearTimeout(provisioningTimer);
    };
  }, [user, isProfileLoading, profile, db, isProvisioning]);

  useEffect(() => {
    let timeoutTimer: NodeJS.Timeout;
    if (user && !profile && !isUserLoading) {
      timeoutTimer = setTimeout(() => {
        setShowTimeoutMessage(true);
      }, 8000);
    } else {
      setShowTimeoutMessage(false);
    }
    return () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };
  }, [user, profile, isUserLoading]);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (pathname === '/login') {
    return <>{children}</>;
  }

  const getLoadingMessage = () => {
    if (!mounted) return 'Chargement sécurisé...';
    if (isProvisioning) return 'Initialisation des accès...';
    return 'Chargement sécurisé...'; // Unifié pour éviter les erreurs d'hydratation
  };

  const showLoading = isUserLoading || (user && (isProfileLoading || (!profile && isProvisioning) || !profile));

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
              {getLoadingMessage()}
            </p>
          </div>

          {showTimeoutMessage && mounted && (
            <div className="pt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="flex items-center gap-2 justify-center text-accent text-xs">
                <AlertCircle className="w-4 h-4" />
                <p>Connexion sécurisée en cours...</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="text-[10px] uppercase font-bold tracking-widest border-muted">
                  Réessayer
                </Button>
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-destructive">
                  <LogOut className="w-3 h-3 mr-2" />
                  Déconnexion
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!user || !profile) return null;

  return <>{children}</>;
}
