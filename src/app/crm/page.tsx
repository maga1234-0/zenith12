
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus, Heart, Languages, Loader2, Phone, Calendar, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser, deleteDocumentNonBlocking, addDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, query, doc, serverTimestamp, orderBy } from "firebase/firestore";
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
    email: "",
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

  const guestsQuery = useMemoFirebase(() => {
    if (!db || !user || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "guests"), orderBy("createdAt", "desc"));
  }, [db, user, hotelId]);

  const { data: guests, isLoading } = useCollection(guestsQuery);

  const filteredGuests = useMemo(() => {
    if (!guests) return [];
    return guests.filter(guest => 
      guest.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [guests, searchQuery]);

  const handleAddGuest = () => {
    if (isReadOnly) return;
    if (!db || !newGuest.name || !newGuest.phone) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Le nom et le téléphone sont obligatoires.",
      });
      return;
    }

    const guestId = `GST-${Math.floor(1000 + Math.random() * 9000)}`;
    const guestData = {
      id: guestId,
      name: newGuest.name,
      email: newGuest.email,
      phone: newGuest.phone,
      preferences: newGuest.preferences || "Aucune préférence particulière",
      totalStays: 0,
      lastVisit: null,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", hotelId, "guests"), guestData);
    
    setIsAddDialogOpen(false);
    setNewGuest({ name: "", email: "", phone: "", preferences: "" });
    toast({
      title: "Profil créé",
      description: `Le client ${newGuest.name} a été ajouté à la base CRM.`,
    });
  };

  const handleDeleteGuest = (guest: any) => {
    if (!db || isReadOnly) return;
    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "guests", guest.id));
    toast({
      variant: "destructive",
      title: "Profil supprimé",
      description: `Le client ${guest.name} a été retiré du système.`,
    });
  };

  const getLoyaltyBadge = (stays: number) => {
    if (stays >= 10) return { label: "VIP Platine", color: "bg-accent/20 text-accent border-accent/30" };
    if (stays >= 5) return { label: "Or", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" };
    if (stays >= 2) return { label: "Argent", color: "bg-primary/20 text-primary border-primary/30" };
    return { label: "Standard", color: "bg-muted text-muted-foreground border-transparent" };
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Base de Données Clients (CRM)</h1>
          </div>
          <div className="flex items-center gap-3">
            {!isReadOnly && (
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2 bg-primary rounded-full px-4">
                    <UserPlus className="w-4 h-4" /> Ajouter un client
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
                  <DialogHeader>
                    <DialogTitle className="font-headline font-bold text-xl">Nouveau Client CRM</DialogTitle>
                    <DialogDescription>
                      Créez un profil client indépendant des réservations.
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
                      <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Email</Label>
                      <Input 
                        id="email" 
                        type="email"
                        placeholder="ex: jean.dupont@email.com" 
                        value={newGuest.email}
                        onChange={(e) => setNewGuest({...newGuest, email: e.target.value})}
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
                        placeholder="ex: Préfère les étages élevés" 
                        value={newGuest.preferences}
                        onChange={(e) => setNewGuest({...newGuest, preferences: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                    <Button onClick={handleAddGuest} className="bg-primary px-8 rounded-full">Enregistrer</Button>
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
                placeholder="Rechercher par nom ou email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border-muted rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm transition-all"
              />
            </div>

            <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="pb-4 border-b border-muted/50">
                <CardTitle className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Répertoire des Clients</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                  </div>
                ) : filteredGuests.length > 0 ? (
                  <div className="divide-y divide-muted/50">
                    {filteredGuests.map((guest) => {
                      const loyalty = getLoyaltyBadge(guest.totalStays || 0);
                      return (
                        <div key={guest.id} className="flex items-center justify-between py-6 group hover:bg-muted/5 transition-colors px-6">
                          <div className="flex items-center gap-5">
                            <Avatar className="h-14 w-14 border-2 border-muted">
                              <AvatarFallback className="bg-muted text-lg font-bold uppercase">{guest.name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-1">
                              <p className="font-headline font-bold text-base leading-none">{guest.name}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={cn("text-[8px] h-4 px-1.5 font-black uppercase tracking-widest border-2", loyalty.color)}>
                                  {loyalty.label}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{guest.email || "Pas d'email"}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right space-y-1">
                              <div className="flex items-center justify-end gap-2 text-[10px] text-muted-foreground font-mono">
                                <Phone className="w-3 h-3 text-primary" /> {guest.phone}
                              </div>
                              <p className="text-[10px] text-accent font-bold uppercase tracking-wide truncate max-w-[200px]">
                                <Heart className="w-3 h-3 inline-block mr-1 fill-current" /> {guest.preferences}
                              </p>
                            </div>
                            {!isReadOnly && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleDeleteGuest(guest)}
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
                    <p className="text-sm text-muted-foreground italic">Aucun client trouvé dans le CRM.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xs font-headline font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <Languages className="w-4 h-4 text-primary" /> Analyse Portefeuille
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-xs text-muted-foreground leading-relaxed italic">
                  "Gestion indépendante de votre base client pour des campagnes marketing ciblées."
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-card rounded-xl border border-muted">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Total Clients</p>
                    <p className="text-2xl font-headline font-bold">{filteredGuests.length}</p>
                  </div>
                  <div className="p-4 bg-card rounded-xl border border-muted">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Fiches Actives</p>
                    <p className="text-2xl font-headline font-bold">{filteredGuests.filter(g => g.phone).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 border-muted rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xs font-headline font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" /> Actions Rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full text-[10px] uppercase font-bold tracking-widest justify-start gap-2">
                  <Languages className="w-4 h-4" /> Exporter en CSV
                </Button>
                <Button variant="outline" className="w-full text-[10px] uppercase font-bold tracking-widest justify-start gap-2">
                  <Phone className="w-4 h-4" /> Campagne SMS
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
