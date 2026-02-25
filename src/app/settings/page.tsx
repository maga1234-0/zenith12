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
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    updateSettings({ systemName: localName });
    
    setIsSaving(false);
    toast({
      title: "Settings updated",
      description: "Your configuration changes have been saved successfully.",
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            <h1 className="text-xl font-headline font-bold">System Configuration</h1>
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
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar max-w-4xl">
          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> Core Settings
            </h2>
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-2">
                  <Label htmlFor="system-name">System Display Name</Label>
                  <Input 
                    id="system-name" 
                    value={localName} 
                    onChange={(e) => setLocalName(e.target.value)}
                    className="bg-muted/30 border-muted" 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Automatic Backups</p>
                    <p className="text-xs text-muted-foreground">Perform daily database backups at 03:00 AM</p>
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
              <Bell className="w-5 h-5 text-accent" /> Notification Preferences
            </h2>
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Booking Alerts</p>
                    <p className="text-xs text-muted-foreground">Notify staff on new web reservations</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Overdue Invoice Notifications</p>
                    <p className="text-xs text-muted-foreground">Email reminders for pending guest payments</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-headline font-bold flex items-center gap-2">
              <Languages className="w-5 h-5 text-chart-3" /> Localization
            </h2>
            <Card className="bg-card/30 border-muted">
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Default Currency</Label>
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
                    <Label>System Language</Label>
                    <select 
                      value={settings.language}
                      onChange={(e) => updateSettings({ language: e.target.value })}
                      className="w-full h-10 bg-muted/30 border border-muted rounded-md px-3 text-sm focus:outline-none"
                    >
                      <option>English (UK)</option>
                      <option>French (FR)</option>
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
