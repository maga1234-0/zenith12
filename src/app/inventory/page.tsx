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
  Map as MapIcon,
  Settings2,
  Plus,
  CalendarCheck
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

const roomStatusStyles = {
  available: "bg-primary/20 text-primary border-primary/30",
  occupied: "bg-accent/20 text-accent border-accent/30",
  dirty: "bg-destructive/20 text-destructive border-destructive/30",
  maintenance: "bg-muted text-muted-foreground border-border",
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

const initialInventory: Room[] = [
  { id: '101', num: '101', type: 'Suite', status: 'occupied', floor: 1, price: 250 },
  { id: '102', num: '102', type: 'Suite', status: 'available', floor: 1, price: 250 },
  { id: '103', num: '103', type: 'Deluxe', status: 'dirty', floor: 1, price: 180 },
  { id: '104', num: '104', type: 'Deluxe', status: 'available', floor: 1, price: 180 },
  { id: '201', num: '201', type: 'Standard', status: 'maintenance', floor: 2, price: 120 },
  { id: '202', num: '202', type: 'Standard', status: 'occupied', floor: 2, price: 120 },
  { id: '203', num: '203', type: 'Standard', status: 'available', floor: 2, price: 120 },
  { id: '204', num: '204', type: 'Standard', status: 'available', floor: 2, price: 120 },
];

export default function InventoryPage() {
  const [rooms, setRooms] = useState<Room[]>(initialInventory);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { currencySymbol } = useSettings();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newRoom, setNewRoom] = useState<Partial<Room>>({
    num: '',
    type: 'Standard',
    status: 'available',
    floor: 1,
    price: undefined
  });

  const { toast } = useToast();

  const filteredRooms = useMemo(() => {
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

  const handleSaveRoom = () => {
    if (!editingRoom) return;

    setRooms(prev => prev.map(r => r.id === editingRoom.id ? editingRoom : r));
    setIsEditDialogOpen(false);
    setEditingRoom(null);

    toast({
      title: "Room Updated",
      description: `Room ${editingRoom.num} has been successfully updated.`,
    });
  };

  const handleBookRoom = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room || room.status !== 'available') return;

    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: 'occupied' } : r));
    
    toast({
      title: "Room Booked",
      description: `Room ${room.num} has been successfully booked and is now occupied.`,
    });

    if (isEditDialogOpen) {
      setIsEditDialogOpen(false);
    }
  };

  const handleAddRoom = () => {
    if (!newRoom.num) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please provide a room number.",
      });
      return;
    }

    const roomToAdd: Room = {
      id: Math.random().toString(36).substr(2, 9),
      num: newRoom.num,
      type: newRoom.type || 'Standard',
      status: (newRoom.status as RoomStatus) || 'available',
      floor: Number(newRoom.floor) || 1,
      price: Number(newRoom.price) || 0
    };

    setRooms(prev => [...prev, roomToAdd]);
    setIsAddDialogOpen(false);
    setNewRoom({ num: '', type: 'Standard', status: 'available', floor: 1, price: undefined });

    toast({
      title: "Room Added",
      description: `Room ${roomToAdd.num} has been added to the inventory.`,
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Room Inventory</h1>
            <Badge variant="secondary" className="ml-2">{rooms.length} Total Rooms</Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Find room..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-muted/50 border-muted rounded-full pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4" /> Add Unit
            </Button>
            <Button variant="outline" size="sm" className="gap-2"><MapIcon className="w-4 h-4" /> Floor View</Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="flex gap-6 p-4 bg-card border border-muted rounded-xl justify-center shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-primary" /> Available</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-accent" /> Occupied</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-destructive" /> Dirty</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-muted" /> Maintenance</div>
          </div>

          {floors.length === 0 && searchQuery && (
            <div className="py-20 text-center">
              <p className="text-muted-foreground">No rooms match your search query.</p>
              <Button variant="link" onClick={() => setSearchQuery("")}>Clear search</Button>
            </div>
          )}

          {floors.map(floor => (
            <section key={floor} className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-headline font-bold uppercase tracking-widest text-muted-foreground">Floor {floor}</h2>
                <div className="h-[1px] flex-1 bg-muted" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredRooms.filter(r => r.floor === floor).map(room => (
                  <Card 
                    key={room.id} 
                    onClick={() => handleEditClick(room)}
                    className={cn(
                      "transition-all cursor-pointer hover:scale-105 hover:shadow-lg border-2 relative group",
                      roomStatusStyles[room.status]
                    )}
                  >
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings2 className="w-3 h-3 text-muted-foreground" />
                    </div>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-2xl font-headline font-bold">{room.num}</span>
                        {room.status === 'dirty' && <Droplets className="w-4 h-4 animate-pulse" />}
                        {room.status === 'maintenance' && <Wrench className="w-4 h-4" />}
                        {room.status === 'available' && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase font-bold tracking-tighter opacity-70">{room.type}</p>
                        <p className="text-[10px] uppercase tracking-widest opacity-90">{room.status}</p>
                        <div className="flex items-center gap-1 text-sm font-bold mt-2">
                          <span className="text-xs font-medium">{currencySymbol}</span>
                          <span>{room.price}</span>
                          <span className="text-[10px] font-normal opacity-60">/ night</span>
                        </div>
                      </div>
                      {room.status === 'available' && (
                        <Button 
                          size="sm" 
                          className="w-full mt-2 bg-primary hover:bg-primary/90 text-[10px] h-8 gap-2 font-bold uppercase tracking-wider"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookRoom(room.id);
                          }}
                        >
                          <CalendarCheck className="w-3 h-3" />
                          Book Unit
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

      {/* Edit Room Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold">Edit Room {editingRoom?.num}</DialogTitle>
            <DialogDescription>
              Update room status, configuration, and pricing.
            </DialogDescription>
          </DialogHeader>
          {editingRoom && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-type" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Room Type</Label>
                <Input 
                  id="edit-type" 
                  value={editingRoom.type} 
                  onChange={(e) => setEditingRoom({...editingRoom, type: e.target.value})}
                  className="bg-muted/30 border-muted"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-price" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price per Night ({currencySymbol})</Label>
                <Input 
                  id="edit-price" 
                  type="number"
                  value={editingRoom.price} 
                  onChange={(e) => setEditingRoom({...editingRoom, price: parseInt(e.target.value) || 0})}
                  className="bg-muted/30 border-muted"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-status" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Current Status</Label>
                <Select 
                  value={editingRoom.status} 
                  onValueChange={(val: RoomStatus) => setEditingRoom({...editingRoom, status: val})}
                >
                  <SelectTrigger className="bg-muted/30 border-muted">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-muted">
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="dirty">Dirty</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            {editingRoom?.status === 'available' && (
              <Button 
                variant="outline" 
                className="bg-primary/10 border-primary text-primary hover:bg-primary/20 gap-2"
                onClick={() => handleBookRoom(editingRoom.id)}
              >
                <CalendarCheck className="w-4 h-4" />
                Quick Book
              </Button>
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveRoom} className="bg-primary">Save Changes</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Room Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold">Add New Unit</DialogTitle>
            <DialogDescription>
              Create a new room entry in the establishment inventory.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="add-num" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Room Number</Label>
              <Input 
                id="add-num" 
                placeholder="e.g. 301"
                value={newRoom.num} 
                onChange={(e) => setNewRoom({...newRoom, num: e.target.value})}
                className="bg-muted/30 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="add-floor" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Floor</Label>
              <Input 
                id="add-floor" 
                type="number"
                value={newRoom.floor} 
                onChange={(e) => setNewRoom({...newRoom, floor: parseInt(e.target.value)})}
                className="bg-muted/30 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="add-type" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Room Type</Label>
              <Select 
                value={newRoom.type} 
                onValueChange={(val) => setNewRoom({...newRoom, type: val})}
              >
                <SelectTrigger className="bg-muted/30 border-muted">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted">
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Deluxe">Deluxe</SelectItem>
                  <SelectItem value="Suite">Suite</SelectItem>
                  <SelectItem value="Executive">Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="add-price" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Base Price per Night ({currencySymbol})</Label>
              <Input 
                id="add-price" 
                type="number"
                placeholder="0"
                value={newRoom.price === undefined ? '' : newRoom.price} 
                onChange={(e) => {
                  const val = e.target.value;
                  setNewRoom({...newRoom, price: val === '' ? undefined : parseInt(val)})
                }}
                className="bg-muted/30 border-muted"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="add-status" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Initial Status</Label>
              <Select 
                value={newRoom.status} 
                onValueChange={(val: RoomStatus) => setNewRoom({...newRoom, status: val})}
              >
                <SelectTrigger className="bg-muted/30 border-muted">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted">
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="dirty">Dirty</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddRoom} className="bg-primary">Add Room</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
