
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Bell, Shield, Languages, Save, Loader2, UserCircle, Mail, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { doc } from "firebase/firestore";

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { settings, updateSettings } = useSettings();
  const { toast } = useToast();

  const [isSavingSystem, setIsSavingSystem] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [localSystemName, setLocalSystemName] = useState(settings.systemName);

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

  useEffect(() => {
    setLocalSystemName(settings.systemName);
  }, [settings.systemName]);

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

  const handleSaveSystem = async () => {
    setIsSavingSystem(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    updateSettings({ systemName: localSystemName });
    setIsSavingSystem(false);
    toast({
      title: "Paramètres mis à jour",
      description: "La configuration du système a été enregistrée.",
    });
  };

  const handleSaveProfile = async () => {
    if (!user || !db) return;
    
    if (!profileForm.firstName || !profileForm.phone) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Le prénom et le numéro de téléphone sont obligatoires.",
      });
      return;
    }

    setIsSavingProfile(true);
    updateDocumentNonBlocking(doc(db, 'users', user.uid), {
      firstName: profileForm.firstName,
      lastName: profileForm.lastName,
      email: profileForm.email,
      phone: profileForm.phone,
      updatedAt: new Date().toISOString()
    });
    
    setTimeout(() => {
      setIsSavingProfile(false);
      toast({
        title: "Profil mis à jour",
        description: "Vos informations personnelles ont été enregistrées.",
      });
    }, 500);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            <h1 className="text-xl font-headline font-bold">Configuration du système</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleSaveSystem} 
              disabled={isSavingSystem}
              variant="outline"
              className="gap-2 rounded-full border-muted"
            >
              {isSavingSystem ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Système
            </Button>
            <Button 
              onClick={handleSaveProfile} 
              disabled={isSavingProfile}
              className="bg-primary gap-2 rounded-full px-6"
            >
              {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSavingProfile ? "Enregistrement..." : "Enregistrer mon profil"}
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-10 overflow-y-auto no-scrollbar max-w-4xl pb-24">
          {/* USER PROFILE SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-primary" /> Mon Profil
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Prénom *</Label>
                    <Input 
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm({...profileForm, firstName: e.target.value})}
                      className="bg-muted/30 border-muted rounded-xl h-11" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Nom</Label>
                    <Input 
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm({...profileForm, lastName: e.target.value})}
                      className="bg-muted/30 border-muted rounded-xl h-11" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Email professionnel</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                        className="bg-muted/30 border-muted rounded-xl h-11 pl-10" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Téléphone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                        placeholder="+33 ..."
                        className="bg-muted/30 border-muted rounded-xl h-11 pl-10" 
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* SYSTEM SETTINGS SECTION */}
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> Paramètres de base
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-2">
                  <Label htmlFor="system-name" className="text-[10px] uppercase font-bold tracking-widest opacity-60">Nom d'affichage du système</Label>
                  <Input 
                    id="system-name" 
                    value={localSystemName} 
                    onChange={(e) => setLocalSystemName(e.target.value)}
                    className="bg-muted/30 border-muted rounded-xl h-11" 
                  />
                </div>
                <div className="flex items-center justify-between py-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Sauvegardes automatiques</p>
                    <p className="text-xs text-muted-foreground">Sauvegarder quotidiennement la base de données à 03h00</p>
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
              <Bell className="w-5 h-5 text-accent" /> Préférences de notification
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Alertes de réservation</p>
                    <p className="text-xs text-muted-foreground">Notifier lors des nouvelles réservations web</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Paiements en attente</p>
                    <p className="text-xs text-muted-foreground">Rappels pour les factures non soldées</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Languages className="w-5 h-5 text-chart-3" /> Localisation
            </h2>
            <Card className="bg-card/30 border-muted rounded-2xl shadow-sm">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Devise par défaut</Label>
                    <select 
                      value={settings.currency}
                      onChange={(e) => updateSettings({ currency: e.target.value })}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option>Euro (EUR)</option>
                      <option>US Dollar (USD)</option>
                      <option>British Pound (GBP)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest opacity-60">Langue du système</Label>
                    <select 
                      value={settings.language}
                      onChange={(e) => updateSettings({ language: e.target.value })}
                      className="w-full h-11 bg-muted/30 border border-muted rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option>French (FR)</option>
                      <option>English (UK)</option>
                      <option>German (DE)</option>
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
