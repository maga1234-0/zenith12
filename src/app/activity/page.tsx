
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ListRestart, 
  Search, 
  Filter, 
  Download, 
  CalendarCheck, 
  ShieldAlert, 
  LogIn, 
  Loader2, 
  Info, 
  FileText, 
  CreditCard, 
  BedDouble, 
  User,
  Trash2,
  AlertTriangle,
  XCircle,
  ChevronDown
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, doc, orderBy, limit } from "firebase/firestore";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const HOTEL_ID = "zenith-01";

const LOG_CATEGORIES = [
  { label: "Toutes les activités", value: "all", icon: ListRestart },
  { label: "Réservations", value: "res", icon: CalendarCheck },
  { label: "Finance & Paiements", value: "finance", icon: CreditCard },
  { label: "Sécurité & Accès", value: "auth", icon: ShieldAlert },
  { label: "Inventaire & Chambres", value: "room", icon: BedDouble },
  { label: "Système", value: "system", icon: SettingsIcon },
];

function SettingsIcon(props: any) {
  return <Info {...props} />;
}

export default function ActivityLogPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(userDocRef);

  const hotelId = profile?.hotelId || HOTEL_ID;
  const role = profile?.role || 'staff';
  const canCleanLogs = ['super_admin', 'admin_hotel', 'manager'].includes(role);

  const logsQuery = useMemoFirebase(() => {
    if (!db || !hotelId) return null;
    return query(
      collection(db, "hotels", hotelId, "audit_logs"), 
      orderBy("createdAt", "desc"), 
      limit(100)
    );
  }, [db, hotelId]);

  const { data: logs, isLoading } = useCollection(logsQuery);

  const getActionIcon = (action: string) => {
    const a = action?.toLowerCase() || "";
    if (a.includes("res_") || a.includes("booking") || a.includes("reservation")) return CalendarCheck;
    if (a.includes("finance") || a.includes("payment")) return CreditCard;
    if (a.includes("room") || a.includes("inventory")) return BedDouble;
    if (a.includes("security") || a.includes("auth") || a.includes("user")) return ShieldAlert;
    if (a.includes("invoice")) return FileText;
    if (a.includes("login")) return LogIn;
    return Info;
  };

  const getActionColor = (action: string) => {
    const a = action?.toLowerCase() || "";
    if (a.includes("create") || a.includes("new")) return "text-primary bg-primary/10";
    if (a.includes("delete") || a.includes("error") || a.includes("suspend")) return "text-destructive bg-destructive/10";
    if (a.includes("update") || a.includes("warning")) return "text-accent bg-accent/10";
    return "text-muted-foreground bg-muted";
  };

  const formatPayload = (payload: any) => {
    if (!payload) return "";
    try {
      if (typeof payload === 'string') {
        const parsed = JSON.parse(payload);
        return Object.entries(parsed).map(([k, v]) => `${k}: ${v}`).join(", ");
      }
      return JSON.stringify(payload);
    } catch (e) {
      return String(payload);
    }
  };

  const formatDate = (createdAt: any) => {
    if (!createdAt) return "N/A";
    const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
    return date.toLocaleString('fr-FR', { 
      day: '2-digit', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const filteredLogs = useMemo(() => {
    if (!logs) return [];
    return logs.filter(log => {
      const matchesSearch = 
        log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.userId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(log.payload)?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = activeFilter === "all" || log.action?.toLowerCase().includes(activeFilter.toLowerCase());
      
      return matchesSearch && matchesFilter;
    });
  }, [logs, searchQuery, activeFilter]);

  const handleDeleteLog = (logId: string) => {
    if (!db || !hotelId) return;
    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "audit_logs", logId));
    toast({
      description: "Entrée supprimée du journal.",
    });
  };

  const handleClearAll = () => {
    if (!db || !hotelId || !logs) return;
    logs.forEach(log => {
      deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "audit_logs", log.id));
    });
    toast({
      variant: "destructive",
      title: "Journal vidé",
      description: "Toutes les activités récentes ont été effacées.",
    });
  };

  const handleExportCSV = () => {
    if (!filteredLogs.length) return;

    const headers = ["ID", "Action", "Détails", "Utilisateur", "Date"];
    const rows = filteredLogs.map(log => [
      log.id,
      log.action?.replace(/_/g, ' '),
      formatPayload(log.payload).replace(/,/g, ';'),
      log.userId,
      formatDate(log.createdAt)
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `zenith-audit-log-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export réussi",
      description: `${filteredLogs.length} entrées exportées en CSV.`,
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <ListRestart className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Journal d'opérations en temps réel</h1>
          </div>
          <div className="flex items-center gap-3">
            {canCleanLogs && filteredLogs.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2">
                    <Trash2 className="w-4 h-4" /> Vider le journal
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-muted">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      Confirmer le nettoyage
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action supprimera définitivement les 100 dernières entrées du journal d'audit de cet établissement. Cette opération est irréversible.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground">
                      Effacer définitivement
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={handleExportCSV}
              disabled={filteredLogs.length === 0}
            >
              <Download className="w-4 h-4" /> Exporter CSV
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className={cn("bg-primary gap-2", activeFilter !== "all" && "ring-2 ring-accent")}>
                  <Filter className="w-4 h-4" /> 
                  {activeFilter === "all" ? "Filtrer" : LOG_CATEGORIES.find(c => c.value === activeFilter)?.label}
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-muted shadow-2xl">
                <DropdownMenuLabel className="text-[10px] uppercase font-bold tracking-widest opacity-50">Catégories d'audit</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LOG_CATEGORIES.map((cat) => (
                  <DropdownMenuItem 
                    key={cat.value} 
                    onClick={() => setActiveFilter(cat.value)}
                    className="flex items-center gap-3 cursor-pointer py-2.5"
                  >
                    <cat.icon className={cn("w-4 h-4", activeFilter === cat.value ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("text-xs", activeFilter === cat.value && "font-bold text-primary")}>{cat.label}</span>
                    {activeFilter === cat.value && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                  </DropdownMenuItem>
                ))}
                {activeFilter !== "all" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => setActiveFilter("all")}
                      className="flex items-center gap-3 cursor-pointer py-2.5 text-destructive focus:text-destructive"
                    >
                      <XCircle className="w-4 h-4" />
                      <span className="text-xs font-bold">Réinitialiser les filtres</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Rechercher une activité (action, utilisateur, détails)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border-muted rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
              />
            </div>
            {activeFilter !== "all" && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20 gap-2 px-3 py-1.5 rounded-lg">
                Filtre actif: {LOG_CATEGORIES.find(c => c.value === activeFilter)?.label}
                <XCircle className="w-3 h-3 cursor-pointer hover:text-accent-foreground" onClick={() => setActiveFilter("all")} />
              </Badge>
            )}
          </div>

          <Card className="bg-card/30 border-muted">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Synchronisation du flux...</p>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/10">
                    <TableRow className="border-muted">
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Événement Système</TableHead>
                      <TableHead>Détails / Payload</TableHead>
                      <TableHead>Déclenché par</TableHead>
                      <TableHead>Horodatage</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.length > 0 ? (
                      filteredLogs.map((log) => {
                        const Icon = getActionIcon(log.action);
                        return (
                          <TableRow key={log.id} className="border-muted hover:bg-muted/5 transition-colors group">
                            <TableCell>
                              <div className={cn("p-2 rounded-lg", getActionColor(log.action))}>
                                <Icon className="w-4 h-4" />
                              </div>
                            </TableCell>
                            <TableCell className="font-bold text-sm uppercase tracking-tight">
                              {log.action?.replace(/_/g, ' ')}
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <p className="text-[10px] text-muted-foreground font-mono truncate hover:whitespace-normal cursor-help" title={log.payload}>
                                {formatPayload(log.payload)}
                              </p>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <User className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs font-medium">{log.userId === 'system' ? 'Système Automatique' : log.userId}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-[10px] font-mono whitespace-nowrap">{formatDate(log.createdAt)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Badge variant="outline" className={cn("text-[8px] uppercase font-black px-2 py-0", getActionColor(log.action))}>
                                  {log.action?.split('_')[0] || 'INFO'}
                                </Badge>
                                {canCleanLogs && (
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleDeleteLog(log.id)}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-48 text-center text-muted-foreground italic">
                          Aucune opération enregistrée pour le moment avec ces critères.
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
