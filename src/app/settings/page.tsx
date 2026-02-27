
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Settings as SettingsIcon, 
  Shield, 
  Languages, 
  Save, 
  Loader2, 
  UserCircle, 
  Mail, 
  Phone,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking, useAuth } from "@/firebase";
import { doc } from "firebase/firestore";
import { updatePassword, verifyBeforeUpdateEmail, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { settings, updateSettings, t } = useSettings();
  const { toast } = useToast();

  const [isSavingSystem, setIsSavingSystem] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  
  const [localSystemName, setLocalSystemName] = useState(settings.systemName);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Password state
  const [passwords, setPasswords] = useState({
    new: "",
    confirm: ""
  });

  // Fetch current user profile
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  // Local state for profile form
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: ""
  });

  // Sync form with profile data once loaded
  useEffect(() => {
    if (profile) {
      setProfileForm({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
        phone: profile.phone || ""
      });
    }
  }, [profile]);

  useEffect(() => {
    setLocalSystemName(settings.systemName);
  }, [settings.systemName]);

  const handleSaveSystem = async () => {
    setIsSavingSystem(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      updateSettings({ systemName: localSystemName });
      toast({
        title: "Système mis à jour",
        description: "Les paramètres globaux ont été enregistrés.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Échec de la sauvegarde des paramètres système.",
      });
    } finally {
      setIsSavingSystem(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user || !db) return;
    
    if (!profileForm.firstName || !profileForm.phone) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Le prénom et le téléphone sont obligatoires.",
      });
      return;
    }

    setIsSavingProfile(true);
    
    updateDocumentNonBlocking(doc(db, 'users', user.uid), {
      firstName: profileForm.firstName,
      lastName: profileForm.lastName,
      phone: profileForm.phone,
      updatedAt: new Date().toISOString()
    });
    
    setTimeout(() => {
      setIsSavingProfile(false);
      toast({
        title: "Profil mis à jour",
        description: "Vos informations personnelles ont été enregistrées.",
      });
    }, 600);
  };

  const handleUpdateEmail = async () => {
    if (!auth.currentUser || !profileForm.email) return;
    
    if (user?.isAnonymous) {
      toast({
        variant: "destructive",
        title: "Action restreinte",
        description: "Le changement d'email n'est pas disponible pour les comptes démo anonymes.",
      });
      return;
    }

    if (profileForm.email === profile?.email) {
      toast({
        title: "Aucun changement",
        description: "Cette adresse est déjà votre adresse actuelle.",
      });
      return;
    }

    setIsUpdatingEmail(true);
    try {
      await verifyBeforeUpdateEmail(auth.currentUser, profileForm.email);
      
      toast({
        title: "Vérification envoyée",
        description: `Un e-mail de confirmation a été envoyé à ${profileForm.email}. Le changement sera effectif après validation.`,
      });
    } catch (error: any) {
      let message = "Impossible de lancer la procédure de changement d'email.";
      if (error.code === 'auth/requires-recent-login') {
        message = "Par sécurité, cette action nécessite une connexion récente. Veuillez vous déconnecter et vous reconnecter pour continuer.";
      } else if (error.code === 'auth/operation-not-allowed') {
        message = "La modification d'e-mail n'est pas activée dans la configuration du projet.";
      }
      toast({
        variant: "destructive",
        title: "Sécurité",
        description: message,
      });
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!auth.currentUser) return;
    if (user?.isAnonymous) {
      toast({
        variant: "destructive",
        title: "Action restreinte",
        description: "Le changement de mot de passe n'est pas disponible pour les comptes démo anonymes.",
      });
      return;
    }

    if (!passwords.new || passwords.new.length < 6) {
      toast({
        variant: "destructive",
        title: "Mot de passe trop court",
        description: "Le mot de passe doit contenir au moins 6 caractères.",
      });
      return;
    }

    if (passwords.new !== passwords.confirm) {
      toast({
        variant: "destructive",
        title: "Erreur de confirmation",
        description: "Les mots de passe ne correspondent pas.",
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updatePassword(auth.currentUser, passwords.new);
      
      if (db && user) {
        updateDocumentNonBlocking(doc(db, 'users', user.uid), {
          password: passwords.new,
          updatedAt: new Date().toISOString()
        });
      }

      toast({
        title: "Sécurité mise à jour",
        description: "Votre nouveau mot de passe a été configuré avec succès.",
      });
      setPasswords({ new: "", confirm: "" });
    } catch (error: any) {
      let message = "Impossible de mettre à jour le mot de passe.";
      if (error.code === 'auth/requires-recent-login') {
        message = "Par sécurité, cette action nécessite une connexion récente. Veuillez vous déconnecter et vous reconnecter pour continuer.";
      }
      toast({
        variant: "destructive",
        title: "Sécurité",
        description: message,
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleForcedLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            <h1 className="text-xl font-headline font-bold">{t('system_config')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleSaveSystem} 
              disabled={isSavingSystem}
              variant="outline"
              className="gap-2 rounded-full border-muted"
            >
              {isSavingSystem ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {t('save_system')}
            </Button>
            <Button 
              onClick={handleSaveProfile} 
              disabled={isSavingProfile}
              className="bg-primary gap-2 rounded-full px-6"
            >
              {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {t('update_profile')}
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-10 overflow-y-auto no-scrollbar max-w-4xl pb-24">
          {/* USER PROFILE SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-primary" /> {t('collaborator_profile')}
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('firstName')} ({t('required')})</Label>
                    <input 
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm({...profileForm, firstName: e.target.value})}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('lastName')}</Label>
                    <input 
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm({...profileForm, lastName: e.target.value})}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('phone')} ({t('required')})</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                        placeholder="+33 ..."
                        className="w-full h-11 bg-muted/30 border border-muted rounded-xl pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* EMAIL UPDATE SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Mail className="w-5 h-5 text-chart-1" /> Identifiant de connexion
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Adresse E-mail</Label>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                        className="w-full h-11 bg-muted/30 border border-muted rounded-xl pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <Button 
                      onClick={handleUpdateEmail}
                      disabled={isUpdatingEmail || profileForm.email === profile?.email}
                      className="bg-muted text-foreground hover:bg-muted/80 rounded-xl h-11 gap-2"
                    >
                      {isUpdatingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      Mettre à jour l'email
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">Note: Une vérification par e-mail sera nécessaire pour confirmer le changement.</p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* PASSWORD UPDATE SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-accent" /> Sécurité du compte
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Nouveau mot de passe</Label>
                    <div className="relative">
                      <input 
                        type={showNewPassword ? "text" : "password"}
                        value={passwords.new}
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                        placeholder="••••••••"
                        className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 pr-10"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Confirmer le mot de passe</Label>
                    <input 
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                      placeholder="••••••••"
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <p className="text-[10px] text-muted-foreground max-w-[60%]">
                    Si vous rencontrez une erreur de sécurité, veuillez vous <button onClick={handleForcedLogout} className="text-primary font-bold hover:underline">reconnecter</button>.
                  </p>
                  <Button 
                    onClick={handleUpdatePassword}
                    disabled={isUpdatingPassword || !passwords.new}
                    className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-8 gap-2"
                  >
                    {isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                    Changer le mot de passe
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* SYSTEM SETTINGS SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> {t('system_identity')}
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-2">
                  <Label htmlFor="system-name" className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('pms_display_name')}</Label>
                  <input 
                    id="system-name" 
                    value={localSystemName} 
                    onChange={(e) => setLocalSystemName(e.target.value)}
                    className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex items-center justify-between py-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{t('auto_backups')}</p>
                    <p className="text-xs text-muted-foreground">{t('active_backups_desc')}</p>
                  </div>
                  <Switch 
                    checked={settings.autoBackups} 
                    onCheckedChange={(checked) => updateSettings({ autoBackups: checked })} 
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Languages className="w-5 h-5 text-chart-3" /> {t('regionalization')}
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('billing_currency')}</Label>
                    <select 
                      value={settings.currency}
                      onChange={(e) => updateSettings({ currency: e.target.value })}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option>Euro (EUR)</option>
                      <option>US Dollar (USD)</option>
                      <option>British Pound (GBP)</option>
                      <option>Franc Congolais (CDF)</option>
                      <option>Franc Rwandais (RWF)</option>
                      <option>Kenyan Shilling (KES)</option>
                      <option>Ugandan Shilling (UGX)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('interface_language')}</Label>
                    <select 
                      value={settings.language}
                      onChange={(e) => updateSettings({ language: e.target.value })}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option>French (FR)</option>
                      <option>English (UK)</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}
