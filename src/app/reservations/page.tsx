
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
  Calendar,
  Settings,
  Loader2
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
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";
import Link from "next/link";
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase, 
  addDocumentNonBlocking,
  useUser
} from "@/firebase";
import { collection, serverTimestamp, query, orderBy } from "firebase/firestore";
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
import { useToast } from "@/hooks/use-toast";

const HOTEL_ID = "zenith-01";

export default function ReservationsPage() {
  const [mounted, setMounted] = useState(false);
  const { localeCode, currencySymbol } = useSettings();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [newBooking, setNewBooking] = useState({
    guestName: "",
    roomId: "",
    roomNumber: "",
    roomType: "Standard",
    status: "Confirmed",
    amount: "",
    checkInDate: "",
    checkOutDate: "",
  });

  // Fetch rooms for the selector
  const roomsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "rooms"));
  }, [db, user]);
  const { data: rooms } = useCollection(roomsQuery);

  const reservationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "hotels", HOTEL_ID, "reservations"),
      orderBy("createdAt", "desc")
    );
  }, [db, user]);

  const { data: reservations, isLoading } = useCollection(reservationsQuery);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (dateStr: string) => {
    if (!mounted || !dateStr) return dateStr;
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
    if (!db || !newBooking.guestName || !newBooking.roomId) {
      toast({
        variant: "destructive",
        title: "Missing Info",
        description: "Please select a room and enter guest name.",
      });
      return;
    }

    const resId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const docData = {
      ...newBooking,
      id: resId,
      hotelId: HOTEL_ID,
      amount: parseFloat(newBooking.amount) || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, "hotels", HOTEL_ID, "reservations"), docData);
    
    setIsNewBookingOpen(false);
    setNewBooking({
      guestName: "",
      roomId: "",
      roomNumber: "",
      roomType: "Standard",
      status: "Confirmed",
      amount: "",
      checkInDate: "",
      checkOutDate: "",
    });

    toast({
      title: "Booking Initiated",
      description: `Reservation ${resId} for ${newBooking.guestName} is being processed.`,
    });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-xl font-headline font-bold">Booking Engine</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/inventory">
              <Button variant="outline" size="sm" className="rounded-full gap-2 text-xs">
                <Settings className="w-4 h-4" /> Manage Units
              </Button>
            </Link>

            <Dialog open={isNewBookingOpen} onOpenChange={setIsNewBookingOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 gap-2">
                  <Plus className="w-4 h-4" />
                  <span className="font-medium text-sm">New Booking</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] bg-card border-muted text-card-foreground">
                <DialogHeader>
                  <DialogTitle className="font-headline font-bold text-xl">Create New Reservation</DialogTitle>
                  <DialogDescription>
                    Enter guest information and booking details below.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="guestName" className="text-xs uppercase font-bold text-muted-foreground">Guest Name</Label>
                      <Input 
                        id="guestName" 
                        placeholder="John Doe" 
                        value={newBooking.guestName || ""}
                        onChange={(e) => setNewBooking({...newBooking, guestName: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount" className="text-xs uppercase font-bold text-muted-foreground">Total Amount ({currencySymbol})</Label>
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
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Select Room</Label>
                      <Select value={newBooking.roomId} onValueChange={handleRoomSelect}>
                        <SelectTrigger className="bg-muted/30 border-muted">
                          <SelectValue placeholder="Choose unit" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-muted">
                          {rooms?.map(room => (
                            <SelectItem key={room.id} value={room.id}>
                              Room {room.num} ({room.type})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Status</Label>
                      <Select value={newBooking.status} onValueChange={(val) => setNewBooking({...newBooking, status: val})}>
                        <SelectTrigger className="bg-muted/30 border-muted">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-muted">
                          <SelectItem value="Confirmed">Confirmed</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Waitlist">Waitlist</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="checkIn" className="text-xs uppercase font-bold text-muted-foreground">Check-in</Label>
                      <Input 
                        id="checkIn" 
                        type="date" 
                        value={newBooking.checkInDate || ""}
                        onChange={(e) => setNewBooking({...newBooking, checkInDate: e.target.value})}
                        className="bg-muted/30 border-muted"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="checkOut" className="text-xs uppercase font-bold text-muted-foreground">Check-out</Label>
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
                  <Button variant="ghost" onClick={() => setIsNewBookingOpen(false)}>Cancel</Button>
                  <Button className="bg-primary px-8" onClick={handleCreateBooking}>Confirm Booking</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto no-scrollbar space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search guest, room or ID..." 
                className="pl-12 bg-card/30 border-muted rounded-full focus-visible:ring-primary/50"
              />
            </div>
            <Button variant="outline" className="gap-2 bg-card/30 border-muted rounded-full text-xs">
              <Calendar className="w-4 h-4" /> Filter by Date
            </Button>
          </div>

          <Card className="rounded-2xl border-muted bg-card/30 overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pl-8 text-muted-foreground">Guest Profile</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Unit</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Duration</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Revenue</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Status</TableHead>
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
                  ) : reservations && reservations.length > 0 ? (
                    reservations.map((res: any) => (
                      <TableRow key={res.id} className="border-muted hover:bg-muted/10 transition-colors group">
                        <TableCell className="py-5 pl-8">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-foreground">{res.guestName}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">{res.id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-foreground">Room {res.roomNumber || 'N/A'}</span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{res.roomType}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-foreground font-medium">{formatDate(res.checkInDate)}</span>
                            <span className="text-[10px] text-muted-foreground">to {formatDate(res.checkOutDate)}</span>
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
                              res.status === 'Confirmed' && "bg-primary/20 text-primary",
                              res.status === 'In Progress' && "bg-accent/20 text-accent",
                              res.status === 'Arrived' && "bg-chart-2/20 text-chart-2",
                              res.status === 'Completed' && "bg-muted text-muted-foreground",
                            )}
                          >
                            {res.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 pr-8 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                        <p className="text-sm">No reservations recorded for this property.</p>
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
