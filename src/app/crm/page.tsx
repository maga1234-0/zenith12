
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus, Heart, Languages, Loader2, Phone, Calendar, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase";
import { collection, query, doc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const HOTEL_ID = "zenith-01";

export default function GuestCRMPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: "",
    phone: "",
    preferences: ""
  });

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(userDocRef);

  const hotelId = profile?.hotelId || HOTEL_ID;
  const role = profile?.role || 'staff';
  const isReadOnly = role === 'auditor';

  const reservationsQuery = useMemoFirebase(() => {
    if (!db || !user || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "reservations"));
  }, [db, user, hotelId]);

  const { data: reservations, isLoading } = useCollection(reservationsQuery);

  const guestList = useMemo(() => {
    if (!reservations) return [];

    const guestsMap = new Map();

    reservations.forEach((res: any) => {
      const key = res.guestName?.trim().toLowerCase();
      if (!key) return;

      if (!guestsMap.has(key)) {
        guestsMap.set(key, {
          name: res.guestName,
          phone: res.guestPhone || "Non renseigné",
          stays: 0,
          pref: res.preferences || "Aucune préférence particulière",
          lastVisit: res.checkInDate,
          reservationIds: []
        });
      }

      const guest = guestsMap.get(key);
      guest.stays += 1;
      guest.reservationIds.push(res.id);
      
      if (res.checkInDate && (!guest.lastVisit || new Date(res.checkInDate) > new Date(guest.lastVisit))) {
        guest.lastVisit = res.checkInDate;
      }
    });

    return Array.from(guestsMap.values()).filter(guest => 
      guest.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [reservations, searchQuery]);

  const handleAddGuest = () => {
    if (isReadOnly) return;
    if (!db || !newGuest.name) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Le nom du client est requis.",
      });
      return;
    }

    const resId = `CRM-${Math.floor(1000 + Math.random() * 9000)}`;
    const guestData = {
      id: resId,
      guestName: newGuest.name,
      guestPhone: newGuest.phone,
      preferences: newGuest.preferences || "Aucune préférence particulière",
      status: "Confirmé",
      amount: 0,
      roomId: "crm-placeholder",
      roomNumber: "N/A",
      checkInDate: new Date().toISOString().split('T')[0],
      checkOutDate: new Date().toISOString().split('T')[0],
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", hotelId, "reservations"), guestData);
    
    setIsAddDialogOpen(false);
    setNewGuest({ name: "", phone: "", preferences: "" });
    toast({
      title: "Profil créé",
      description: `Le client ${newGuest.name} a été ajouté à la base CRM.`,
    });
  };

  const handleDeleteGuest = (guest: any) => {
    if (!db || isReadOnly) return;

    guest.reservationIds.forEach((resId: string) => {
      deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "reservations", resId));
    });

    toast({
      variant: "destructive",
      title: "Profil supprimé",
      description: `Le client ${guest.name} et son historique ont été retirés du système.`,
    });
  };

  const getLoyaltyBadge = (stays: number) => {
    if (stays >= 10) return { label: "VIP Platine", color: "bg-accent/20 text-accent border-accent/30" };
    if (stays >= 5) return { label: "Or", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" };
    if (stays >= 2) return { label: "Argent", color: "bg-primary/20 text-primary border-primary/30" };
    return { label: "Nouveau", color: "bg-muted text-muted-foreground border-transparent" };
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Relations clients (CRM)</h1>
          </div>
          <div className="flex items-center gap-3">
            {!isReadOnly && (
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2 bg-primary rounded-full px-4">
                    <UserPlus className="w-4 h-4" /> Nouveau profil client
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
                  <DialogHeader>
                    <DialogTitle className="font-headline font-bold text-xl">Nouveau Client</DialogTitle>
                    <DialogDescription>
                      Enregistrez manuellement un client dans votre base de données.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Nom complet</Label>
                      <Input 
                        id="name" 
                        placeholder="ex: Jean Dupont" 
                        value={newGuest.name}
                        onChange={(e) => setNewGuest({...newGuest, name: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Téléphone</Label>
                      <Input 
                        id="phone" 
                        placeholder="ex: +33 6 12 34 56 78" 
                        value={newGuest.phone}
                        onChange={(e) => setNewGuest({...newGuest, phone: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pref" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Préférences / Notes</Label>
                      <Input 
                        id="pref" 
                        placeholder="ex: Préfère les étages élevés, intolérant au gluten" 
                        value={newGuest.preferences}
                        onChange={(e) => setNewGuest({...newGuest, preferences: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                    <Button onClick={handleAddGuest} className="bg-primary px-8 rounded-full shadow-lg shadow-primary/20">Enregistrer</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto no-scrollbar">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input 
                placeholder="Rechercher un client par nom..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border-muted rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm transition-all"
              />
            </div>

            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="pb-4 border-b border-muted/50">
                <CardTitle className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Base de données clients actifs</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                  </div>
                ) : guestList.length > 0 ? (
                  <div className="divide-y divide-muted/50">
                    {guestList.map((guest, idx) => {
                      const loyalty = getLoyaltyBadge(guest.stays);
                      return (
                        <div key={idx} className="flex items-center justify-between py-6 group cursor-pointer hover:bg-muted/5 transition-colors px-6">
                          <div className="flex items-center gap-5">
                            <Avatar className="h-14 w-14 border-2 border-muted group-hover:border-primary transition-all shadow-md">
                              <AvatarImage src={`https://picsum.photos/seed/${guest.name}/100/100`} />
                              <AvatarFallback className="bg-muted text-lg font-bold">{guest.name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-1">
                              <p className="font-headline font-bold text-base leading-none">{guest.name}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={cn("text-[8px] h-4 px-1.5 font-black uppercase tracking-widest border-2", loyalty.color)}>
                                  {loyalty.label}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">{guest.stays} séjour(s) total</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right space-y-2">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-end gap-2 text-[10px] text-muted-foreground font-mono">
                                  <Phone className="w-3 h-3 text-primary" /> {guest.phone}
                                </div>
                                <div className="flex items-center justify-end gap-1.5 text-accent text-[10px] font-bold uppercase tracking-wide">
                                  <Heart className="w-3 h-3 fill-current" /> {guest.pref}
                                </div>
                              </div>
                              <p className="text-[9px] text-muted-foreground opacity-50 uppercase font-bold">Dernière visite: {guest.lastVisit || 'N/A'}</p>
                            </div>
                            {!isReadOnly && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteGuest(guest);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-24 text-center">
                    <p className="text-sm text-muted-foreground italic">Aucun profil client ne correspond à votre recherche.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xs font-headline font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <Languages className="w-4 h-4 text-primary" /> Profiling & Fidélité
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-xs text-muted-foreground leading-relaxed italic">
                  "L'algorithme de segmentation identifie automatiquement vos ambassadeurs de marque en fonction de leur récurrence."
                </p>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest text-primary">
                      <span>Nouveaux clients</span>
                      <span>{guestList.length > 0 ? Math.round((guestList.filter(g => g.stays === 1).length / guestList.length) * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-1000" 
                        style={{ width: `${guestList.length > 0 ? (guestList.filter(g => g.stays === 1).length / guestList.length) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest text-accent">
                      <span>Clients Récurrents (VIP)</span>
                      <span>{guestList.length > 0 ? Math.round((guestList.filter(g => g.stays >= 5).length / guestList.length) * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-1000" 
                        style={{ width: `${guestList.length > 0 ? (guestList.filter(g => g.stays >= 5).length / guestList.length) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 border-muted rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xs font-headline font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" /> Statistiques CRM
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-4 bg-muted/20 rounded-xl border border-muted/50">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight mb-1">Total Profiles</p>
                    <p className="text-2xl font-headline font-bold">{guestList.length}</p>
                  </div>
                  <div className="p-4 bg-accent/5 rounded-xl border border-accent/20">
                    <p className="text-[10px] text-accent uppercase font-bold tracking-tight mb-1">Membres VIP</p>
                    <p className="text-2xl font-headline font-bold text-accent">{guestList.filter(g => g.stays >= 5).length}</p>
                  </div>
                </div>
                <Button variant="ghost" className="w-full mt-6 text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
                  Exporter la liste CRM
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
