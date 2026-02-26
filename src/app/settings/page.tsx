
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Bell, Shield, Languages, Save, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings();
  const [isSaving, setIsSaving] = useState(false);
  const [localName, setLocalName] = useState(settings.systemName);
  const { toast } = useToast();

  useEffect(() => {
    setLocalName(settings.systemName);
  }, [settings.systemName]);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    updateSettings({ systemName: localName });
    setIsSaving(false);
    toast({
      title: "Paramètres mis à jour",
      description: "Vos modifications de configuration ont été enregistrées avec succès.",
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            <h1 className="text-xl font-headline font-bold">Configuration du système</h1>
          </div>
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-primary gap-2"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar max-w-4xl">
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> Paramètres de base
            </h2>
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-2">
                  <Label htmlFor="system-name">Nom d'affichage du système</Label>
                  <Input 
                    id="system-name" 
                    value={localName} 
                    onChange={(e) => setLocalName(e.target.value)}
                    className="bg-muted/30 border-muted" 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Sauvegardes automatiques</p>
                    <p className="text-xs text-muted-foreground">Sauvegarder quotidiennement la base de données à 03h00 du matin</p>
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
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Alertes de réservation</p>
                    <p className="text-xs text-muted-foreground">Notifier le personnel lors de nouvelles réservations web</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Notifications de factures impayées</p>
                    <p className="text-xs text-muted-foreground">Rappels par email pour les paiements clients en attente</p>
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
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Devise par défaut</Label>
                    <select 
                      value={settings.currency}
                      onChange={(e) => updateSettings({ currency: e.target.value })}
                      className="w-full h-10 bg-muted/30 border border-muted rounded-md px-3 text-sm focus:outline-none"
                    >
                      <option>Euro (EUR)</option>
                      <option>US Dollar (USD)</option>
                      <option>British Pound (GBP)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Langue du système</Label>
                    <select 
                      value={settings.language}
                      onChange={(e) => updateSettings({ language: e.target.value })}
                      className="w-full h-10 bg-muted/30 border border-muted rounded-md px-3 text-sm focus:outline-none"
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
