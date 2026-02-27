
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Plus, 
  Building2,
  MoreHorizontal,
  Calendar as CalendarIcon,
  Settings,
  Loader2,
  Trash2,
  CheckCircle2,
  Clock,
  LogOut,
  XCircle
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";
import Link from "next/link";
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase, 
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useUser,
  useDoc
} from "@/firebase";
import { collection, serverTimestamp, query, orderBy, doc } from "firebase/firestore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr, enGB } from "date-fns/locale";

export default function ReservationsPage() {
  const [mounted, setMounted] = useState(false);
  const { localeCode, currencySymbol } = useSettings();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  
  const [newBooking, setNewBooking] = useState({
    guestName: "",
    guestPhone: "",
    roomId: "",
    roomNumber: "",
    roomType: "Standard",
    status: "Confirmé",
    amount: "",
    checkInDate: "",
    checkOutDate: "",
  });

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(userDocRef);

  const hotelId = profile?.hotelId || "zenith-01";
  const role = profile?.role || 'staff';
  const isReadOnly = role === 'auditor';

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "rooms"));
  }, [db, hotelId]);
  const { data: rooms } = useCollection(roomsQuery);

  const reservationsQuery = useMemoFirebase(() => {
    if (!db || !hotelId) return null;
    return query(
      collection(db, "hotels", hotelId, "reservations"),
      orderBy("createdAt", "desc")
    );
  }, [db, hotelId]);

  const { data: reservations, isLoading } = useCollection(reservationsQuery);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dateLocale = localeCode.includes('en') ? enGB : fr;

  const formatDate = (dateStr: string) => {
    if (!mounted || !dateStr) return dateStr || "N/A";
    try {
      return new Date(dateStr).toLocaleDateString(localeCode, { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${(amount || 0).toLocaleString()}`;
  };

  const handleRoomSelect = (roomId: string) => {
    const room = rooms?.find(r => r.id === roomId);
    if (room) {
      setNewBooking({
        ...newBooking,
        roomId: room.id,
        roomNumber: room.num,
        roomType: room.type,
        amount: room.price.toString()
      });
    }
  };

  const handleCreateBooking = () => {
    if (isReadOnly) return;
    if (!db || !newBooking.guestName || !newBooking.roomId) {
      toast({
        variant: "destructive",
        title: "Infos manquantes",
        description: "Veuillez sélectionner une chambre et entrer le nom du client.",
      });
      return;
    }

    const resId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const docData = {
      ...newBooking,
      id: resId,
      hotelId: hotelId,
      amount: parseFloat(newBooking.amount) || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", hotelId, "reservations"), docData);
    updateDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", newBooking.roomId), {
      status: 'occupied'
    });

    // Create Notification
    addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
      title: "Nouvelle Réservation",
      message: `${newBooking.guestName} a réservé la chambre ${docData.roomNumber}.`,
      severity: "info",
      type: "booking",
      read: false,
      createdAt: serverTimestamp()
    });
    
    setIsNewBookingOpen(false);
    setNewBooking({
      guestName: "",
      guestPhone: "",
      roomId: "",
      roomNumber: "",
      roomType: "Standard",
      status: "Confirmé",
      amount: "",
      checkInDate: "",
      checkOutDate: "",
    });

    toast({
      title: "Réservation créée",
      description: `La chambre ${docData.roomNumber} est maintenant réservée pour ${newBooking.guestName}.`,
    });
  };

  const handleUpdateStatus = (reservation: any, newStatus: string) => {
    if (!db || isReadOnly) return;
    
    updateDocumentNonBlocking(doc(db, "hotels", hotelId, "reservations", reservation.id), {
      status: newStatus,
      updatedAt: serverTimestamp()
    });

    if (newStatus === "Terminé" && reservation.roomId) {
      updateDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", reservation.roomId), {
        status: 'available'
      });
      toast({
        title: "Check-out effectué",
        description: `La chambre ${reservation.roomNumber} est à nouveau disponible.`,
      });
    } else {
      toast({
        title: "Statut mis à jour",
        description: `Réservation : ${newStatus}`,
      });
    }
  };

  const handleDeleteReservation = (reservation: any) => {
    if (!db || isReadOnly) return;

    if (reservation.roomId) {
      updateDocumentNonBlocking(doc(db, "hotels", hotelId, "rooms", reservation.roomId), {
        status: 'available'
      });
    }

    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "reservations", reservation.id));
    
    toast({
      variant: "destructive",
      title: "Réservation annulée",
      description: `La chambre ${reservation.roomNumber} a été libérée.`,
    });
  };

  const filteredReservations = useMemo(() => {
    if (!reservations) return [];
    
    return reservations.filter(res => {
      // Filtre texte
      const matchesSearch = 
        res.guestName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filtre date
      let matchesDate = true;
      if (selectedDate && res.checkInDate) {
        const filterDateStr = format(selectedDate, "yyyy-MM-dd");
        matchesDate = res.checkInDate === filterDateStr;
      }

      return matchesSearch && matchesDate;
    });
  }, [reservations, searchQuery, selectedDate]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-xl font-headline font-bold">Moteur de réservation</h1>
          </div>
          <div className="flex items-center gap-3">
            {!isReadOnly && (
              <>
                <Link href="/inventory">
                  <Button variant="outline" size="sm" className="rounded-full gap-2 text-xs">
                    <Settings className="w-4 h-4" /> Gérer les unités
                  </Button>
                </Link>

                <Dialog open={isNewBookingOpen} onOpenChange={setIsNewBookingOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 gap-2 shadow-lg shadow-primary/20">
                      <Plus className="w-4 h-4" />
                      <span className="font-medium text-sm">Nouvelle réservation</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[450px] bg-card border-muted text-card-foreground">
                    <DialogHeader>
                      <DialogTitle className="font-headline font-bold text-xl">Créer une nouvelle réservation</DialogTitle>
                      <DialogDescription>
                        Entrez les informations du client et les détails de la réservation ci-dessous.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="guestName" className="text-xs uppercase font-bold text-muted-foreground">Nom du client</Label>
                          <Input 
                            id="guestName" 
                            placeholder="Jean Dupont" 
                            value={newBooking.guestName || ""}
                            onChange={(e) => setNewBooking({...newBooking, guestName: e.target.value})}
                            className="bg-muted/30 border-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="guestPhone" className="text-xs uppercase font-bold text-muted-foreground">Téléphone</Label>
                          <Input 
                            id="guestPhone" 
                            placeholder="+33 6 ..." 
                            value={newBooking.guestPhone || ""}
                            onChange={(e) => setNewBooking({...newBooking, guestPhone: e.target.value})}
                            className="bg-muted/30 border-muted"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs uppercase font-bold text-muted-foreground">Choisir une chambre</Label>
                          <Select value={newBooking.roomId} onValueChange={handleRoomSelect}>
                            <SelectTrigger className="bg-muted/30 border-muted">
                              <SelectValue placeholder="Choisir une unité" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-muted">
                              {rooms?.map(room => (
                                <SelectItem key={room.id} value={room.id}>
                                  Chambre {room.num} ({room.type}) - {room.status}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="amount" className="text-xs uppercase font-bold text-muted-foreground">Montant total ({currencySymbol})</Label>
                          <Input 
                            id="amount" 
                            type="number" 
                            placeholder="0.00" 
                            value={newBooking.amount || ""}
                            onChange={(e) => setNewBooking({...newBooking, amount: e.target.value})}
                            className="bg-muted/30 border-muted"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs uppercase font-bold text-muted-foreground">Statut</Label>
                          <Select value={newBooking.status} onValueChange={(val) => setNewBooking({...newBooking, status: val})}>
                            <SelectTrigger className="bg-muted/30 border-muted">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-muted">
                              <SelectItem value="Confirmé">Confirmé</SelectItem>
                              <SelectItem value="En attente">En attente</SelectItem>
                              <SelectItem value="Arrivé">Arrivé</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="checkIn" className="text-xs uppercase font-bold text-muted-foreground">Arrivée</Label>
                          <Input 
                            id="checkIn" 
                            type="date" 
                            value={newBooking.checkInDate || ""}
                            onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})}
                            className="bg-muted/30 border-muted"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="checkOut" className="text-xs uppercase font-bold text-muted-foreground">Départ</Label>
                          <Input 
                            id="checkOut" 
                            type="date" 
                            value={newBooking.checkOutDate || ""}
                            onChange={(e) => setNewBooking({...newBooking, checkOutDate: e.target.value})}
                            className="bg-muted/30 border-muted"
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="ghost" onClick={() => setIsNewBookingOpen(false)}>Annuler</Button>
                      <Button className="bg-primary px-8" onClick={handleCreateBooking}>Confirmer la réservation</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto no-scrollbar space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="relative w-full max-sm:hidden max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Chercher client, chambre ou ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-card/30 border-muted rounded-full focus-visible:ring-primary/50"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn(
                    "gap-2 bg-card/30 border-muted rounded-full text-xs h-10 px-4 transition-all",
                    selectedDate && "border-primary text-primary bg-primary/5"
                  )}>
                    <CalendarIcon className="w-4 h-4" /> 
                    {selectedDate ? format(selectedDate, "dd MMM yyyy", { locale: dateLocale }) : "Filtrer par date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-card border-muted shadow-2xl" align="end">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    initialFocus
                    locale={dateLocale}
                  />
                </PopoverContent>
              </Popover>

              {selectedDate && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedDate(undefined)}
                  className="h-10 w-10 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>

          <Card className="rounded-2xl border-muted bg-card/30 overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pl-8 text-muted-foreground">Profil client</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Unité</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Durée</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Revenu</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Statut</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pr-8 text-right text-muted-foreground">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-48 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50 mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : filteredReservations && filteredReservations.length > 0 ? (
                    filteredReservations.map((res: any) => (
                      <TableRow key={res.id} className="border-muted hover:bg-muted/10 transition-colors group">
                        <TableCell className="py-5 pl-8">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-foreground">{res.guestName}</span>
                            <span className="text-[10px] text-muted-foreground font-mono uppercase opacity-60">{res.id}</span>
                            {res.guestPhone && <span className="text-[10px] text-muted-foreground">{res.guestPhone}</span>}
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-foreground">Chambre {res.roomNumber || 'N/A'}</span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-tight opacity-70">{res.roomType}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-foreground font-medium">{formatDate(res.checkInDate)}</span>
                            <span className="text-[10px] text-muted-foreground">au {formatDate(res.checkOutDate)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <span className="font-bold text-sm text-foreground">{formatCurrency(res.amount)}</span>
                        </TableCell>
                        <TableCell className="py-5">
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "rounded-md px-2.5 py-0.5 border-none text-[9px] font-black uppercase tracking-widest",
                              res.status === 'Confirmé' && "bg-primary/20 text-primary",
                              res.status === 'Arrivé' && "bg-accent/20 text-accent",
                              res.status === 'Terminé' && "bg-muted text-muted-foreground",
                              res.status === 'En attente' && "bg-yellow-500/10 text-yellow-500",
                            )}
                          >
                            {res.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 pr-8 text-right">
                          {!isReadOnly ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56 bg-card border-muted shadow-2xl">
                                <DropdownMenuLabel className="text-[10px] uppercase font-bold tracking-widest opacity-50">Gestion du statut</DropdownMenuLabel>
                                <DropdownMenuItem 
                                  disabled={res.status === 'Terminé'}
                                  onSelect={() => handleUpdateStatus(res, "Confirmé")} 
                                  className="text-xs cursor-pointer gap-2"
                                >
                                  <Clock className="w-3.5 h-3.5 text-primary" /> {res.status === 'Terminé' ? "Verrouillé (Terminé)" : "Confirmer"}
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  disabled={res.status === 'Terminé'}
                                  onSelect={() => handleUpdateStatus(res, "Arrivé")} 
                                  className="text-xs cursor-pointer gap-2"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" /> {res.status === 'Terminé' ? "Verrouillé (Terminé)" : "Marquer comme Arrivé"}
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  disabled={res.status === 'Terminé'}
                                  onSelect={() => handleUpdateStatus(res, "Terminé")} 
                                  className="text-xs cursor-pointer gap-2"
                                >
                                  <LogOut className="w-3.5 h-3.5 text-muted-foreground" /> Terminer le séjour (Check-out)
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onSelect={() => handleDeleteReservation(res)}
                                  className="text-xs cursor-pointer text-destructive focus:text-destructive gap-2" 
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Annuler la réservation
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : (
                            <Button variant="ghost" size="icon" disabled className="h-8 w-8 text-muted-foreground/30">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                        <p className="text-sm">Aucune réservation trouvée.</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
