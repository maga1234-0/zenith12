'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, LogOut, AlertCircle } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';

/**
 * AuthGate ensures the user is authenticated and has a valid profile document.
 * It redirects to /login if the user is unauthenticated.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);

  // Reference to the user profile document
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  // Handle redirection to login if not authenticated
  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    } else if (user && pathname === '/login') {
      router.push('/');
    }
  }, [user, isUserLoading, pathname, router]);

  // Provision user profile if it doesn't exist
  useEffect(() => {
    let provisioningTimer: NodeJS.Timeout;

    if (user && !isProfileLoading && !profile && db && !isProvisioning) {
      setIsProvisioning(true);
      const userProfile = {
        id: user.uid,
        hotelId: 'zenith-01',
        firstName: user.isAnonymous ? 'Guest' : (user.displayName?.split(' ')[0] || 'Admin'),
        lastName: user.isAnonymous ? 'User' : (user.displayName?.split(' ')[1] || 'User'),
        email: user.email || 'guest@zenith.com',
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      
      setDocumentNonBlocking(doc(db, 'users', user.uid), userProfile, { merge: true });
      
      provisioningTimer = setTimeout(() => {
        setIsProvisioning(false);
      }, 2000);
    }

    return () => {
      if (provisioningTimer) clearTimeout(provisioningTimer);
    };
  }, [user, isProfileLoading, profile, db, isProvisioning]);

  // Timeout safety: if stuck in loading for too long, show options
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

  // If we are on the login page, just render children
  if (pathname === '/login') {
    return <>{children}</>;
  }

  // Determine if we should show the loading screen
  const showLoading = isUserLoading || (user && (isProfileLoading || (!profile && isProvisioning) || !profile));

  if (showLoading) {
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
              {isProvisioning ? 'Provisioning secure workspace...' : 'Authenticating secure session...'}
            </p>
          </div>

          {showTimeoutMessage && (
            <div className="pt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="flex items-center gap-2 justify-center text-accent text-xs">
                <AlertCircle className="w-4 h-4" />
                <p>Connection is taking longer than expected</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="text-[10px] uppercase font-bold tracking-widest border-muted">
                  Retry Connection
                </Button>
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-destructive">
                  <LogOut className="w-3 h-3 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // If no user and not loading, we've already handled the redirect via useEffect
  if (!user) return null;

  return <>{children}</>;
}
