"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Filter, 
  Calendar as CalendarIcon, 
  Search,
  MoreVertical,
  User,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const rooms = [
  { id: '101', type: 'Suite', label: '101', floor: 1 },
  { id: '102', type: 'Suite', label: '102', floor: 1 },
  { id: '103', type: 'Deluxe', label: '103', floor: 1 },
  { id: '104', type: 'Deluxe', label: '104', floor: 1 },
  { id: '201', type: 'Standard', label: '201', floor: 2 },
  { id: '202', type: 'Standard', label: '202', floor: 2 },
  { id: '203', type: 'Standard', label: '203', floor: 2 },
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
    fullDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };
});

const statusConfig = {
  confirmed: "bg-primary/20 border-primary/40 text-primary-foreground",
  checked_in: "bg-accent/20 border-accent/40 text-accent",
  pending: "bg-muted border-border text-muted-foreground",
};

export default function ReservationsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Modern Header */}
        <header className="h-20 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-8">
            <div>
              <h1 className="text-xl font-headline font-bold">Booking Grid</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">May 2024 • 14 Day View</p>
            </div>
            
            <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-xl border border-muted">
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted"><ChevronLeft className="w-4 h-4" /></Button>
              <div className="px-4 text-xs font-bold tracking-tight">20 May - 03 June</div>
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input 
                placeholder="Find booking..." 
                className="bg-muted/30 border-muted rounded-full pl-9 pr-4 py-2 text-xs w-48 focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-2 rounded-full border-muted text-xs h-9">
              <Filter className="w-3.5 h-3.5" /> Filters
            </Button>
            <Button size="sm" className="gap-2 bg-primary rounded-full px-6 h-9 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> New Booking
            </Button>
          </div>
        </header>

        {/* Legend */}
        <div className="px-8 py-3 bg-muted/10 border-b flex items-center gap-6 text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" /> Confirmed
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent" /> In-House
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-muted-foreground" /> Pending
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span>Occupancy: <span className="text-foreground">84%</span></span>
            <span>RevPAR: <span className="text-foreground">€142</span></span>
          </div>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-auto no-scrollbar p-8">
          <div className="min-w-[1400px] border border-muted rounded-2xl overflow-hidden bg-card shadow-2xl">
            {/* Calendar Header Row */}
            <div className="calendar-grid bg-muted/20 border-b">
              <div className="p-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] border-r flex items-center justify-center">
                Units
              </div>
              {days.map((day, i) => (
                <div key={i} className={cn(
                  "py-4 flex flex-col items-center justify-center border-r last:border-0",
                  day.isToday && "bg-primary/5"
                )}>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">{day.name}</p>
                  <p className={cn(
                    "text-xl font-headline font-bold mt-1",
                    day.isToday ? "text-primary" : "text-foreground/80"
                  )}>{day.num}</p>
                </div>
              ))}
            </div>

            {/* Room Rows */}
            <div className="flex flex-col">
              {rooms.map((room) => (
                <div key={room.id} className="calendar-grid border-b last:border-0 group min-h-[80px]">
                  {/* Room Label Cell */}
                  <div className="p-4 border-r flex flex-col items-center justify-center group-hover:bg-muted/20 transition-all cursor-pointer">
                    <span className="text-base font-bold font-headline">{room.label}</span>
                    <Badge variant="outline" className="text-[8px] h-4 px-1 mt-1 opacity-70 group-hover:opacity-100 uppercase tracking-tighter">
                      {room.type}
                    </Badge>
                  </div>
                  
                  {/* Grid Content Area */}
                  <div className="relative col-span-14 h-full bg-muted/5 group-hover:bg-muted/10 transition-colors">
                    {/* Grid Vertical Lines */}
                    <div className="absolute inset-0 grid grid-cols-14 pointer-events-none">
                      {days.map((_, i) => (
                        <div key={i} className="border-r last:border-0 h-full border-muted/20" />
                      ))}
                    </div>

                    {/* Bookings Overlay */}
                    {bookings.filter(b => b.roomId === room.id).map(booking => (
                      <TooltipProvider key={booking.id}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className={cn(
                                "absolute top-3 bottom-3 rounded-xl p-3 text-xs font-bold cursor-pointer transition-all border flex flex-col justify-center overflow-hidden shadow-lg hover:z-20 hover:scale-[1.02]",
                                statusConfig[booking.status as keyof typeof statusConfig]
                              )}
                              style={{
                                left: `${(booking.start / 14) * 100}%`,
                                width: `calc(${(booking.duration / 14) * 100}% - 12px)`,
                                marginLeft: '6px'
                              }}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <User className="w-3 h-3 opacity-50" />
                                <span className="truncate">{booking.guest}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[9px] opacity-70 uppercase tracking-tighter">
                                <Clock className="w-2.5 h-2.5" />
                                {booking.duration} Nights
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="bg-popover border-muted p-4 shadow-2xl min-w-[240px] rounded-2xl">
                            <div className="space-y-4">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-lg font-headline font-bold">{booking.guest}</p>
                                  <p className="text-xs text-muted-foreground">Premium Member #4292</p>
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2"><MoreVertical className="w-4 h-4" /></Button>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4 bg-muted/20 p-3 rounded-xl border border-muted/50">
                                <div>
                                  <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Check In</p>
                                  <p className="text-xs font-bold">22 May, 14:00</p>
                                </div>
                                <div>
                                  <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Check Out</p>
                                  <p className="text-xs font-bold">26 May, 11:00</p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t">
                                <Badge className={cn(
                                  "text-[9px] uppercase",
                                  booking.status === 'confirmed' ? "bg-primary" : "bg-accent"
                                )}>
                                  {booking.status.replace('_', ' ')}
                                </Badge>
                                <Button size="sm" variant="outline" className="h-7 text-[10px] font-bold">View Folio</Button>
                              </div>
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
