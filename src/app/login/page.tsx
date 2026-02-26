
"use client";

import { useState } from "react";
import { useAuth, initiateEmailSignIn, initiateAnonymousSignIn } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Loader2, LogIn, Sparkles, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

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
    // On utilise la méthode non-bloquante. Les erreurs ou succès sont gérés par l'AuthGate.
    initiateEmailSignIn(auth, email, password);
    
    // On laisse un petit délai pour l'expérience utilisateur avant que l'AuthGate ne prenne le relais
    setTimeout(() => {
      if (isLoading) setIsLoading(false);
    }, 3000);
  };

  const handleGuestLogin = () => {
    setIsLoading(true);
    initiateAnonymousSignIn(auth);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Éléments de design en arrière-plan */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />

      <div className="w-full max-w-md space-y-8 relative z-10 animate-in fade-in zoom-in duration-700">
        <div className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/30 transform rotate-3 hover:rotate-0 transition-transform duration-500">
            <Building2 className="w-12 h-12 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-black tracking-tighter">ZENITH STAY</h1>
            <p className="text-muted-foreground text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
              Property Management System • Gen II
            </p>
          </div>
        </div>

        <Card className="bg-card/40 backdrop-blur-2xl border-muted/50 shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="space-y-1 pb-8">
            <CardTitle className="text-2xl font-headline font-bold">Authentification</CardTitle>
            <CardDescription className="text-sm">Accédez à votre console de gestion sécurisée.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEmailLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Identifiant professionnel</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="nom@zenith-stay.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-muted/20 border-muted focus:ring-primary h-12 rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Mot de passe</Label>
                  <Button variant="link" className="h-auto p-0 text-[10px] uppercase font-bold text-muted-foreground hover:text-primary">
                    Perdu ?
                  </Button>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted/20 border-muted focus:ring-primary h-12 rounded-xl"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 rounded-xl shadow-lg shadow-primary/20 transition-all font-bold" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Se connecter au système
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-6 pb-8">
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted/50" />
              </div>
              <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.2em]">
                <span className="bg-card/40 px-3 text-muted-foreground">Accès alternatif</span>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full border-muted/50 hover:bg-muted/20 h-12 rounded-xl transition-all group" 
              onClick={handleGuestLogin} 
              disabled={isLoading}
            >
              <Sparkles className="w-5 h-5 mr-2 text-accent group-hover:animate-pulse" />
              Session Administrateur Invité
            </Button>
          </CardFooter>
        </Card>

        <div className="flex items-center justify-center gap-2 text-muted-foreground/40 text-[9px] uppercase font-bold tracking-widest">
          <ShieldCheck className="w-3 h-3" />
          Environnement chiffré TLS 1.3
        </div>
      </div>
    </div>
  );
}
