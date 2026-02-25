"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Filter, 
  Search,
  MoreVertical,
  User,
  Clock,
  BedDouble,
  ArrowUpRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import Link from "next/link";

// Synchronized with inventory data
const rooms = [
  { id: '101', type: 'Suite', label: '101', floor: 1, status: 'occupied' },
  { id: '102', type: 'Suite', label: '102', floor: 1, status: 'available' },
  { id: '103', type: 'Deluxe', label: '103', floor: 1, status: 'dirty' },
  { id: '104', type: 'Deluxe', label: '104', floor: 1, status: 'available' },
  { id: '201', type: 'Standard', label: '201', floor: 2, status: 'maintenance' },
  { id: '202', type: 'Standard', label: '202', floor: 2, status: 'occupied' },
  { id: '203', type: 'Standard', label: '203', floor: 2, status: 'available' },
  { id: '204', type: 'Standard', label: '204', floor: 2, status: 'available' },
];

const bookings = [
  { id: 1, roomId: '101', guest: 'Jean-Pierre Raffarin', start: 0, duration: 4, status: 'checked_in' },
  { id: 2, roomId: '102', guest: 'Upcoming Arrival', start: 5, duration: 3, status: 'confirmed' },
  { id: 3, roomId: '202', guest: 'Clara Oswald', start: 1, duration: 8, status: 'checked_in' },
  { id: 4, roomId: '104', guest: 'David Guetta', start: 6, duration: 4, status: 'pending' },
  { id: 5, roomId: '203', guest: 'Sophie Marceau', start: 2, duration: 2, status: 'confirmed' },
];

const days = Array.from({ length: 14 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  return {
    num: date.getDate(),
    name: date.toLocaleDateString('en-US', { weekday: 'short' }),
    isToday: i === 0,
    fullDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  };
});

const statusConfig = {
  confirmed: "bg-primary/20 border-primary/40 text-primary-foreground hover:bg-primary/30",
  checked_in: "bg-accent/20 border-accent/40 text-accent hover:bg-accent/30",
  pending: "bg-muted border-border text-muted-foreground hover:bg-muted/80",
};

