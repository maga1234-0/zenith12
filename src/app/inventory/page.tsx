"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bed, CheckCircle2, AlertCircle, Droplets, Wrench, Search, Map as MapIcon } from "lucide-react";

const roomStatusStyles = {
  available: "bg-primary/20 text-primary border-primary/30",
  occupied: "bg-accent/20 text-accent border-accent/30",
  dirty: "bg-destructive/20 text-destructive border-destructive/30",
  maintenance: "bg-muted text-muted-foreground border-border",
};

const inventory = [
  { id: '101', num: '101', type: 'Suite', status: 'occupied', floor: 1 },
  { id: '102', num: '102', type: 'Suite', status: 'available', floor: 1 },
  { id: '103', num: '103', type: 'Deluxe', status: 'dirty', floor: 1 },
  { id: '104', num: '104', type: 'Deluxe', status: 'available', floor: 1 },
  { id: '201', num: '201', type: 'Standard', status: 'maintenance', floor: 2 },
  { id: '202', num: '202', type: 'Standard', status: 'occupied', floor: 2 },
  { id: '203', num: '203', type: 'Standard', status: 'available', floor: 2 },
  { id: '204', num: '204', type: 'Standard', status: 'available', floor: 2 },
];

export default function InventoryPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Room Inventory</h1>
            <Badge variant="secondary" className="ml-2">128 Total Rooms</Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Find room..." 
                className="bg-muted/50 border-muted rounded-full pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-2"><MapIcon className="w-4 h-4" /> Floor View</Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          {/* Legend */}
          <div className="flex gap-6 p-4 bg-card border border-muted rounded-xl justify-center shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-primary" /> Available</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-accent" /> Occupied</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-destructive" /> Dirty</div>
            <div className="flex items-center gap-2 text-xs font-medium"><div className="w-3 h-3 rounded-full bg-muted" /> Maintenance</div>
          </div>

          {[1, 2].map(floor => (
            <section key={floor} className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-headline font-bold uppercase tracking-widest text-muted-foreground">Floor {floor}</h2>
                <div className="h-[1px] flex-1 bg-muted" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {inventory.filter(r => r.floor === floor).map(room => (
                  <Card 
                    key={room.id} 
                    className={cn(
                      "transition-all cursor-pointer hover:scale-105 hover:shadow-lg border-2",
                      roomStatusStyles[room.status as keyof typeof roomStatusStyles]
                    )}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-2xl font-headline font-bold">{room.num}</span>
                        {room.status === 'dirty' && <Droplets className="w-4 h-4 animate-pulse" />}
                        {room.status === 'maintenance' && <Wrench className="w-4 h-4" />}
                        {room.status === 'available' && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold tracking-tighter opacity-70">{room.type}</p>
                        <p className="text-[10px] uppercase tracking-widest mt-1 opacity-90">{room.status}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
