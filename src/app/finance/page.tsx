
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, ArrowUpRight, ArrowDownRight, FileText, Download, Loader2, Plus, Printer, Building2, User, CalendarDays } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSettings } from "@/context/settings-context";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const HOTEL_ID = "zenith-01";

export default function FinancePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { currencySymbol, localeCode, settings } = useSettings();
  const { toast } = useToast();

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const resQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "reservations"), orderBy("createdAt", "desc"));
  }, [db, user]);

  const { data: reservations, isLoading } = useCollection(resQuery);

  const stats = useMemo(() => {
    if (!reservations) return { total: 0, pending: 0, paid: 0, count: 0 };
    
    const total = reservations.reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const pending = reservations.filter(r => r.status === 'Arrivé' || r.status === 'En attente' || r.status === 'Confirmé').reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const paid = reservations.filter(r => r.status === 'Terminé').reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    
    return {
      total,
      pending,
      paid,
      count: reservations.length
    };
  }, [reservations]);

  const formatCurrency = (amount: number | undefined | null) => {
    const value = amount ?? 0;
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  const formatDate = (dateStr: any) => {
    if (!dateStr) return "N/A";
    try {
      const date = dateStr.toDate ? dateStr.toDate() : new Date(dateStr);
      return date.toLocaleDateString(localeCode, { day: '2-digit', month: 'long', year: 'numeric' });
    } catch (e) {
      return "Format invalide";
    }
  };

  const handleExportReport = () => {
    toast({
      title: "Exportation en cours",
      description: "Le rapport financier est en cours de génération...",
    });
  };

  const handleNewInvoice = () => {
    toast({
      title: "Nouvelle facture",
      description: "Veuillez passer par le module de réservation pour générer une nouvelle facture.",
    });
  };

  const handleViewInvoice = (reservation: any) => {
    setSelectedInvoice(reservation);
    setIsInvoiceOpen(true);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="flex min-h-screen bg-background">
      <div className="print:hidden">
        <Sidebar />
      </div>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40 print:hidden">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-accent" />
            <h1 className="text-xl font-headline font-bold">Contrôleur Financier</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 rounded-full"
              onClick={handleExportReport}
            >
              <Download className="w-4 h-4" /> Exporter le rapport
            </Button>
            <Button 
              size="sm" 
              className="bg-primary rounded-full gap-2"
              onClick={handleNewInvoice}
            >
              <Plus className="w-4 h-4" /> Nouvelle Facture
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar print:p-0">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:hidden">
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Chiffre d'affaires Total</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(stats.total)}</span>
                  <span className="text-primary text-[10px] flex items-center"><ArrowUpRight className="w-3 h-3" /> 100%</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Factures en attente</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(stats.pending)}</span>
                  <span className="text-muted-foreground text-[10px]">{reservations?.filter(r => r.status !== 'Terminé').length || 0} séjour(s) actif(s)</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Charges (OpEx)</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(stats.total * 0.35)}</span>
                  <span className="text-destructive text-[10px] flex items-center"><ArrowDownRight className="w-3 h-3" /> Estimé</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="pt-6">
                <p className="text-[10px] text-accent uppercase font-bold tracking-widest">Bénéfice Net</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold text-accent">{formatCurrency(stats.paid)}</span>
                  <span className="text-accent text-[10px]">Collecté</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden print:border-none print:shadow-none">
            <CardHeader className="print:hidden">
              <CardTitle className="text-lg font-headline">Journal des Transactions</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-20 flex justify-center print:hidden">
                  <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/10">
                    <TableRow className="border-muted hover:bg-transparent">
                      <TableHead>N° Facture</TableHead>
                      <TableHead>Client / Chambre</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Statut Paiement</TableHead>
                      <TableHead className="text-right print:hidden">Détails</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reservations && reservations.length > 0 ? (
                      reservations.map((res) => {
                        const status = res.status === 'Terminé' ? 'Payé' : res.status === 'Arrivé' ? 'En attente' : 'Réservé';
                        return (
                          <TableRow key={res.id} className="border-muted hover:bg-muted/10 transition-colors">
                            <TableCell className="font-mono text-[10px] uppercase">{res.id}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-sm font-medium">{res.guestName}</span>
                                <span className="text-[10px] text-muted-foreground uppercase">Chambre {res.roomNumber}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatDate(res.createdAt)}</TableCell>
                            <TableCell className="text-sm font-bold">{formatCurrency(res.amount)}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn(
                                "text-[9px] font-bold uppercase tracking-widest border-none",
                                status === 'Payé' ? "bg-primary/20 text-primary" : status === 'En attente' ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground"
                              )}>
                                {status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right print:hidden">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary transition-colors"
                                onClick={() => handleViewInvoice(res)}
                              >
                                <FileText className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                          Aucune transaction enregistrée.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
        <DialogContent className="sm:max-w-[700px] bg-card border-muted text-card-foreground p-0 overflow-hidden print:max-w-none print:w-full print:h-full print:border-none print:bg-white print:text-black">
          <DialogHeader className="sr-only">
            <DialogTitle>Détails de la Facture {selectedInvoice?.id}</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-8">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg print:shadow-none">
                  <Building2 className="w-10 h-10 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl font-headline font-bold uppercase tracking-tighter">{settings.systemName}</h2>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Établissement Hôtelier • {settings.language}</p>
                </div>
              </div>
              <div className="text-right">
                <h3 className="text-lg font-headline font-bold uppercase tracking-widest text-primary">Facture</h3>
                <p className="text-sm font-mono uppercase text-muted-foreground">{selectedInvoice?.id}</p>
                <div className="mt-2">
                  <Badge variant="outline" className={cn(
                    "uppercase text-[10px] font-black tracking-widest px-3 py-1",
                    selectedInvoice?.status === 'Terminé' ? "border-primary text-primary" : "border-accent text-accent"
                  )}>
                    {selectedInvoice?.status === 'Terminé' ? 'Payée' : 'En attente'}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator className="bg-muted/50" />

            <div className="grid grid-cols-2 gap-12">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                  <User className="w-3 h-3" /> Facturé à
                </div>
                <div>
                  <p className="text-lg font-bold">{selectedInvoice?.guestName}</p>
                  <p className="text-sm text-muted-foreground">{selectedInvoice?.guestPhone || "Aucun téléphone enregistré"}</p>
                </div>
              </div>
              <div className="space-y-4 text-right">
                <div className="flex items-center gap-2 justify-end text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                  <CalendarDays className="w-3 h-3" /> Détails du séjour
                </div>
                <div>
                  <p className="text-sm"><span className="text-muted-foreground uppercase text-[9px] mr-2">Arrivée</span> {formatDate(selectedInvoice?.checkInDate)}</p>
                  <p className="text-sm"><span className="text-muted-foreground uppercase text-[9px] mr-2">Départ</span> {formatDate(selectedInvoice?.checkOutDate)}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-muted overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase py-4">Description</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase py-4">Unité</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase py-4 text-right">Montant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="border-none hover:bg-transparent">
                    <TableCell className="py-6">
                      <p className="font-bold">Hébergement - Séjour Complet</p>
                      <p className="text-xs text-muted-foreground">Tarif applicable pour {selectedInvoice?.roomType}</p>
                    </TableCell>
                    <TableCell className="py-6 font-medium">Chambre {selectedInvoice?.roomNumber}</TableCell>
                    <TableCell className="py-6 text-right font-headline font-bold text-lg">{formatCurrency(selectedInvoice?.amount)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end">
              <div className="w-1/3 space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Sous-total</span>
                  <span>{formatCurrency(selectedInvoice?.amount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Taxes (0%)</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <Separator className="bg-muted/50" />
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-sm font-bold uppercase tracking-widest">Total</span>
                  <span className="text-2xl font-headline font-bold text-primary">{formatCurrency(selectedInvoice?.amount)}</span>
                </div>
              </div>
            </div>

            <div className="pt-8 text-center space-y-2">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Merci d'avoir choisi {settings.systemName}</p>
              <p className="text-[8px] text-muted-foreground/60 leading-relaxed italic">Cette facture est un document officiel généré par notre système de gestion. Pour toute question, veuillez contacter la réception.</p>
            </div>
          </div>

          <DialogFooter className="bg-muted/20 p-4 border-t print:hidden">
            <Button variant="ghost" onClick={() => setIsInvoiceOpen(false)} className="rounded-full">Fermer</Button>
            <Button onClick={handlePrintInvoice} className="bg-primary hover:bg-primary/90 rounded-full gap-2 px-8">
              <Printer className="w-4 h-4" /> Imprimer la facture
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
