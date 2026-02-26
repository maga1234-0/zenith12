
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Plus, Star, Loader2, Trash2, ShieldAlert } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc, setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function HotelsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newHotel, setNewHotel] = useState({ id: "", name: "", address: "", code: "", status: "actif" });

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const hotelsQuery = useMemoFirebase(() => {
    if (!db || !profile) return null;
    return query(collection(db, "hotels"));
  }, [db, profile]);

  const { data: hotels, isLoading } = useCollection(hotelsQuery);

  const handleAddHotel = () => {
    if (!db || !newHotel.id || !newHotel.name) return;
    const hotelData = {
      ...newHotel,
      createdAt: new Date().toISOString()
    };
    setDocumentNonBlocking(doc(db, "hotels", newHotel.id), hotelData, { merge: true });
    setIsAddOpen(false);
    setNewHotel({ id: "", name: "", address: "", code: "", status: "actif" });
    toast({ title: "Établissement ajouté", description: `${newHotel.name} a été créé avec succès.` });
  };

  const handleDeleteHotel = (hotel: any) => {
    if (!db || profile?.role !== 'super_admin') return;
    deleteDocumentNonBlocking(doc(db, "hotels", hotel.id));
    toast({ variant: "destructive", title: "Suppression effectuée", description: `${hotel.name} a été retiré du portefeuille.` });
  };

  const isRestricted = profile?.role === 'manager' || profile?.role === 'reception' || profile?.role === 'staff' || profile?.role === 'auditor';

  if (isRestricted) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
            <ShieldAlert className="w-10 h-10 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-headline font-bold">Accès non autorisé</h2>
            <p className="text-muted-foreground max-w-sm">
              Désolé, vous n'avez pas les habilitations nécessaires pour gérer le portefeuille d'établissements. Contactez votre Super Administrateur.
            </p>
          </div>
          <Button variant="outline" onClick={() => window.location.href = "/"}>Retour au tableau de bord</Button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Portefeuille d'Établissements</h1>
          </div>
          {profile?.role === 'super_admin' && (
            <Button size="sm" className="gap-2 bg-primary" onClick={() => setIsAddOpen(true)}>
              <Plus className="w-4 h-4" /> Ajouter un Établissement
            </Button>
          )}
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {hotels?.map((hotel) => (
                <Card key={hotel.id} className="group overflow-hidden bg-card/30 border-muted hover:border-primary/50 transition-all">
                  <div className="relative h-48 w-full overflow-hidden">
                    <Image 
                      src={`https://picsum.photos/seed/${hotel.id}/600/400`} 
                      alt={hotel.name} 
                      fill 
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      data-ai-hint="luxury hotel"
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Star className="w-3 h-3 fill-accent text-accent" />
                      <Star className="w-3 h-3 fill-accent text-accent" />
                      <Star className="w-3 h-3 fill-accent text-accent" />
                      <Star className="w-3 h-3 fill-accent text-accent" />
                      <Star className="w-3 h-3 fill-accent text-accent" />
                    </div>
                  </div>
                  <CardHeader className="p-4 flex flex-row items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-headline">{hotel.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {hotel.address || "Localisation non renseignée"}
                      </CardDescription>
                    </div>
                    {profile?.role === 'super_admin' && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteHotel(hotel)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="flex items-center justify-between border-t border-muted pt-4">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">ID: {hotel.id}</span>
                      <Button variant="outline" size="sm" className="h-7 text-[10px] uppercase font-bold px-3">Gérer</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase">Nouvel Établissement</DialogTitle>
            <DialogDescription>Enregistrez une nouvelle propriété dans le portefeuille global.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">ID Unique (ex: hotel-01)</Label>
              <Input value={newHotel.id} onChange={(e) => setNewHotel({...newHotel, id: e.target.value})} className="bg-muted/30 border-muted h-11" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Nom de l'Hôtel</Label>
              <Input value={newHotel.name} onChange={(e) => setNewHotel({...newHotel, name: e.target.value})} className="bg-muted/30 border-muted h-11" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Adresse complète</Label>
              <Input value={newHotel.address} onChange={(e) => setNewHotel({...newHotel, address: e.target.value})} className="bg-muted/30 border-muted h-11" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Code de facturation</Label>
              <Input value={newHotel.code} onChange={(e) => setNewHotel({...newHotel, code: e.target.value})} className="bg-muted/30 border-muted h-11" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddHotel} className="bg-primary px-8 rounded-full font-bold">Confirmer l'Ajout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
