"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Plus, 
  PanelLeft,
  Building2,
  MoreHorizontal,
  Calendar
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

const reservations = [
  { id: "RES-8821", guest: "Jean-Luc Picard", room: "101", roomType: "Suite", checkIn: "2024-05-24", checkOut: "2024-05-28", price: "€1,000.00", status: "Confirmé" },
  { id: "RES-9932", guest: "Sarah Connor", room: "203", roomType: "Standard", checkIn: "2024-05-25", checkOut: "2024-05-26", price: "€120.00", status: "En cours" },
  { id: "RES-1123", guest: "Ellen Ripley", room: "104", roomType: "Deluxe", checkIn: "2024-05-26", checkOut: "2024-06-02", price: "€1,260.00", status: "Arrivée" },
  { id: "RES-4451", guest: "Marty McFly", room: "102", roomType: "Suite", checkIn: "2024-05-20", checkOut: "2024-05-21", price: "€250.00", status: "Terminé" },
  { id: "RES-7762", guest: "Leia Organa", room: "201", roomType: "Standard", checkIn: "2024-06-10", checkOut: "2024-06-15", price: "€600.00", status: "Confirmé" },
];

export default function ReservationsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (dateStr: string) => {
    if (!mounted) return dateStr;
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header Section */}
        <header className="h-20 px-8 flex items-center justify-between bg-white border-b border-slate-100">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
              <PanelLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-[#3CBFA1]/10 rounded-lg">
                <Building2 className="w-6 h-6 text-[#3CBFA1]" />
              </div>
              <h1 className="text-2xl font-bold font-headline text-[#3CBFA1] tracking-tight">Gestion des Séjours</h1>
            </div>
          </div>
          <Button className="bg-[#3CBFA1] hover:bg-[#35a98f] text-white rounded-full px-8 gap-2.5 font-bold uppercase tracking-widest h-12 shadow-lg shadow-[#3CBFA1]/20 transition-all hover:scale-[1.02] active:scale-95">
            <Plus className="w-5 h-5 stroke-[3px]" />
            Nouvelle résa
          </Button>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 p-10 overflow-y-auto no-scrollbar">
          <Card className="rounded-[2.5rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden bg-white">
            <CardContent className="p-10">
              {/* Filter & Search Bar */}
              <div className="mb-10 flex items-center justify-between">
                <div className="relative w-full max-w-[440px]">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    placeholder="Rechercher client ou chambre..." 
                    className="pl-14 rounded-2xl border-slate-100 h-14 bg-white text-base text-slate-600 focus-visible:ring-[#3CBFA1]/20 transition-all placeholder:text-slate-400 shadow-sm"
                  />
                </div>
                <div className="flex gap-4">
                  <Button variant="outline" className="rounded-xl border-slate-100 h-14 px-6 text-slate-600 font-medium">
                    <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                    Filtrer par date
                  </Button>
                </div>
              </div>

              {/* Reservations Data Table */}
              <div className="border border-slate-100 rounded-[1.5rem] overflow-hidden shadow-sm">
                <Table>
                  <TableHeader className="bg-slate-50/40">
                    <TableRow className="hover:bg-transparent border-slate-100">
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 pl-8 text-slate-500">Client</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 text-slate-500">Chambre</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 text-slate-500">Séjour</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 text-slate-500">Prix Total</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 text-slate-500">Statut</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-[0.15em] py-6 pr-8 text-slate-500 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reservations.map((res) => (
                      <TableRow key={res.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors group">
                        <TableCell className="py-6 pl-8">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-700">{res.guest}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{res.id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-700">Ch. {res.room}</span>
                            <span className="text-[10px] text-slate-400 uppercase tracking-tighter">{res.roomType}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="flex flex-col">
                            <span className="text-sm text-slate-600">{formatDate(res.checkIn)}</span>
                            <span className="text-[10px] text-slate-400">au {formatDate(res.checkOut)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-6 font-bold text-slate-700">{res.price}</TableCell>
                        <TableCell className="py-6">
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "rounded-lg px-3 py-1 border-none text-[10px] font-bold uppercase",
                              res.status === 'Confirmé' && "bg-blue-50 text-blue-600",
                              res.status === 'En cours' && "bg-[#3CBFA1]/10 text-[#3CBFA1]",
                              res.status === 'Arrivée' && "bg-amber-50 text-amber-600",
                              res.status === 'Terminé' && "bg-slate-100 text-slate-500",
                            )}
                          >
                            {res.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-6 pr-8 text-right">
                          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-[#3CBFA1] transition-colors">
                            <MoreHorizontal className="w-5 h-5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}