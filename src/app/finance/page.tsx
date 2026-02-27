
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, ArrowUpRight, ArrowDownRight, FileText, Download, Loader2, Plus, FileDown, User, CalendarDays, MessageSquare, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSettings } from "@/context/settings-context";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { useMemo, useState, useEffect } from "react";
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
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const HOTEL_ID = "zenith-01";

export default function FinancePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { currencySymbol, localeCode, settings } = useSettings();
  const { toast } = useToast();

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fallbackLogo = PlaceHolderImages.find(img => img.id === 'system-logo');
  const dynamicLogoUrl = settings.logos?.primary?.url;

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(userDocRef);

  const hotelId = profile?.hotelId || HOTEL_ID;
  const role = profile?.role || 'staff';
  const isReadOnly = role === 'auditor';

  const resQuery = useMemoFirebase(() => {
    if (!db || !user || !hotelId) return null;
    return query(collection(db, "hotels", hotelId, "reservations"), orderBy("createdAt", "desc"));
  }, [db, user, hotelId]);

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
    if (!mounted) return "...";
    const value = amount ?? 0;
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  const formatDate = (dateStr: any) => {
    if (!dateStr) return "N/A";
    if (!mounted) return "...";
    try {
      const date = dateStr.toDate ? dateStr.toDate() : new Date(dateStr);
      return date.toLocaleDateString(localeCode, { day: '2-digit', month: 'long', year: 'numeric' });
    } catch (e) {
      return "Format invalide";
    }
  };

  const handleExportReport = () => {
    toast({
      title: "Génération du PDF",
      description: "Le journal financier est prêt pour l'exportation.",
    });
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  const handleNewInvoice = () => {
    if (isReadOnly) return;
    toast({
      title: "Nouvelle facture",
      description: "Veuillez passer par le module de réservation pour générer une nouvelle facture.",
    });
  };

  const handleViewInvoice = (reservation: any) => {
    setSelectedInvoice(reservation);
    setIsInvoiceOpen(true);
  };

  const handleDeleteTransaction = (transaction: any) => {
    if (!db || isReadOnly) return;
    
    if (!['super_admin', 'admin_hotel', 'manager'].includes(role)) {
      toast({
        variant: "destructive",
        title: "Permission refusée",
        description: "Seule la direction peut supprimer des transactions financières.",
      });
      return;
    }

    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "reservations", transaction.id));
    toast({
      variant: "destructive",
      title: "Transaction supprimée",
      description: `La transaction ${transaction.id} a été retirée du journal.`,
    });
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleWhatsAppInvoice = () => {
    if (!selectedInvoice) return;
    
    const phone = selectedInvoice.guestPhone?.replace(/\D/g, '');
    if (!phone) {
      toast({
        variant: "destructive",
        title: "Numéro manquant",
        description: "Le client n'a pas de numéro de téléphone enregistré pour l'envoi WhatsApp.",
      });
      return;
    }

    const message = encodeURIComponent(`Bonjour ${selectedInvoice.guestName}, voici le récapitulatif de votre facture pour votre séjour au ${settings.systemName}. Montant total : ${formatCurrency(selectedInvoice.amount)}. Merci de votre confiance !`);
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const canExport = role === 'super_admin' || role === 'admin_hotel' || role === 'auditor' || role === 'manager' || role === 'reception';
  const canCreateInvoice = !isReadOnly && (role === 'super_admin' || role === 'admin_hotel' || role === 'reception');
  const canDelete = !isReadOnly && (role === 'super_admin' || role === 'admin_hotel' || role === 'manager');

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
            {canExport && (
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 rounded-full border-muted"
                onClick={handleExportReport}
              >
                <Download className="w-4 h-4" /> Télécharger PDF
              </Button>
            )}
            {canCreateInvoice && (
              <Button 
                size="sm" 
                className="bg-primary rounded-full gap-2"
                onClick={handleNewInvoice}
              >
                <Plus className="w-4 h-4" /> Nouvelle Facture
              </Button>
            )}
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
                      <TableHead className="text-right print:hidden">Actions</TableHead>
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
                              <div className="flex justify-end gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-primary transition-colors"
                                  onClick={() => handleViewInvoice(res)}
                                >
                                  <FileText className="w-4 h-4" />
                                </Button>
                                {canDelete && (
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive transition-colors"
                                    onClick={() => handleDeleteTransaction(res)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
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
        <DialogContent className="sm:max-w-[450px] bg-white text-slate-900 p-0 border-none overflow-hidden shadow-2xl print:max-w-none print:w-full print:h-full print:bg-white print:text-black print:shadow-none">
          <DialogHeader className="sr-only">
            <DialogTitle>Détails de la Facture {selectedInvoice?.id}</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#111] rounded-xl flex items-center justify-center shadow-md overflow-hidden border border-slate-100 relative">
                  <Image 
                    src={dynamicLogoUrl || fallbackLogo?.imageUrl || ""} 
                    alt="Zenith Logo" 
                    width={40} 
                    height={40} 
                    className="object-contain w-full h-full"
                    data-ai-hint="corporate monogram"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-headline font-bold uppercase tracking-tighter">{settings.systemName}</h2>
                  <p className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Path to Excellence</p>
                </div>
              </div>
              <div className="text-right">
                <h3 className="text-[9px] font-headline font-bold uppercase tracking-widest text-slate-400">Facture Officielle</h3>
                <p className="text-xs font-mono uppercase font-bold text-slate-900">{selectedInvoice?.id}</p>
                <div className="mt-1">
                  <Badge variant="outline" className={cn(
                    "uppercase text-[8px] font-black tracking-widest px-1.5 py-0.5 border-none",
                    selectedInvoice?.status === 'Terminé' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  )}>
                    {selectedInvoice?.status === 'Terminé' ? 'Payée' : 'Attente'}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator className="bg-slate-100" />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-400 uppercase text-[8px] font-bold tracking-widest">
                  <User className="w-2.5 h-2.5" /> Client
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{selectedInvoice?.guestName}</p>
                  <p className="text-[10px] text-slate-500">{selectedInvoice?.guestPhone || "N/A"}</p>
                </div>
              </div>
              <div className="space-y-1 text-right">
                <div className="flex items-center gap-2 justify-end text-slate-400 uppercase text-[8px] font-bold tracking-widest">
                  <CalendarDays className="w-2.5 h-2.5" /> Période
                </div>
                <div className="text-[10px]">
                  <p className="text-slate-900"><span className="text-slate-400 font-bold mr-1">In:</span> {formatDate(selectedInvoice?.checkInDate)}</p>
                  <p className="text-slate-900"><span className="text-slate-400 font-bold mr-1">Out:</span> {formatDate(selectedInvoice?.checkOutDate)}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-transparent border-slate-100">
                    <TableHead className="text-[8px] font-bold uppercase py-2 text-slate-500">Service</TableHead>
                    <TableHead className="text-[8px] font-bold uppercase py-2 text-right text-slate-500">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="border-none hover:bg-transparent">
                    <TableCell className="py-3">
                      <p className="font-bold text-xs text-slate-900">Hébergement {selectedInvoice?.roomType}</p>
                      <p className="text-[9px] text-slate-500">Unité {selectedInvoice?.roomNumber}</p>
                    </TableCell>
                    <TableCell className="py-3 text-right font-headline font-bold text-sm text-slate-900">{formatCurrency(selectedInvoice?.amount)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end pt-1">
              <div className="w-1/2 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-400 font-medium">Sous-total</span>
                  <span className="text-slate-900 font-bold">{formatCurrency(selectedInvoice?.amount)}</span>
                </div>
                <Separator className="bg-slate-100" />
                <div className="flex justify-between items-baseline pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-900">Total</span>
                  <span className="text-lg font-headline font-bold text-slate-900">{formatCurrency(selectedInvoice?.amount)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 text-center space-y-1">
              <p className="text-[8px] uppercase font-bold text-slate-400 tracking-[0.2em]">Merci pour votre visite</p>
              <p className="text-[7px] text-slate-400/80 max-w-[80%] mx-auto italic">Ce document tient lieu de facture au format PDF. Logiciel de gestion {settings.systemName}.</p>
            </div>
          </div>

          <DialogFooter className="bg-slate-50 p-4 border-t border-slate-100 print:hidden flex flex-row justify-between gap-2">
            <Button variant="ghost" onClick={() => setIsInvoiceOpen(false)} className="rounded-full text-[10px] font-bold text-slate-500">Annuler</Button>
            <div className="flex gap-2">
              <Button onClick={handleWhatsAppInvoice} className="bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full gap-2 px-6 h-8 text-[10px] font-bold shadow-lg">
                <MessageSquare className="w-3 h-3" /> WhatsApp
              </Button>
              <Button onClick={handlePrintInvoice} className="bg-slate-900 hover:bg-slate-800 text-white rounded-full gap-2 px-6 h-8 text-[10px] font-bold shadow-lg">
                <FileDown className="w-3 h-3" /> Exporter PDF
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
