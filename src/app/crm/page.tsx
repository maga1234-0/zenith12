
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus, Heart, Languages } from "lucide-react";
import { cn } from "@/lib/utils";

const mockGuests = [
  { id: 1, name: "Jean-Pierre Raffarin", stays: 12, loyalty: "Platine", avatar: "https://picsum.photos/seed/p1/100/100", pref: "Étage élevé, Eau pétillante" },
  { id: 2, name: "Sophie Marceau", stays: 4, loyalty: "Or", avatar: "https://picsum.photos/seed/p2/100/100", pref: "Chambre calme, Départ tardif" },
  { id: 3, name: "David Guetta", stays: 25, loyalty: "VIP Noir", avatar: "https://picsum.photos/seed/p3/100/100", pref: "Prêt pour la fête, Insonorisé" },
];

export default function GuestCRMPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Relations clients (CRM)</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" className="gap-2 bg-primary"><UserPlus className="w-4 h-4" /> Nouveau profil client</Button>
          </div>
        </header>

        <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto no-scrollbar">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input 
                placeholder="Rechercher dans la base de données clients..." 
                className="w-full bg-card border-muted rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
              />
            </div>

            <Card className="bg-card/50 border-muted">
              <CardHeader className="pb-0">
                <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Top voyageurs fréquents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-muted">
                  {mockGuests.map(guest => (
                    <div key={guest.id} className="flex items-center justify-between py-4 group cursor-pointer hover:bg-muted/10 transition-colors px-2 rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 border-2 border-muted group-hover:border-primary transition-all">
                          <AvatarImage src={guest.avatar} />
                          <AvatarFallback>{guest.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-headline font-bold">{guest.name}</p>
                          <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <Badge variant="outline" className="text-[8px] h-4 px-1 border-accent text-accent">{guest.loyalty}</Badge>
                            <span>{guest.stays} séjours enregistrés</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-primary text-xs font-medium mb-1">
                          <Heart className="w-3 h-3 fill-current" /> Préférence active
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{guest.pref}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="text-sm font-headline uppercase tracking-widest flex items-center gap-2">
                  <Languages className="w-4 h-4" /> Support multilingue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Votre système supporte actuellement le français, l'anglais et l'allemand pour les communications clients. Les traductions automatiques sont actives.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
