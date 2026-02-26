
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
  CalendarCheck,
  User
} from "lucide-react";
import { useState, useMemo } from "react";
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
  useUser,
  useDoc
} from "@/firebase";
import { collection, query, doc, serverTimestamp } from "firebase/firestore";

const roomStatusStyles = {
  available: "bg-primary/5 text-primary border-primary/20",
  occupied: "bg-accent/5 text-accent border-accent/20",
  dirty: "bg-destructive/5 text-destructive border-destructive/20",
  maintenance: "bg-muted/30 text-muted-foreground border-border",
};

const roomStatusLabels = {
  available: "Disponible",
  occupied: "Occupée",
  dirty: "À nettoyer",
  maintenance: "Maintenance",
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
    guestPhone: '',
    roomId: '',
    roomNumber: '',
    roomType: '',
    status: 'Confirmé',
    amount: 0,
    checkInDate: '',
    checkOutDate: '',
  });

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(userDocRef);

  const hotelId = profile?.hotelId || "zenith-01";
  const role = profile?.role || 'staff';
  const canManageInventory = role === 'super_admin' || role === 'admin_hotel' || role === 'manager';

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "rooms"));
  }, [db, hotelId]);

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
    setNewBooking({
      guestName: '',
      guestPhone: '',
      roomId: room.id,
      roomNumber: room.num,
      roomType: room.type,
      status: 'Confirmé',
      amount: room.price,
      checkInDate: new Date().toISOString().split('T')[0],
      checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    });
  };

  const handleBookingRoomChange = (roomId: string) => {
    const selected = rooms?.find(r => r.id === roomId);
    if (selected) {
      setNewBooking(prev => ({
        ...prev,
        roomId: selected.id,
        roomNumber: selected.num,
        roomType: selected.type,
        amount: selected.price
      }));
    }
  };

  const handleConfirmBooking = () => {
    if (!db || !newBooking.roomId || !newBooking.guestName) {
      toast({ 
        variant: "destructive", 
        title: "Information manquante", 
        description: "Veuillez sélectionner une chambre et un nom de client." 
      });
      return;
    }

    const resId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const resData = {
      id: resId,
      guestName: newBooking.guestName,
      guestPhone: newBooking.guestPhone,
      roomId: newBooking.roomId,
      roomNumber: newBooking.roomNumber,
      roomType: newBooking.roomType,
      status: newBooking.status,
      amount: newBooking.amount,
      checkInDate: newBooking.checkInDate,
      checkOutDate: newBooking.checkOutDate,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", hotelId, "reservations"), resData);
    updateDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", newBooking.roomId), { status: 'occupied' });
    
    setIsBookingDialogOpen(false);
    setBookingRoom(null);
    toast({ title: "Réservation créée", description: `La chambre ${newBooking.roomNumber} est désormais enregistrée pour ${newBooking.guestName}.` });
  };

  const handleSaveRoom = () => {
    if (!db || !editingRoom) return;
    setDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", editingRoom.id), editingRoom, { merge: true });
    setIsEditDialogOpen(false);
    toast({ title: "Mise à jour réussie", description: `L'unité ${editingRoom.num} a été actualisée.` });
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
    setDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", id), roomData, { merge: true });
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
            {canManageInventory && (
              <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="w-4 h-4" /> Ajouter une unité
              </Button>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="flex flex-wrap gap-6 p-6 bg-card/30 border border-muted rounded-2xl justify-center shadow-inner">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><div className="w-3 h-3 rounded-full bg-primary" /> Disponible</div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><div className="w-3 h-3 rounded-full bg-accent" /> Occupée</div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><div className="w-3 h-3 rounded-full bg-destructive" /> À nettoyer</div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"><div className="w-3 h-3 rounded-full bg-muted" /> Maintenance</div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Scan de l'inventaire en cours...</p>
            </div>
          ) : floors.map(floor => (
            <section key={floor} className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xs font-headline font-bold uppercase tracking-[0.4em] text-muted-foreground/50">Étage {floor}</h2>
                <div className="h-[1px] flex-1 bg-muted/50" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredRooms.filter(r => r.floor === floor).map(room => (
                  <Card 
                    key={room.id} 
                    onClick={() => handleEditClick(room)}
                    className={cn(
                      "transition-all cursor-pointer hover:shadow-2xl border-2 relative group rounded-3xl overflow-hidden",
                      roomStatusStyles[room.status] || "border-muted"
                    )}
                  >
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <Settings2 className="w-4 h-4 text-muted-foreground" />
                    </div>
                    
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <span className="text-3xl font-headline font-bold leading-none tracking-tighter">{room.num}</span>
                          <span className="text-[9px] uppercase font-black tracking-widest opacity-40 mt-1">{room.type}</span>
                        </div>
                        <div className={cn(
                          "p-2 rounded-xl",
                          room.status === 'available' ? "bg-primary/20 text-primary" : 
                          room.status === 'occupied' ? "bg-accent/20 text-accent" : 
                          room.status === 'dirty' ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"
                        )}>
                          {room.status === 'dirty' && <Droplets className="w-5 h-5 animate-bounce" />}
                          {room.status === 'maintenance' && <Wrench className="w-5 h-5" />}
                          {room.status === 'available' && <CheckCircle2 className="w-5 h-5" />}
                          {room.status === 'occupied' && <User className="w-5 h-5" />}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "w-2 h-2 rounded-full",
                            room.status === 'available' ? "bg-primary" : 
                            room.status === 'occupied' ? "bg-accent" : 
                            room.status === 'dirty' ? "bg-destructive" : "bg-muted"
                          )} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">
                            {roomStatusLabels[room.status]}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-lg font-headline font-bold">{currencySymbol}{room.price}</span>
                          <span className="text-[8px] uppercase font-bold text-muted-foreground tracking-tighter">/ nuit</span>
                        </div>
                      </div>
                      
                      {room.status === 'available' && (
                        <Button 
                          onClick={(e) => handleBookClick(e, room)}
                          className="w-full h-10 mt-2 bg-primary hover:bg-primary/90 text-primary-foreground text-[10px] uppercase font-black tracking-widest gap-2 rounded-2xl shadow-lg shadow-primary/20"
                        >
                          <CalendarCheck className="w-4 h-4" /> Réserver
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
        <DialogContent className="sm:max-w-[550px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tight">Réservation Rapide</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground uppercase tracking-widest">Générez instantanément un dossier client</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Nom du client</Label>
              <Input 
                placeholder="Jean Dupont" 
                value={newBooking.guestName}
                onChange={(e) => setNewBooking({...newBooking, guestName: e.target.value})}
                className="bg-muted/30 border-muted focus:ring-primary h-11"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Téléphone</Label>
              <Input 
                placeholder="+33 6 ..." 
                value={newBooking.guestPhone}
                onChange={(e) => setNewBooking({...newBooking, guestPhone: e.target.value})}
                className="bg-muted/30 border-muted focus:ring-primary h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Choisir une chambre</Label>
              <Select value={newBooking.roomId} onValueChange={handleBookingRoomChange}>
                <SelectTrigger className="bg-muted/30 border-muted h-11">
                  <SelectValue placeholder="Choisir une unité" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted text-popover-foreground">
                  {rooms?.map(room => (
                    <SelectItem key={room.id} value={room.id} disabled={room.status !== 'available'}>
                      Chambre {room.num} ({room.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Montant total ({currencySymbol})</Label>
              <Input 
                type="number"
                placeholder="0.00" 
                value={newBooking.amount}
                onChange={(e) => setNewBooking({...newBooking, amount: parseFloat(e.target.value) || 0})}
                className="bg-muted/30 border-muted focus:ring-primary h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Statut</Label>
              <Select value={newBooking.status} onValueChange={(val) => setNewBooking({...newBooking, status: val})}>
                <SelectTrigger className="bg-muted/30 border-muted h-11">
                  <SelectValue placeholder="Confirmé" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted text-popover-foreground">
                  <SelectItem value="Confirmé">Confirmé</SelectItem>
                  <SelectItem value="En attente">En attente</SelectItem>
                  <SelectItem value="Arrivé">Arrivé</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Arrivée</Label>
              <Input 
                type="date"
                value={newBooking.checkInDate}
                onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})}
                className="bg-muted/30 border-muted focus:ring-primary h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Départ</Label>
              <Input 
                type="date"
                value={newBooking.checkOutDate}
                onChange={(e) => setNewBooking({...newBooking, checkOutDate: e.target.value})}
                className="bg-muted/30 border-muted focus:ring-primary h-11"
              />
            </div>
          </div>
          <DialogFooter className="border-t border-muted/50 pt-6">
            <Button variant="ghost" onClick={() => setIsBookingDialogOpen(false)} className="text-xs uppercase font-bold tracking-widest">Annuler</Button>
            <Button onClick={handleConfirmBooking} className="bg-primary px-8 rounded-full shadow-lg shadow-primary/20 text-xs uppercase font-bold tracking-widest">Confirmer la réservation</Button>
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
                <Input disabled={!canManageInventory} value={editingRoom.type || ""} onChange={(e) => setEditingRoom({...editingRoom, type: e.target.value})} className="bg-muted/30 border-muted" />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Tarif ({currencySymbol})</Label>
                <Input disabled={!canManageInventory} type="number" value={editingRoom.price || ""} onChange={(e) => setEditingRoom({...editingRoom, price: parseInt(e.target.value) || 0})} className="bg-muted/30 border-muted" />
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
                    <SelectItem value="dirty">À nettoyer</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter className="flex justify-between items-center sm:justify-between w-full">
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleSaveRoom} className="bg-primary px-8 rounded-full">Mettre à jour</Button>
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
            <Button onClick={handleAddRoom} className="bg-primary px-8 rounded-full">Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
