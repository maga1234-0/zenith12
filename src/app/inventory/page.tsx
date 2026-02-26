
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  Droplets, 
  Wrench, 
  Search, 
  Settings2,
  Plus,
  Loader2,
  CalendarCheck
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase, 
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  useUser
} from "@/firebase";
import { collection, query, doc, serverTimestamp } from "firebase/firestore";

const HOTEL_ID = "zenith-01";

const roomStatusStyles = {
  available: "bg-primary/10 text-primary border-primary/30",
  occupied: "bg-accent/10 text-accent border-accent/30",
  dirty: "bg-destructive/10 text-destructive border-destructive/30",
  maintenance: "bg-muted/30 text-muted-foreground border-border",
};

type RoomStatus = 'available' | 'occupied' | 'dirty' | 'maintenance';

interface Room {
  id: string;
  num: string;
  type: string;
  status: RoomStatus;
  floor: number;
  price: number;
}

export default function InventoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const { currencySymbol } = useSettings();

  const [searchQuery, setSearchQuery] = useState("");
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);

  const [newRoom, setNewRoom] = useState<Partial<Room>>({
    num: '',
    type: 'Standard',
    status: 'available',
    floor: 1,
    price: 0
  });

  const [newBooking, setNewBooking] = useState({
    guestName: '',
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0]
  });

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "rooms"));
  }, [db, user]);

  const { data: rooms, isLoading } = useCollection(roomsQuery);

  const filteredRooms = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter(room => 
      room.num.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [rooms, searchQuery]);

  const floors = useMemo(() => {
    return Array.from(new Set(filteredRooms.map(r => r.floor))).sort((a, b) => a - b);
  }, [filteredRooms]);

  const handleEditClick = (room: Room) => {
    setEditingRoom({ ...room });
    setIsEditDialogOpen(true);
  };

  const handleBookClick = (e: React.MouseEvent, room: Room) => {
    e.stopPropagation();
    setBookingRoom(room);
    setIsBookingDialogOpen(true);
  };

  const handleSaveRoom = () => {
    if (!db || !editingRoom) return;
    setDocumentNonBlocking(doc(db, "hotels", HOTEL_ID, "rooms", editingRoom.id), editingRoom, { merge: true });
    setIsEditDialogOpen(false);
    toast({ title: "Mise à jour réussie", description: `L'unité ${editingRoom.num} a été actualisée.` });
  };

  const handleConfirmBooking = () => {
    if (!db || !bookingRoom || !newBooking.guestName) {
      toast({ variant: "destructive", title: "Information manquante", description: "Le nom du client est requis." });
      return;
    }

    const resId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const resData = {
      id: resId,
      guestName: newBooking.guestName,
      roomId: bookingRoom.id,
      roomNumber: bookingRoom.num,
      roomType: bookingRoom.type,
      status: "Arrivé",
      amount: bookingRoom.price,
      checkInDate: newBooking.checkInDate,
      checkOutDate: newBooking.checkOutDate,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", HOTEL_ID, "reservations"), resData);
    updateDocumentNonBlocking(doc(db, "hotels", HOTEL_ID, "rooms", bookingRoom.id), { status: 'occupied' });
    
    setIsBookingDialogOpen(false);
    setBookingRoom(null);
    setNewBooking({ ...newBooking, guestName: '' });
    toast({ title: "Réservation créée", description: `La chambre ${bookingRoom.num} est désormais enregistrée pour ${newBooking.guestName}.` });
  };

  const handleAddRoom = () => {
    if (!db || !newRoom.num) return;
    const id = `room-${Math.random().toString(36).substr(2, 9)}`;
    const roomData = {
      id,
      num: newRoom.num,
      type: newRoom.type || 'Standard',
      status: newRoom.status || 'available',
      floor: Number(newRoom.floor) || 1,
      price: Number(newRoom.price) || 0
    };
    setDocumentNonBlocking(doc(db, "hotels", HOTEL_ID, "rooms", id), roomData, { merge: true });
    setIsAddDialogOpen(false);
    setNewRoom({ num: '', type: 'Standard', status: 'available', floor: 1, price: 0 });
    toast({ title: "Unité ajoutée", description: `La chambre ${roomData.num} est intégrée à l'inventaire.` });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Inventaire de la propriété</h1>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin opacity-50" /> : <Badge variant="secondary" className="ml-2">{rooms?.length || 0} Unités</Badge>}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Trouver une chambre..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-muted/30 border-muted rounded-full pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary w-48"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4" /> Ajouter une unité
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="flex flex-wrap gap-4 p-4 bg-card/50 border border-muted rounded-xl justify-center shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> Disponible</div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><div className="w-2.5 h-2.5 rounded-full bg-accent" /> Occupée</div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><div className="w-2.5 h-2.5 rounded-full bg-destructive" /> Sale</div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><div className="w-2.5 h-2.5 rounded-full bg-muted" /> Maintenance</div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Scan de l'inventaire en cours...</p>
            </div>
          ) : floors.map(floor => (
            <section key={floor} className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-sm font-headline font-bold uppercase tracking-[0.3em] text-muted-foreground">Étage {floor}</h2>
                <div className="h-[1px] flex-1 bg-muted" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredRooms.filter(r => r.floor === floor).map(room => (
                  <Card 
                    key={room.id} 
                    onClick={() => handleEditClick(room)}
                    className={cn(
                      "transition-all cursor-pointer hover:shadow-xl border-2 relative group rounded-2xl",
                      roomStatusStyles[room.status] || "border-muted"
                    )}
                  >
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-2xl font-headline font-bold">{room.num}</span>
                        {room.status === 'dirty' && <Droplets className="w-4 h-4 text-destructive animate-pulse" />}
                        {room.status === 'maintenance' && <Wrench className="w-4 h-4 text-muted-foreground" />}
                        {room.status === 'available' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[9px] uppercase font-black tracking-widest opacity-70">{room.type}</p>
                        <div className="flex items-center gap-1 text-xs font-bold mt-1">
                          <span className="opacity-60">{currencySymbol}</span>
                          <span>{room.price}</span>
                        </div>
                      </div>
                      
                      {room.status === 'available' && (
                        <Button 
                          onClick={(e) => handleBookClick(e, room)}
                          className="w-full h-8 mt-2 bg-primary hover:bg-primary/90 text-[10px] uppercase font-bold tracking-widest gap-2 rounded-lg"
                        >
                          <CalendarCheck className="w-3 h-3" /> Réserver
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Réservation Rapide</DialogTitle>
            <DialogDescription>Chambre {bookingRoom?.num} • {bookingRoom?.type}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Nom du client</Label>
              <Input 
                placeholder="Entrez le nom complet" 
                value={newBooking.guestName}
                onChange={(e) => setNewBooking({...newBooking, guestName: e.target.value})}
                className="bg-muted/30 border-muted focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Arrivée</Label>
                <Input type="date" value={newBooking.checkInDate} onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})} className="bg-muted/30 border-muted" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Départ</Label>
                <Input type="date" value={newBooking.checkOutDate} onChange={(e) => setNewBooking({...newBooking, checkOutDate: e.target.value})} className="bg-muted/30 border-muted" />
              </div>
            </div>
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Total à régler :</span>
                <span className="font-bold text-primary">{currencySymbol}{bookingRoom?.price}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsBookingDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleConfirmBooking} className="bg-primary px-8">Confirmer le séjour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Gestion d'unité : {editingRoom?.num}</DialogTitle>
            <DialogDescription>Ajustez les paramètres opérationnels de la chambre.</DialogDescription>
          </DialogHeader>
          {editingRoom && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Type de chambre</Label>
                <Input value={editingRoom.type || ""} onChange={(e) => setEditingRoom({...editingRoom, type: e.target.value})} className="bg-muted/30 border-muted" />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Tarif ({currencySymbol})</Label>
                <Input type="number" value={editingRoom.price || ""} onChange={(e) => setEditingRoom({...editingRoom, price: parseInt(e.target.value) || 0})} className="bg-muted/30 border-muted" />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Statut opérationnel</Label>
                <Select value={editingRoom.status} onValueChange={(val: RoomStatus) => setEditingRoom({...editingRoom, status: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-muted text-popover-foreground">
                    <SelectItem value="available">Disponible</SelectItem>
                    <SelectItem value="occupied">Occupée</SelectItem>
                    <SelectItem value="dirty">Sale (À nettoyer)</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter className="flex justify-between items-center sm:justify-between w-full">
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleSaveRoom} className="bg-primary px-8">Mettre à jour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Provisionner une unité</DialogTitle>
            <DialogDescription>Enregistrez une nouvelle chambre dans le système.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Numéro</Label>
                <Input placeholder="ex: 101" value={newRoom.num || ""} onChange={(e) => setNewRoom({...newRoom, num: e.target.value})} className="bg-muted/30 border-muted" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Étage</Label>
                <Input type="number" value={newRoom.floor || ""} onChange={(e) => setNewRoom({...newRoom, floor: parseInt(e.target.value) || 1})} className="bg-muted/30 border-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Catégorie</Label>
              <Select value={newRoom.type} onValueChange={(val) => setNewRoom({...newRoom, type: val})}>
                <SelectTrigger className="bg-muted/30 border-muted">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted text-popover-foreground">
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Deluxe">Deluxe</SelectItem>
                  <SelectItem value="Suite">Suite</SelectItem>
                  <SelectItem value="Penthouse">Penthouse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Prix de base ({currencySymbol})</Label>
              <Input type="number" placeholder="0" value={newRoom.price || ""} onChange={(e) => setNewRoom({...newRoom, price: parseInt(e.target.value) || 0})} className="bg-muted/30 border-muted" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleAddRoom} className="bg-primary px-8">Ajouter à l'inventaire</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
