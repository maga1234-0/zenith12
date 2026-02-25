"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Bell, UserCircle, Check, Info, AlertTriangle, ShieldAlert } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const chartData = [
  { name: "Mon", rev: 4500, occ: 80 },
  { name: "Tue", rev: 3800, occ: 72 },
  { name: "Wed", rev: 5100, occ: 85 },
  { name: "Thu", rev: 4200, occ: 78 },
  { name: "Fri", rev: 6800, occ: 95 },
  { name: "Sat", rev: 7500, occ: 98 },
  { name: "Sun", rev: 5900, occ: 90 },
];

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
  },
  {
    id: "alt-3",
    title: "Security Warning",
    message: "Multiple failed login attempts from IP 45.122.9.231.",
    type: "system_error",
    severity: "warning",
    time: "1h ago",
    read: true,
  }
];

export default function Dashboard() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const unreadCount = alerts.filter(a => !a.read).length;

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

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4 w-1/3">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Search reservations, guests..." 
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
                  {alerts.length > 0 ? (
                    alerts.map((alert) => (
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
                        {!alert.read && (
                          <div className="mt-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center space-y-2">
                      <Check className="w-8 h-8 text-muted-foreground mx-auto" />
                      <p className="text-sm font-medium">All caught up!</p>
                      <p className="text-xs text-muted-foreground">No new operational alerts.</p>
                    </div>
                  )}
                </div>
                <div className="p-2 border-t text-center">
                  <Link href="/activity" className="w-full">
                    <Button variant="ghost" size="sm" className="w-full text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-primary">
                      View All Activity
                    </Button>
                  </Link>
                </div>
              </PopoverContent>
            </Popover>

            <div className="h-8 w-[1px] bg-muted mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold">Admin User</p>
                <p className="text-[10px] text-muted-foreground">General Manager</p>
              </div>
              <UserCircle className="w-8 h-8 text-muted-foreground" />
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-headline font-bold text-foreground">Operational Overview</h2>
              <p className="text-muted-foreground mt-1">Welcome back. Here is what's happening today at Zenith Stay.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-card/50">Daily Report</Button>
              <Button variant="outline" size="sm" className="bg-card/50">Export XLS</Button>
            </div>
          </div>

          <StatsGrid />

          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
            {/* Main Chart */}
            <Card className="lg:col-span-2 bg-card/30 border-muted">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Revenue & Performance</CardTitle>
                  <p className="text-xs text-muted-foreground">Weekly analytics for room revenue (EUR)</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="text-xs h-7 px-2">Revenue</Button>
                  <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-muted-foreground">Occupancy</Button>
                </div>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="name" 
                      stroke="#888888" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="#888888" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `€${value}`}
                    />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                      content={({active, payload}) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-popover border border-border p-3 rounded-lg shadow-xl">
                              <p className="text-xs font-bold mb-1">{payload[0].payload.name}</p>
                              <p className="text-sm text-primary">Revenue: €{payload[0].value}</p>
                              <p className="text-[10px] text-muted-foreground">Occupancy: {payload[0].payload.occ}%</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar 
                      dataKey="rev" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]} 
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <RecentActivity />
          </div>

          {/* Room Status Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl text-primary font-headline font-bold text-xl">14</div>
                <div>
                  <p className="text-xs font-medium text-primary">Arrivals</p>
                  <p className="text-[10px] text-muted-foreground">Expecting today</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-accent/20 rounded-xl text-accent font-headline font-bold text-xl">08</div>
                <div>
                  <p className="text-xs font-medium text-accent">Departures</p>
                  <p className="text-[10px] text-muted-foreground">Remaining today</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-destructive/20 rounded-xl text-destructive font-headline font-bold text-xl">03</div>
                <div>
                  <p className="text-xs font-medium text-destructive">Dirty Rooms</p>
                  <p className="text-[10px] text-muted-foreground">Urgent priority</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-border">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-muted rounded-xl text-foreground font-headline font-bold text-xl">42</div>
                <div>
                  <p className="text-xs font-medium">In-House</p>
                  <p className="text-[10px] text-muted-foreground">Current guests</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
