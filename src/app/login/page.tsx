
"use client";

import { useState } from "react";
import { useAuth, initiateEmailSignIn, initiateAnonymousSignIn } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Loader2, LogIn, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsLoading(true);
    try {
      initiateEmailSignIn(auth, email, password);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Échec de la connexion",
        description: "Veuillez vérifier vos identifiants et réessayer.",
      });
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    setIsLoading(true);
    initiateAnonymousSignIn(auth);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px]" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20">
            <Building2 className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-headline font-bold tracking-tight">Zenith Stay</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-[0.2em]">Système de gestion hôtelière</p>
        </div>

        <Card className="bg-card/30 backdrop-blur-xl border-muted shadow-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold">Bienvenue</CardTitle>
            <CardDescription>Entrez vos identifiants pour accéder au tableau de bord.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Adresse Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@zenith.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-muted/30 border-muted"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="password">Mot de passe</Label>
                  <Button variant="link" className="h-auto p-0 text-xs text-muted-foreground">Mot de passe oublié ?</Button>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted/30 border-muted"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-primary h-11" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
                Se connecter
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Ou continuer en tant que</span>
              </div>
            </div>
            <Button variant="outline" className="w-full border-muted hover:bg-muted/10 h-11" onClick={handleGuestLogin} disabled={isLoading}>
              <Sparkles className="w-4 h-4 mr-2 text-accent" />
              Administrateur invité
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Génération Système II • Environnement sécurisé
        </p>
      </div>
    </div>
  );
}
