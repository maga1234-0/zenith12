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
  Settings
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

const reservations = [
  { id: "RES-8821", guest: "Jean-Luc Picard", room: "101", roomType: "Suite", checkIn: "2024-05-24", checkOut: "2024-05-28", amount: 1000, status: "Confirmed" },
  { id: "RES-9932", guest: "Sarah Connor", room: "203", roomType: "Standard", checkIn: "2024-05-25", checkOut: "2024-05-26", amount: 120, status: "In Progress" },
  { id: "RES-1123", guest: "Ellen Ripley", room: "104", roomType: "Deluxe", checkIn: "2024-05-26", checkOut: "2024-06-02", amount: 1260, status: "Arrived" },
  { id: "RES-4451", guest: "Marty McFly", room: "102", roomType: "Suite", checkIn: "2024-05-20", checkOut: "2024-05-21", amount: 250, status: "Completed" },
  { id: "RES-7762", guest: "Leia Organa", room: "201", roomType: "Standard", checkIn: "2024-06-10", checkOut: "2024-06-15", amount: 600, status: "Confirmed" },
];

export default function ReservationsPage() {
  const [mounted, setMounted] = useState(false);
  const { localeCode, currencySymbol } = useSettings();

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (dateStr: string) => {
    if (!mounted) return dateStr;
    return new Date(dateStr).toLocaleDateString(localeCode, { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${amount.toLocaleString()}`;
  };

  return (
    <div className="flex min-h-screen bg-background">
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
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 gap-2">
              <Plus className="w-4 h-4" />
              <span className="font-medium text-sm">New Booking</span>
            </Button>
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
                  {reservations.map((res) => (
                    <TableRow key={res.id} className="border-muted hover:bg-muted/10 transition-colors group">
                      <TableCell className="py-5 pl-8">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-sm text-foreground">{res.guest}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{res.id}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-sm text-foreground">Room {res.room}</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{res.roomType}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-foreground font-medium">{formatDate(res.checkIn)}</span>
                          <span className="text-[10px] text-muted-foreground">to {formatDate(res.checkOut)}</span>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
