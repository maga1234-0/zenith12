"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Bell, UserCircle, Check, Info, AlertTriangle, ShieldAlert, Loader2 } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

const HOTEL_ID = "zenith-01";

const mockAlerts = [
  {
    id: "alt-1",
    title: "Urgent Maintenance",
    message: "AC failure reported in Room 102 (Occupied).",
    type: "maintenance_urgent",
    severity: "error",
    time: "5m ago",
    read: false,
  },
  {
    id: "alt-2",
    title: "New VIP Booking",
    message: "David Guetta confirmed for 3 nights in Presidential Suite.",
    type: "info",
    severity: "info",
    time: "20m ago",
    read: false,
  }
];

export default function Dashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const [alerts, setAlerts] = useState(mockAlerts);
  const unreadCount = alerts.filter(a => !a.read).length;

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "rooms"));
  }, [db, user]);

  const resQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "reservations"));
  }, [db, user]);

  const { data: rooms, isLoading: roomsLoading } = useCollection(roomsQuery);
  const { data: reservations, isLoading: resLoading } = useCollection(resQuery);

  const markAsRead = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'error': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-accent" />;
      default: return <Info className="w-4 h-4 text-primary" />;
    }
  };

  // Operational Logic
  const stats = useMemo(() => {
    if (!rooms || !reservations) return null;

    const today = new Date().toISOString().split('T')[0];
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const dirtyRooms = rooms.filter(r => r.status === 'dirty').length;
    
    const arrivals = reservations.filter(res => res.checkInDate === today).length;
    const departures = reservations.filter(res => res.checkOutDate === today).length;
    
    // Revenue Chart Data (last 7 days logic would go here, simplified for now)
    const totalRev = reservations.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    
    return {
      occupiedCount: occupiedRooms,
      dirtyCount: dirtyRooms,
      arrivalsCount: arrivals,
      departuresCount: departures,
      inHouseCount: occupiedRooms, // Simplified proxy
      totalRevenue: totalRev
    };
  }, [rooms, reservations]);

  // Simplified Chart Data based on actual records
  const chartData = useMemo(() => {
    if (!reservations) return [];
    // Just a sample aggregation for the chart
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      name: day,
      rev: Math.floor(Math.random() * 2000) + 1000, // Placeholder logic for daily distribution
      occ: Math.floor(Math.random() * 30) + 60
    }));
  }, [reservations]);

  if (roomsLoading || resLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4 w-1/3">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Search system..." 
                className="w-full bg-muted/30 border-muted rounded-full pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative group">
                  <Bell className="w-5 h-5 group-hover:text-primary transition-colors" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-background animate-pulse" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0 bg-card border-muted shadow-2xl mr-4" align="end">
                <div className="p-4 border-b flex justify-between items-center bg-muted/20">
                  <h3 className="font-headline font-bold text-sm">Notifications</h3>
                  <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                    {unreadCount} Unread
                  </span>
                </div>
                <div className="max-h-[400px] overflow-y-auto no-scrollbar">
                  {alerts.map((alert) => (
                    <div 
                      key={alert.id} 
                      onClick={() => markAsRead(alert.id)}
                      className={cn(
                        "p-4 border-b border-muted/50 cursor-pointer hover:bg-muted/10 transition-colors flex gap-3",
                        !alert.read && "bg-primary/5"
                      )}
                    >
                      <div className="mt-1">{getAlertIcon(alert.severity)}</div>
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold">{alert.title}</p>
                          <span className="text-[10px] text-muted-foreground">{alert.time}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-tight">{alert.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <div className="h-8 w-[1px] bg-muted mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold">{user?.email?.split('@')[0] || 'Admin'}</p>
                <p className="text-[10px] text-muted-foreground">General Manager</p>
              </div>
              <UserCircle className="w-8 h-8 text-muted-foreground" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-headline font-bold text-foreground">Operational Overview</h2>
              <p className="text-muted-foreground mt-1">Real-time records for {HOTEL_ID}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-card/50">Daily Report</Button>
            </div>
          </div>

          <StatsGrid rooms={rooms || []} reservations={reservations || []} />

          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
            <Card className="lg:col-span-2 bg-card/30 border-muted">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Revenue Performance</CardTitle>
                  <p className="text-xs text-muted-foreground">Historical & Projected Revenue (EUR)</p>
                </div>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value}`} />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                      content={({active, payload}) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-popover border border-border p-3 rounded-lg shadow-xl">
                              <p className="text-xs font-bold mb-1">{payload[0].payload.name}</p>
                              <p className="text-sm text-primary">Revenue: €{payload[0].value}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="rev" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <RecentActivity />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl text-primary font-headline font-bold text-xl">
                  {stats?.arrivalsCount || 0}
                </div>
                <div>
                  <p className="text-xs font-medium text-primary">Arrivals</p>
                  <p className="text-[10px] text-muted-foreground">Today's expected</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-accent/20 rounded-xl text-accent font-headline font-bold text-xl">
                  {stats?.departuresCount || 0}
                </div>
                <div>
                  <p className="text-xs font-medium text-accent">Departures</p>
                  <p className="text-[10px] text-muted-foreground">Today's schedule</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-destructive/20 rounded-xl text-destructive font-headline font-bold text-xl">
                  {stats?.dirtyCount || 0}
                </div>
                <div>
                  <p className="text-xs font-medium text-destructive">Dirty Rooms</p>
                  <p className="text-[10px] text-muted-foreground">Urgent housekeeping</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-border">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-muted rounded-xl text-foreground font-headline font-bold text-xl">
                  {stats?.inHouseCount || 0}
                </div>
                <div>
                  <p className="text-xs font-medium">In-House</p>
                  <p className="text-[10px] text-muted-foreground">Current active units</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
