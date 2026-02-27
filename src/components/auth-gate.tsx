
'use client';

import { useEffect, useState, useRef } from 'react';
import { useUser, useFirestore, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2, AlertCircle } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);
  const provisioningAttempted = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    } else if (user && pathname === '/login') {
      router.push('/');
    }
  }, [user, isUserLoading, pathname, router]);

  useEffect(() => {
    async function loadAndProvisionUser() {
      if (user && db && !provisioningAttempted.current) {
        provisioningAttempted.current = true;
        
        try {
          const userRef = doc(db, "users", user.uid);
          const snap = await getDoc(userRef);
          
          if (!snap.exists() || !snap.data()?.role) {
            // Création initiale si nécessaire (fallback du client)
            let invitationData = null;
            if (user.email) {
              const emailDocRef = doc(db, 'users', user.email);
              const emailDocSnap = await getDoc(emailDocRef);
              if (emailDocSnap.exists()) {
                invitationData = emailDocSnap.data();
                deleteDocumentNonBlocking(emailDocRef);
              }
            }

            const emailLower = user.email?.toLowerCase() || '';
            const isSuper = emailLower.includes('super') || emailLower === 'admin@zenith-stay.com';
            const isReception = emailLower.includes('reception');

            const profile = {
              id: user.uid,
              hotelId: invitationData?.hotelId || (isSuper ? 'global' : 'zenith-01'),
              role: invitationData?.role || (isSuper ? 'super_admin' : (isReception ? 'reception' : 'staff')),
              firstName: invitationData?.firstName || user.displayName?.split(' ')[0] || 'Utilisateur',
              lastName: invitationData?.lastName || user.displayName?.split(' ')[1] || 'Zenith',
              email: user.email,
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };

            setDocumentNonBlocking(userRef, profile, { merge: true });
          }
        } catch (e) {
          console.error("AuthGate error:", e);
        } finally {
          setLoading(false);
        }
      } else if (!user && !isUserLoading) {
        setLoading(false);
      }
    }

    loadAndProvisionUser();
  }, [user, db, isUserLoading]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading && user) {
      timer = setTimeout(() => setShowTimeoutMessage(true), 8000);
    }
    return () => clearTimeout(timer);
  }, [loading, user]);

  if (pathname === '/login') return <>{children}</>;

  if (!mounted || isUserLoading || loading) {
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
              Vérification des accès sécurisés...
            </p>
          </div>

          {showTimeoutMessage && (
            <div className="pt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-2 justify-center text-accent text-xs">
                <AlertCircle className="w-4 h-4" />
                <p>Synchronisation lente...</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="text-[10px] font-bold uppercase rounded-xl">
                Actualiser
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