export default function ReservationsPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Professional PMS Header */}
        <header className="h-24 border-b bg-card/40 backdrop-blur-xl px-10 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-[10px] font-bold border-primary/50 text-primary px-2">LIVE OPERATIONS</Badge>
                <h1 className="text-2xl font-headline font-bold tracking-tight">Reservation Engine</h1>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Zenith Grand Paris • Floor Plan View</p>
            </div>
            
            <div className="h-10 w-[1px] bg-border/50 hidden lg:block" />

            <div className="hidden lg:flex items-center gap-4 bg-muted/20 p-1.5 rounded-2xl border border-muted shadow-inner">
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-xl"><ChevronLeft className="w-4 h-4" /></Button>
              <div className="flex flex-col items-center px-4">
                <span className="text-xs font-bold whitespace-nowrap">May 20 - June 03</span>
                <span className="text-[9px] text-muted-foreground uppercase font-medium">14 Day Cycle</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-xl"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/inventory">
              <Button variant="outline" size="sm" className="gap-2 rounded-xl border-muted text-xs h-10 hover:bg-primary/5 hover:text-primary transition-all">
                <BedDouble className="w-4 h-4" /> Manage Units
              </Button>
            </Link>
            <div className="relative hidden xl:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Search global bookings..." 
                className="bg-muted/30 border-muted rounded-xl pl-10 pr-4 py-2 text-xs w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <Button size="sm" className="gap-2 bg-primary rounded-xl px-6 h-10 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
              <Plus className="w-4 h-4" /> Create Reservation
            </Button>
          </div>
        </header>

        {/* Real-time Metrics Bar */}
        <div className="px-10 py-3 bg-muted/5 border-b flex items-center gap-8 text-[10px] uppercase font-bold tracking-[0.15em] text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-sm shadow-primary/50" /> 
            <span className="text-foreground/80">Confirmed</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-sm shadow-accent/50" /> 
            <span className="text-foreground/80">In-House</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground shadow-sm shadow-muted-foreground/50" /> 
            <span className="text-foreground/80">Pending</span>
          </div>
          
          <div className="ml-auto flex items-center gap-8">
            <span className="flex items-center gap-2">Occupancy <span className="text-primary text-xs font-black">84.2%</span></span>
            <span className="flex items-center gap-2">RevPAR <span className="text-accent text-xs font-black">€119.98</span></span>
            <div className="flex items-center gap-1 text-primary cursor-pointer hover:underline">
              View Analytics <ArrowUpRight className="w-3 h-3" />
            </div>
          </div>
        </div>

        {/* PMS Gantt Grid */}
        <div className="flex-1 overflow-auto no-scrollbar p-10 bg-muted/10">
          <div className="min-w-[1500px] border border-muted rounded-[2rem] overflow-hidden bg-card/50 shadow-2xl backdrop-blur-sm">
            {/* Timeline Header */}
            <div className="calendar-grid bg-muted/30 border-b">
              <div className="p-8 text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] border-r border-muted/50 flex flex-col items-center justify-center bg-card/50">
                <span className="mb-1">Room</span>
                <span className="opacity-50 font-medium">Inventory</span>
              </div>
              {days.map((day, i) => (
                <div key={i} className={cn(
                  "py-6 flex flex-col items-center justify-center border-r border-muted/50 last:border-0 transition-colors",
                  day.isToday && "bg-primary/10"
                )}>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{day.name}</p>
                  <p className={cn(
                    "text-2xl font-headline font-black mt-1.5",
                    day.isToday ? "text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : "text-foreground/60"
                  )}>{day.num}</p>
                  <p className="text-[8px] opacity-40 font-bold mt-1 uppercase tracking-tighter">{day.fullDate}</p>
                </div>
              ))}
            </div>

            {/* Room Timeline Rows */}
            <div className="flex flex-col">
              {rooms.map((room) => (
                <div key={room.id} className="calendar-grid border-b border-muted/30 last:border-0 group min-h-[90px]">
                  {/* Unit Identification Cell */}
                  <div className="p-4 border-r border-muted/50 flex flex-col items-center justify-center group-hover:bg-muted/30 transition-all cursor-pointer bg-card/30">
                    <span className="text-xl font-black font-headline tracking-tighter">{room.label}</span>
                    <Badge variant="secondary" className="text-[8px] h-4 px-1.5 mt-2 uppercase tracking-widest opacity-70 group-hover:opacity-100 font-black">
                      {room.type}
                    </Badge>
                  </div>
                  
                  {/* Interactive Grid Area */}
                  <div className="relative col-span-14 h-full bg-transparent group-hover:bg-muted/5 transition-colors">
                    {/* Vertical Timeline Markers */}
                    <div className="absolute inset-0 grid grid-cols-14 pointer-events-none">
                      {days.map((day, i) => (
                        <div key={i} className={cn(
                          "border-r last:border-0 h-full border-muted/10",
                          day.isToday && "bg-primary/[0.02]"
                        )} />
                      ))}
                    </div>

                    {/* Active Bookings Layer */}
                    {bookings.filter(b => b.roomId === room.id).map(booking => (
                      <TooltipProvider key={booking.id} delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className={cn(
                                "absolute top-4 bottom-4 rounded-2xl p-4 text-xs font-bold cursor-pointer transition-all border flex flex-col justify-center overflow-hidden shadow-xl hover:z-20 hover:scale-[1.01] active:scale-95 group/booking",
                                statusConfig[booking.status as keyof typeof statusConfig]
                              )}
                              style={{
                                left: `${(booking.start / 14) * 100}%`,
                                width: `calc(${(booking.duration / 14) * 100}% - 16px)`,
                                marginLeft: '8px'
                              }}
                            >
                              <div className="flex items-center gap-2 mb-1.5">
                                <User className="w-3.5 h-3.5 opacity-60 group-hover/booking:opacity-100 transition-opacity" />
                                <span className="truncate tracking-tight">{booking.guest}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[9px] opacity-60 uppercase tracking-widest font-black">
                                <Clock className="w-3 h-3" />
                                {booking.duration} Nights
                              </div>
                              
                              {/* Visual Progress Indicator (only for Checked In) */}
                              {booking.status === 'checked_in' && (
                                <div className="absolute bottom-0 left-0 h-1 bg-accent/40 w-2/3" />
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="bg-popover border-muted p-8 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] min-w-[360px] rounded-[2rem] border-2">
                            <div className="space-y-6">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge className="bg-primary/20 text-primary text-[8px] uppercase font-black border-primary/20">Active Folio</Badge>
                                    <span className="text-[10px] text-muted-foreground font-bold">#RSV-99201</span>
                                  </div>
                                  <p className="text-2xl font-headline font-black tracking-tight">{booking.guest}</p>
                                  <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 mt-1">
                                    <User className="w-3 h-3" /> Platinum Member • 12 Prior Stays
                                  </p>
                                </div>
                                <Button variant="ghost" size="icon" className="h-10 w-10 -mr-2 rounded-full hover:bg-muted"><MoreVertical className="w-5 h-5" /></Button>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-2xl border border-muted/50">
                                <div className="space-y-1">
                                  <p className="text-[9px] uppercase font-black text-muted-foreground tracking-widest">Arrival</p>
                                  <p className="text-sm font-black">May 20, 14:30</p>
                                  <p className="text-[10px] opacity-50">Local Time</p>
                                </div>
                                <div className="space-y-1 border-l border-muted pl-4">
                                  <p className="text-[9px] uppercase font-black text-muted-foreground tracking-widest">Departure</p>
                                  <p className="text-sm font-black">May 24, 11:00</p>
                                  <p className="text-[10px] opacity-50">Late Checkout Requested</p>
                                </div>
                              </div>

                              <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                                <p className="text-[9px] uppercase font-black text-accent mb-2">Service Note</p>
                                <p className="text-xs italic text-accent-foreground/80 leading-relaxed">"Guest prefers high floor and sparkling water on arrival. Allergic to down feathers."</p>
                              </div>

                              <div className="flex items-center justify-between pt-6 border-t border-muted">
                                <div className="flex flex-col">
                                  <span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.15em]">Estimated Value</span>
                                  <span className="text-xl font-headline font-black text-primary">€1,420.00</span>
                                </div>
                                <div className="flex gap-3">
                                  <Button variant="ghost" size="sm" className="h-10 text-[10px] font-black rounded-full px-5 uppercase tracking-widest hover:bg-muted">Edit</Button>
                                  <Button size="sm" className="h-10 text-[10px] font-black rounded-full px-6 uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">Open Folio</Button>
                                </div>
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
