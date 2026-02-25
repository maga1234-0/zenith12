
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Plus, 
  PanelLeft,
  Building2
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ReservationsPage() {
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
        <div className="flex-1 p-10 overflow-y-auto">
          <Card className="rounded-[2.5rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden bg-white">
            <CardContent className="p-10">
              {/* Filter & Search Bar */}
              <div className="mb-10">
                <div className="relative max-w-[440px]">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    placeholder="Rechercher client ou chambre..." 
                    className="pl-14 rounded-2xl border-slate-100 h-14 bg-white text-base text-slate-600 focus-visible:ring-[#3CBFA1]/20 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Reservations Data Table */}
              <div className="border border-slate-100 rounded-[1.5rem] overflow-hidden">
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
                    <TableRow className="hover:bg-transparent border-none h-[400px]">
                      <TableCell colSpan={6} className="text-center">
                        <div className="flex flex-col items-center justify-center space-y-2 opacity-60">
                          <p className="italic text-slate-400 text-lg font-medium">Aucun dossier trouvé.</p>
                        </div>
                      </TableCell>
                    </TableRow>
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
