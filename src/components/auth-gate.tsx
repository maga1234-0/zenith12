'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, initiateAnonymousSignIn, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

/**
 * AuthGate ensures the user is authenticated and has a valid profile document.
 * This is required to satisfy the "isStaffOf" security rules.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  // Reference to the user profile document
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  // Trigger anonymous sign-in if not logged in
  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  // Provision user profile if it doesn't exist
  useEffect(() => {
    if (user && !isProfileLoading && !profile && db) {
      const userProfile = {
        id: user.uid,
        hotelId: 'zenith-01',
        firstName: 'Admin',
        lastName: 'User',
        email: user.email || 'admin@zenith.com',
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      
      // We use setDocumentNonBlocking to create the profile.
      // Firestore's local cache will make this document available to listeners immediately.
      setDocumentNonBlocking(doc(db, 'users', user.uid), userProfile, { merge: true });
    }
  }, [user, isProfileLoading, profile, db]);

  // Show loading state while auth or profile is being established
  if (isUserLoading || (user && isProfileLoading) || (user && !profile)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <div className="space-y-1">
            <h2 className="text-sm font-headline font-bold uppercase tracking-[0.2em] text-foreground">Zenith Stay</h2>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Synchronizing credentials...</p>
          </div>
        </div>
      </div>
    );
  }

  // If we have no user and aren't loading, something is wrong with auth (should be handled by useEffect)
  if (!user) return null;

  return <>{children}</>;
}
