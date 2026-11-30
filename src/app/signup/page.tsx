'use client';

/**
 * @fileOverview This page handles the dedicated sign-up experience.
 * Updated to correctly handle Google Auth result data and prevent variable crashes.
 */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '@/components/auth/auth-layout';
import { SignUpForm } from '@/components/auth/signup-form';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useAuth, useFirestore, useUser } from '@/firebase';
import {
  signInWithPopup,
  GoogleAuthProvider,
  AuthError,
  setPersistence,
  browserLocalPersistence,
  signOut
} from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function SignUpPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { user, loading: authLoading } = useUser();

  // Redirect away if already logged in AND verified
  useEffect(() => {
    if (!authLoading && user && (user.emailVerified || user.providerData.some(p => p.providerId === 'google.com'))) {
      router.replace('/testimonies');
    }
  }, [user, authLoading, router]);

  const handleSocialLogin = async (provider: 'google') => {
    if (isGoogleLoading) return;

    if (!auth || !firestore) {
      toast({
        variant: "destructive",
        title: "System not ready",
        description: "Please wait a moment and try again.",
      });
      return;
    }

    setIsGoogleLoading(true);

    const authProvider = new GoogleAuthProvider();
    authProvider.setCustomParameters({ prompt: 'select_account' });

    try {
      await setPersistence(auth, browserLocalPersistence);
      const result = await signInWithPopup(auth, authProvider);
      const loggedUser = result.user;
      
      const nameParts = loggedUser.displayName?.split(/\s+/) || [];
      const firstName = nameParts[0] || 'Believer';
      const lastName = nameParts.slice(1).join(' ') || '';
      const fullName = `${firstName} ${lastName}`.trim();
      const nameTokens = fullName.toLowerCase().split(/\s+/).filter(Boolean);

      const userDocRef = doc(firestore, "users", loggedUser.uid);
      const userData = {
        firstName: firstName,
        lastName: lastName,
        fullName_lowercase: fullName.toLowerCase(),
        name_tokens: nameTokens,
        email: loggedUser.email,
        photoURL: loggedUser.photoURL,
        accountType: 'Personal', // Default social signup to Personal
      };

      // Non-blocking sync to Firestore
      setDoc(userDocRef, userData, { merge: true }).catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'create',
          requestResourceData: userData,
        }, loggedUser);
        errorEmitter.emit('permission-error', permissionError);
      });

      // If user came from a social provider, we might still want them to verify if required by policy
      // but usually Google verified emails are trusted by Firebase
      if (loggedUser.emailVerified) {
        toast({
          title: "Account Created!",
          description: "Welcome to the global movement of the redeemed.",
        });
        router.push("/testimonies");
      } else {
        await signOut(auth);
        toast({
          title: "Account Created!",
          description: "Activation link sent! Check your inbox to activate your identity before signing in.",
        });
        router.push("/login");
      }

    } catch (error) {
      const authError = error as AuthError;
      
      // Silent cancellation handling
      if (authError.code === 'auth/popup-closed-by-user') {
        setIsGoogleLoading(false);
        return;
      }
      
      console.error('Social signup error:', authError);

      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: authError.message || 'An unexpected error occurred.',
      });
      setIsGoogleLoading(false);
    }
  };

  if (authLoading || (user && (user.emailVerified || user.providerData.some(p => p.providerId === 'google.com')))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-left text-left text-left">
        <div className="flex flex-col items-center gap-4 text-left text-left text-left text-left">
          <Loader2 className="h-10 w-10 animate-spin text-primary text-left text-left text-left text-left" />
          <p className="text-[10px] font-black uppercase tracking-widest text-primary animate-pulse text-center text-left text-left text-left text-left">Establishing Identity...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-6 text-left text-left text-left text-left text-left text-left text-left">
        <div className="grid gap-2 text-left text-left text-left text-left text-left text-left text-left text-left">
          <h1 className="text-2xl md:text-4xl font-black font-headline tracking-tight uppercase text-left text-left text-left text-left text-left">Registration</h1>
          <p className="text-balance text-muted-foreground font-medium text-sm text-left text-left text-left text-left text-left">
            Register as a <span className="text-primary font-bold text-left text-left text-left text-left">Personal</span>, <span className="text-primary font-bold text-left text-left text-left text-left">Church</span>, or <span className="text-primary font-bold text-left text-left text-left text-left text-left">Corporate</span> account to start mobilizing for the Kingdom.
          </p>
        </div>

        <SignUpForm />

        <div className="text-center text-sm font-medium text-left text-left text-left text-left text-left text-left">
          Already have an account?{' '}
          <Link href="/login" className="underline cursor-pointer font-bold text-primary text-left text-left text-left text-left">
            Sign in
          </Link>
        </div>

        <div className="relative text-left text-left text-left text-left text-left">
              <div className="absolute inset-0 flex items-center text-left text-left text-left text-left text-left">
                  <span className="w-full border-t text-left text-left text-left text-left text-left" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase text-left text-left text-left text-left text-left">
                  <span className="bg-background px-3 font-black text-muted-foreground tracking-widest text-left text-left text-left text-left">
                    Or Continue With
                  </span>
              </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-left text-left text-left text-left text-left">
              <Button variant="outline" onClick={() => handleSocialLogin('google')} disabled={isGoogleLoading} className="h-12 rounded-xl text-left font-bold text-left text-left text-left text-left text-left">
                  {isGoogleLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary text-left text-left text-left text-left" />
                  ) : (
                    <Icons.google className="mr-2 h-4 w-4 text-left text-left text-left text-left" />
                  )}
                  Google
              </Button>
          </div>
        </div>
    </AuthLayout>
  );
}
