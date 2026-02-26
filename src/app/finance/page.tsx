
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, ArrowUpRight, ArrowDownRight, FileText, Download, Loader2, Plus } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSettings } from "@/context/settings-context";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { useMemo } from "react";
import { useToast } from "@/hooks/use-toast";

const HOTEL_ID = "zenith-01";

export default function FinancePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { currencySymbol, localeCode } = useSettings();
  const { toast } = useToast();

  const resQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "hotels", HOTEL_ID, "reservations"), orderBy("createdAt", "desc"));
  }, [db, user]);

  const { data: reservations, isLoading } = useCollection(resQuery);

  const stats = useMemo(() => {
    if (!reservations) return { total: 0, pending: 0, paid: 0, count: 0 };
    
    const total = reservations.reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const pending = reservations.filter(r => r.status === 'Arrivé' || r.status === 'En attente').reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const paid = reservations.filter(r => r.status === 'Terminé').reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    
    return {
      total,
      pending,
      paid,
      count: reservations.length
    };
  }, [reservations]);

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${amount.toLocaleString()}`;
  };

  const formatDate = (dateStr: any) => {
    if (!dateStr) return "N/A";
    try {
      // Handle firestore timestamp or string
      const date = dateStr.toDate ? dateStr.toDate() : new Date(dateStr);
      return date.toLocaleDateString(localeCode);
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
    toast({
      title: "Facture ouverte",
      description: `Affichage de la facture pour ${reservation.guestName} (${reservation.id})`,
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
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

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                  <span className="text-muted-foreground text-[10px]">{reservations?.filter(r => r.status === 'Arrivé').length || 0} séjour(s) actif(s)</span>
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

          <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Journal des Transactions</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-20 flex justify-center">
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
                      <TableHead className="text-right">Détails</TableHead>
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
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest",
                                status === 'Payé' ? "bg-primary/20 text-primary" : status === 'En attente' ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground"
                              )}>
                                {status}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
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
    </div>
  );
}
