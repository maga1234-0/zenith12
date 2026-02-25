"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus, Filter, Calendar as CalendarIcon, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const rooms = [
  { id: '101', type: 'Suite', label: '101' },
  { id: '102', type: 'Suite', label: '102' },
  { id: '103', type: 'Deluxe', label: '103' },
  { id: '104', type: 'Deluxe', label: '104' },
  { id: '201', type: 'Standard', label: '201' },
  { id: '202', type: 'Standard', label: '202' },
  { id: '203', type: 'Standard', label: '203' },
];

const bookings = [
  { id: 1, roomId: '101', guest: 'John Doe', start: 2, duration: 4, status: 'confirmed' },
  { id: 2, roomId: '103', guest: 'Alice Smith', start: 0, duration: 3, status: 'checked_in' },
  { id: 3, roomId: '104', guest: 'Bob Wilson', start: 5, duration: 2, status: 'pending' },
  { id: 4, roomId: '202', guest: 'Clara Oswald', start: 1, duration: 8, status: 'confirmed' },
];

const days = Array.from({ length: 14 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  return {
    num: date.getDate(),
    name: date.toLocaleDateString('en-US', { weekday: 'short' }),
    isToday: i === 0,
  };
});

export default function ReservationsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-headline font-bold">Booking Grid</h1>
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="w-4 h-4" /></Button>
              <div className="px-3 text-sm font-medium">May 2024</div>
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="w-4 h-4" /> Filter
            </Button>
            <Button size="sm" className="gap-2 bg-primary">
              <Plus className="w-4 h-4" /> New Booking
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-x-auto no-scrollbar">
          <div className="min-w-[1200px] bg-card border border-muted rounded-xl overflow-hidden shadow-2xl">
            {/* Calendar Header */}
            <div className="calendar-grid bg-muted/30 border-b">
              <div className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-widest border-r">Rooms</div>
              {days.map((day, i) => (
                <div key={i} className={cn(
                  "p-4 text-center border-r last:border-0",
                  day.isToday && "bg-primary/10"
                )}>
                  <p className="text-[10px] text-muted-foreground uppercase">{day.name}</p>
                  <p className={cn("text-lg font-headline font-bold", day.isToday && "text-primary")}>{day.num}</p>
                </div>
              ))}
            </div>

            {/* Room Rows */}
            <div className="flex flex-col">
              {rooms.map((room) => (
                <div key={room.id} className="calendar-grid border-b last:border-0 group">
                  <div className="p-4 border-r flex items-center justify-between group-hover:bg-muted/10 transition-colors">
                    <div>
                      <p className="text-sm font-bold font-headline">{room.label}</p>
                      <p className="text-[10px] text-muted-foreground">{room.type}</p>
                    </div>
                    <Badge variant="outline" className="text-[8px] h-4 px-1 opacity-0 group-hover:opacity-100 transition-opacity">Select</Badge>
                  </div>
                  
                  <div className="relative col-span-14 h-16 bg-muted/5">
                    {/* Grid Lines */}
                    <div className="absolute inset-0 grid grid-cols-14 pointer-events-none">
                      {days.map((_, i) => (
                        <div key={i} className="border-r last:border-0 h-full border-muted/20" />
                      ))}
                    </div>

                    {/* Bookings */}
                    {bookings.filter(b => b.roomId === room.id).map(booking => (
                      <TooltipProvider key={booking.id}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className={cn(
                                "absolute top-2 bottom-2 rounded-lg p-2 text-xs font-medium cursor-pointer shadow-sm border flex items-center overflow-hidden whitespace-nowrap",
                                booking.status === 'confirmed' ? "bg-primary/20 border-primary/30 text-primary" : 
                                booking.status === 'checked_in' ? "bg-accent/20 border-accent/30 text-accent" : 
                                "bg-muted border-border text-muted-foreground"
                              )}
                              style={{
                                left: `${(booking.start / 14) * 100}%`,
                                width: `${(booking.duration / 14) * 100}%`,
                                marginLeft: '4px',
                                marginRight: '4px',
                                width: `calc(${(booking.duration / 14) * 100}% - 8px)`
                              }}
                            >
                              <span className="truncate">{booking.guest}</span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-popover border-border p-3 shadow-2xl">
                            <div className="space-y-1">
                              <p className="font-bold">{booking.guest}</p>
                              <p className="text-[10px] text-muted-foreground">Standard Check-in: 14:00</p>
                              <p className="text-[10px] text-muted-foreground">Room: {room.label} ({room.type})</p>
                              <Badge variant="secondary" className="mt-2 text-[9px] capitalize">{booking.status.replace('_', ' ')}</Badge>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
