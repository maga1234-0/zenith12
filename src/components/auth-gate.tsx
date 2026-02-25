'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

/**
 * AuthGate ensures the user is authenticated and has a valid profile document.
 * It redirects to /login if the user is unauthenticated.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const [isProvisioning, setIsProvisioning] = useState(false);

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
    if (user && !isProfileLoading && !profile && db && !isProvisioning) {
      setIsProvisioning(true);
      const userProfile = {
        id: user.uid,
        hotelId: 'zenith-01',
        firstName: user.isAnonymous ? 'Guest' : 'Admin',
        lastName: 'User',
        email: user.email || 'guest@zenith.com',
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      
      setDocumentNonBlocking(doc(db, 'users', user.uid), userProfile, { merge: true });
      
      const timer = setTimeout(() => {
        setIsProvisioning(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, isProfileLoading, profile, db, isProvisioning]);

  // If we are on the login page, just render children (no need to gate the login page)
  if (pathname === '/login') {
    return <>{children}</>;
  }

  // Show loading state while auth or profile is being established
  const showLoading = isUserLoading || (user && isProfileLoading) || (user && !profile) || isProvisioning;

  if (showLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <div className="text-center space-y-6">
          <div className="relative mx-auto w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <Loader2 className="absolute inset-0 w-16 h-16 animate-spin text-primary" />
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-headline font-bold uppercase tracking-[0.3em] text-foreground">Zenith Stay</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground animate-pulse">Authenticating secure session...</p>
          </div>
        </div>
      </div>
    );
  }

  // If no user and not loading, we've already handled the redirect via useEffect
  if (!user) return null;

  return <>{children}</>;
}
