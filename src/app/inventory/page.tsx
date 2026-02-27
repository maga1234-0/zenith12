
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
  User,
  Info,
  Trash2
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
  deleteDocumentNonBlocking,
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
  
  const isReadOnly = role === 'auditor';
  const canManageInventory = !isReadOnly && (role === 'super_admin' || role === 'admin_hotel' || role === 'manager');
  const canUpdateStatus = !isReadOnly && (canManageInventory || role === 'staff' || role === 'reception');
  const isOnlyStaff = role === 'staff';

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !user || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "rooms"));
  }, [db, user, hotelId]);

  const { data: rooms, isLoading } = useCollection(roomsQuery);

  const filteredRooms = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter(room => 
      room.num.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [rooms, searchQuery]);

  const floors = useMemo(() => {
    if (!filteredRooms) return [];
    return Array.from(new Set(filteredRooms.map(r => r.floor))).sort((a, b) => a - b);
  }, [filteredRooms]);

  const handleEditClick = (room: Room) => {
    if (!canUpdateStatus || isReadOnly) return;
    setEditingRoom({ ...room });
    setIsEditDialogOpen(true);
  };

  const handleBookClick = (e: React.MouseEvent, room: Room) => {
    e.stopPropagation();
    if (isOnlyStaff || isReadOnly) return;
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

  const handleConfirmBooking = () => {
    if (isReadOnly) return;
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

    // Notification
    addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
      title: "Arrivée Directe",
      message: `La chambre ${newBooking.roomNumber} a été occupée par ${newBooking.guestName}.`,
      severity: "info",
      type: "booking",
      read: false,
      createdAt: serverTimestamp()
    });
    
    setIsBookingDialogOpen(false);
    setBookingRoom(null);
    toast({ title: "Réservation créée", description: `La chambre ${newBooking.roomNumber} est désormais enregistrée pour ${newBooking.guestName}.` });
  };

  const handleSaveRoom = () => {
    if (!db || !editingRoom || isReadOnly) return;
    
    const originalRoom = rooms?.find(r => r.id === editingRoom.id);
    const statusChanged = originalRoom?.status !== editingRoom.status;

    setDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", editingRoom.id), editingRoom, { merge: true });
    
    if (statusChanged) {
      if (editingRoom.status === 'dirty') {
        addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
          title: "Nettoyage requis",
          message: `La chambre ${editingRoom.num} a été marquée comme sale.`,
          severity: "warning",
          type: "housekeeping",
          read: false,
          createdAt: serverTimestamp()
        });
      } else if (editingRoom.status === 'maintenance') {
        addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
          title: "Maintenance nécessaire",
          message: `Un incident a été signalé en chambre ${editingRoom.num}.`,
          severity: "error",
          type: "maintenance",
          read: false,
          createdAt: serverTimestamp()
        });
      }
    }

    setIsEditDialogOpen(false);
    toast({ title: "Mise à jour réussie", description: `L'unité ${editingRoom.num} a été actualisée.` });
  };

  const handleDeleteRoom = () => {
    if (!db || !editingRoom || isReadOnly || !canManageInventory) return;
    
    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", editingRoom.id));
    
    setIsEditDialogOpen(false);
    setEditingRoom(null);
    toast({ 
      variant: "destructive", 
      title: "Unité supprimée", 
      description: `La chambre ${editingRoom.num} a été retirée de l'inventaire.` 
    });
  };

  const handleAddRoom = () => {
    if (!db || !newRoom.num || isReadOnly) return;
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
            <h1 className="text-xl font-headline font-bold">Inventaire & Tâches de chambre</h1>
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
          {(isOnlyStaff || isReadOnly) && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center gap-3">
                <Info className="w-5 h-5 text-primary" />
                <p className="text-xs">
                  <strong>Mode {isReadOnly ? 'Audit' : 'Opérationnel'} :</strong> {isReadOnly ? 'Vous consultez l\'état actuel de l\'inventaire sans modification possible.' : 'Cliquez sur une chambre pour modifier son statut (Propre/Sale/Maintenance).'}
                </p>
              </CardContent>
            </Card>
          )}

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
                    onClick={() => !isReadOnly && handleEditClick(room)}
                    className={cn(
                      "transition-all border-2 relative group rounded-3xl overflow-hidden",
                      roomStatusStyles[room.status] || "border-muted",
                      (!canUpdateStatus || isReadOnly) ? "cursor-default" : "cursor-pointer hover:shadow-2xl"
                    )}
                  >
                    {!isReadOnly && canUpdateStatus && (
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <Settings2 className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                    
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
                      
                      {room.status === 'available' && !isOnlyStaff && !isReadOnly && (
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

      {/* Dialog: Ajouter une Unité */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase">Nouvelle Unité</DialogTitle>
            <DialogDescription>Enregistrez une nouvelle chambre dans l'inventaire.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Numéro de chambre (ex: 101)</Label>
              <Input 
                value={newRoom.num} 
                onChange={(e) => setNewRoom({...newRoom, num: e.target.value})} 
                className="bg-muted/30 border-muted h-11" 
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Type d'unité</Label>
              <Select value={newRoom.type} onValueChange={(val) => setNewRoom({...newRoom, type: val})}>
                <SelectTrigger className="bg-muted/30 border-muted h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted text-popover-foreground">
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Deluxe">Deluxe</SelectItem>
                  <SelectItem value="Suite">Suite</SelectItem>
                  <SelectItem value="Présidentielle">Présidentielle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Étage</Label>
                <Input 
                  type="number" 
                  value={newRoom.floor} 
                  onChange={(e) => setNewRoom({...newRoom, floor: parseInt(e.target.value) || 1})} 
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Prix par nuit</Label>
                <Input 
                  type="number" 
                  value={newRoom.price} 
                  onChange={(e) => setNewRoom({...newRoom, price: parseInt(e.target.value) || 0})} 
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddRoom} className="bg-primary px-8 rounded-full font-bold">Confirmer l'Ajout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Édition Rapide (Statut) */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Mise à jour chambre : {editingRoom?.num}</DialogTitle>
            <DialogDescription>Ajustez le statut opérationnel de l'unité.</DialogDescription>
          </DialogHeader>
          {editingRoom && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Statut opérationnel</Label>
                <Select value={editingRoom.status} onValueChange={(val: RoomStatus) => setEditingRoom({...editingRoom, status: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-muted text-popover-foreground">
                    <SelectItem value="available">Disponible (Propre)</SelectItem>
                    <SelectItem value="occupied">Occupée</SelectItem>
                    <SelectItem value="dirty">À nettoyer (Sale)</SelectItem>
                    <SelectItem value="maintenance">Maintenance (Incident)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {!isOnlyStaff && (
                <>
                  <div className="grid gap-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Type de chambre</Label>
                    <Input disabled={!canManageInventory} value={editingRoom.type || ""} onChange={(e) => setEditingRoom({...editingRoom, type: e.target.value})} className="bg-muted/30 border-muted" />
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Tarif ({currencySymbol})</Label>
                    <Input disabled={!canManageInventory} type="number" value={editingRoom.price || ""} onChange={(e) => setEditingRoom({...editingRoom, price: parseInt(e.target.value) || 0})} className="bg-muted/30 border-muted" />
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter className="flex justify-between items-center sm:justify-between w-full">
            {canManageInventory && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
                onClick={handleDeleteRoom}
              >
                <Trash2 className="w-4 h-4" /> Supprimer
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Annuler</Button>
              <Button onClick={handleSaveRoom} className="bg-primary px-8 rounded-full">Sauvegarder</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Réservation Rapide depuis l'Inventaire */}
      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Réservation Rapide : {bookingRoom?.num}</DialogTitle>
            <DialogDescription>Enregistrez une arrivée immédiate.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Nom du Client</Label>
              <Input 
                value={newBooking.guestName} 
                onChange={(e) => setNewBooking({...newBooking, guestName: e.target.value})} 
                placeholder="ex: Marie Curie" 
                className="bg-muted/30 border-muted h-11" 
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Téléphone</Label>
              <Input 
                value={newBooking.guestPhone} 
                onChange={(e) => setNewBooking({...newBooking, guestPhone: e.target.value})} 
                placeholder="+33 ..." 
                className="bg-muted/30 border-muted h-11" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Arrivée</Label>
                <Input 
                  type="date" 
                  value={newBooking.checkInDate} 
                  onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})} 
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Départ</Label>
                <Input 
                  type="date" 
                  value={newBooking.checkOutDate} 
                  onChange={(e) => setNewBooking({...newBooking, checkOutDate: e.target.value})} 
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleConfirmBooking} className="bg-primary px-8 rounded-full font-bold">Confirmer la Réservation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
