
"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuth, initiateEmailSignIn, useUser } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, LogIn, ShieldCheck, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useSettings } from "@/context/settings-context";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { settings } = useSettings();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  const fallbackLogo = PlaceHolderImages.find(img => img.id === 'system-logo');
  const dynamicLogoUrl = settings.logos?.primary?.url;

  useEffect(() => {
    if (user && !isUserLoading) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    const errorType = searchParams.get('error');
    if (errorType) {
      setIsLoading(false);
      
      if (errorType === 'unauthorized') {
        toast({
          variant: "destructive",
          title: "Accès refusé",
          description: "Votre compte n'est plus autorisé ou a été supprimé du système.",
        });
      } else if (errorType === 'suspended') {
        toast({
          variant: "destructive",
          title: "Compte suspendu",
          description: "Votre accès a été temporairement désactivé par la direction.",
        });
      }
    }
  }, [searchParams, toast]);

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Veuillez remplir tous les champs pour vous connecter.",
      });
      return;
    }
    
    setIsLoading(true);
    initiateEmailSignIn(auth, email, password, {
      onError: (error) => {
        setIsLoading(false);
        let message = "Identifiants invalides ou compte inexistant.";
        if (error.code === 'auth/invalid-credential') {
          message = "L'email ou le mot de passe est incorrect. Vérifiez vos identifiants.";
        }
        
        toast({
          variant: "destructive",
          title: "Échec de connexion",
          description: message,
        });
      }
    });
  };

  return (
    <div className="w-full max-w-md space-y-8 relative z-10 animate-in fade-in zoom-in duration-700">
      <div className="text-center space-y-4">
        <div className="mx-auto w-24 h-24 bg-[#111] rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/20 transform rotate-3 hover:rotate-0 transition-transform duration-500 overflow-hidden border border-accent/20 relative">
          <Image 
            src={dynamicLogoUrl || fallbackLogo?.imageUrl || ""} 
            alt="Zenith Logo" 
            width={100} 
            height={100} 
            className="object-cover w-full h-full"
            data-ai-hint="corporate monogram"
          />
        </div>
        <div>
          <h1 className="text-4xl font-headline font-black tracking-tighter uppercase">{settings.systemName}</h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
            PATH TO EXCELLENCE • Accès Privé
          </p>
        </div>
      </div>

      <Card className="bg-card/40 backdrop-blur-2xl border-muted/50 shadow-2xl rounded-3xl overflow-hidden">
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-2xl font-headline font-bold">Console de Gestion</CardTitle>
          <CardDescription className="text-sm">Identifiez-vous pour accéder à votre établissement.</CardDescription>
        </CardHeader>
        <CardContent className="pb-8">
          <form onSubmit={handleEmailLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="login-email" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Identifiant professionnel</Label>
              <Input 
                id="login-email" 
                type="email" 
                placeholder="votre@email.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-muted/20 border-muted focus:ring-primary h-12 rounded-xl"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="login-password" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Mot de passe</Label>
                <Button variant="link" type="button" className="h-auto p-0 text-[10px] uppercase font-bold text-muted-foreground hover:text-primary">
                  Mot de passe oublié ?
                </Button>
              </div>
              <div className="relative">
                <Input 
                  id="login-password" 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted/20 border-muted focus:ring-primary h-12 rounded-xl pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 rounded-xl shadow-lg shadow-primary/20 transition-all font-bold" disabled={isLoading}>
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Se connecter
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-6 p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl flex gap-3 items-start">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <strong>Sécurité :</strong> L'accès est restreint aux comptes déjà enregistrés par un administrateur dans l'onglet Personnel.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-2 text-muted-foreground/40 text-[9px] uppercase font-bold tracking-widest">
        <ShieldCheck className="w-3 h-3" />
        Environnement chiffré • Connexion sécurisée
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />

      <Suspense fallback={<Loader2 className="w-10 h-10 animate-spin text-primary" />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
