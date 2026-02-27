
"use client";

import { useState } from "react";
import { useAuth, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Loader2, LogIn, ShieldCheck, Eye, EyeOff, UserPlus, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    initiateEmailSignIn(auth, email, password, {
      onError: (error) => {
        setIsLoading(false);
        let message = "Identifiants invalides. Si c'est votre première connexion, créez votre compte dans l'onglet 'S'inscrire'.";
        if (error.code === 'auth/invalid-credential') {
          message = "L'email ou le mot de passe est incorrect. Vérifiez vos identifiants ou inscrivez-vous.";
        } else if (error.code === 'auth/user-not-found') {
          message = "Aucun compte trouvé pour cet e-mail. Veuillez vous inscrire.";
        }
        
        toast({
          variant: "destructive",
          title: "Échec de connexion",
          description: message,
        });
      }
    });
  };

  const handleEmailSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Veuillez remplir tous les champs pour créer votre compte.",
      });
      return;
    }
    
    setIsLoading(true);
    initiateEmailSignUp(auth, email, password, {
      onSuccess: () => {
        toast({
          title: "Compte créé",
          description: "Votre accès est en cours de synchronisation avec votre profil personnel.",
        });
      },
      onError: (error) => {
        setIsLoading(false);
        let message = "Impossible de créer le compte.";
        if (error.code === 'auth/email-already-in-use') {
          message = "Cet e-mail est déjà associé à un compte. Connectez-vous plutôt.";
        } else if (error.code === 'auth/weak-password') {
          message = "Le mot de passe doit contenir au moins 6 caractères.";
        }
        
        toast({
          variant: "destructive",
          title: "Échec d'inscription",
          description: message,
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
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
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-headline font-bold">Authentification</CardTitle>
            <CardDescription className="text-sm">Accédez à votre console de gestion sécurisée.</CardDescription>
          </CardHeader>
          <CardContent className="pb-8">
            <Tabs defaultValue="login" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/20">
                <TabsTrigger value="login" className="rounded-lg">Connexion</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg">S'inscrire</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-5">
                <form onSubmit={handleEmailLogin} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Identifiant professionnel</Label>
                    <Input 
                      id="login-email" 
                      type="email" 
                      placeholder="admin@zenith-stay.com" 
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
                        Perdu ?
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
                
                <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex gap-3 items-start">
                  <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    <strong>Note :</strong> Pour votre première visite, utilisez l'onglet <strong>S'inscrire</strong> avec l'email <code>admin@zenith-stay.com</code> et le mot de passe de votre choix.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="signup" className="space-y-5">
                <form onSubmit={handleEmailSignUp} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-[10px] uppercase font-bold tracking-widest opacity-70">E-mail de connexion</Label>
                    <Input 
                      id="signup-email" 
                      type="email" 
                      placeholder="votre@email.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-muted/20 border-muted focus:ring-primary h-12 rounded-xl"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-[10px] uppercase font-bold tracking-widest opacity-70">Définir un mot de passe</Label>
                    <div className="relative">
                      <Input 
                        id="signup-password" 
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
                  <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 rounded-xl shadow-lg shadow-accent/20 transition-all font-bold" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                      <>
                        <UserPlus className="w-5 h-5 mr-2" />
                        Activer mon accès
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 text-muted-foreground/40 text-[9px] uppercase font-bold tracking-widest">
          <ShieldCheck className="w-3 h-3" />
          Environnement chiffré TLS 1.3
        </div>
      </div>
    </div>
  );
}
