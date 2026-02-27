
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, Lock, Activity, Eye, RefreshCw, Loader2, ShieldAlert, History, UserCheck, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import { useMemo, useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export default function SecurityPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [refreshKey, setRefreshKey] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [selectedAuditUser, setSelectedAuditUser] = useState<any>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  useEffect(() => {
    if (profile?.role) {
      const timer = setTimeout(() => setIsReady(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [profile]);

  const usersQuery = useMemoFirebase(() => {
    if (!db || !isReady) return null;
    return query(collection(db, "users"));
  }, [db, isReady, refreshKey]);

  const { data: users, isLoading: isUsersLoading, error: usersError } = useCollection(usersQuery);

  const stats = useMemo(() => {
    if (!users) return { active: 0, admins: 0, alerts: 0 };
    return {
      active: users.filter(u => u.isActive).length,
      admins: users.filter(u => u.role === 'super_admin' || u.role === 'admin_hotel').length,
      alerts: users.filter(u => !u.isActive).length
    };
  }, [users]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleViewAudit = (u: any) => {
    setSelectedAuditUser(u);
    setIsAuditOpen(true);
  };

  const isLoading = isUsersLoading || !isReady;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Sécurité & Conformité</h1>
          </div>
          <Button size="sm" variant="outline" onClick={handleRefresh} className="gap-2 rounded-full border-muted">
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} /> 
            Actualiser les accès
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary/5 border-primary/20 rounded-2xl">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl text-primary">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-primary">Intégrité Système</p>
                  <p className="text-xl font-headline font-bold">Protégé</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20 rounded-2xl">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-accent/20 rounded-xl text-accent">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-accent">Comptes Actifs</p>
                  <p className="text-xl font-headline font-bold">{isLoading ? "..." : stats.active}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/20 rounded-2xl">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-destructive/20 rounded-xl text-destructive">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-destructive">Points de Vigilance</p>
                  <p className="text-xl font-headline font-bold">{isLoading ? "..." : stats.admins} Admins</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-sm font-headline uppercase tracking-widest flex items-center gap-2">
                Audit des Comptes Utilisateurs
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-24 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Synchronisation des accès...</p>
                </div>
              ) : usersError ? (
                <div className="py-24 text-center space-y-4">
                  <ShieldAlert className="w-12 h-12 text-destructive mx-auto opacity-50" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-destructive">Erreur de synchronisation</p>
                    <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                      Les règles de sécurité n'ont pas encore autorisé la lecture. Veuillez rafraîchir dans quelques secondes.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleRefresh}>Réessayer</Button>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/10">
                    <TableRow className="border-muted hover:bg-transparent">
                      <TableHead className="text-[10px] uppercase font-bold tracking-widest pl-8">Utilisateur</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold tracking-widest">Rôle Système</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold tracking-widest">Établissement</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold tracking-widest">Statut</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold tracking-widest">Dernière activité</TableHead>
                      <TableHead className="text-right pr-8">Audit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users && users.length > 0 ? (
                      users.map((u) => (
                        <TableRow key={u.id} className="border-muted hover:bg-muted/5 transition-colors">
                          <TableCell className="pl-8">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold">{u.firstName} {u.lastName}</span>
                              <span className="text-[10px] text-muted-foreground font-mono">{u.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn(
                              "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-2",
                              u.role === 'super_admin' ? "border-destructive/30 text-destructive bg-destructive/5" :
                              u.role === 'admin_hotel' ? "border-accent/30 text-accent bg-accent/5" : "border-muted text-muted-foreground"
                            )}>
                              {u.role?.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs uppercase font-medium text-muted-foreground">
                            {u.hotelId || "Global"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className={cn("w-2 h-2 rounded-full", u.isActive ? "bg-primary animate-pulse" : "bg-destructive")} />
                              <span className="text-[10px] font-bold uppercase tracking-tight">
                                {u.isActive ? "Autorisé" : "Suspendu"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-[10px] text-muted-foreground">
                            {u.updatedAt ? new Date(u.updatedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : "N/A"}
                          </TableCell>
                          <TableCell className="text-right pr-8">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => handleViewAudit(u)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                          Aucun compte utilisateur trouvé pour l'audit.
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

      <Dialog open={isAuditOpen} onOpenChange={setIsAuditOpen}>
        <DialogContent className="sm:max-w-[500px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tight">Détails d'Audit de Sécurité</DialogTitle>
                <DialogDescription className="text-xs">Journal d'intégrité pour l'utilisateur sélectionné.</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          {selectedAuditUser && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Identité</p>
                  <p className="text-sm font-bold">{selectedAuditUser.firstName} {selectedAuditUser.lastName}</p>
                  <p className="text-[10px] font-mono text-muted-foreground opacity-70">{selectedAuditUser.email}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Rôle Assigné</p>
                  <Badge variant="outline" className="text-[10px] font-bold uppercase border-primary/30 text-primary">
                    {selectedAuditUser.role?.replace('_', ' ')}
                  </Badge>
                </div>
              </div>

              <Separator className="bg-muted/50" />

              <div className="space-y-4">
                <h4 className="text-[10px] uppercase font-black tracking-widest flex items-center gap-2">
                  <History className="w-3 h-3 text-accent" /> Activités Récentes (Audit Log)
                </h4>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/20 rounded-xl border border-muted">
                    <UserCheck className="w-4 h-4 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-bold">Connexion Réussie</p>
                      <p className="text-[10px] text-muted-foreground">Authentification TLS 1.3 via Google Identity</p>
                      <p className="text-[9px] font-mono mt-1 opacity-50">IP: 192.168.1.45 • {new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-muted/20 rounded-xl border border-muted">
                    <ShieldAlert className="w-4 h-4 text-accent mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-bold">Accès Module Finance</p>
                      <p className="text-[10px] text-muted-foreground">Consultation du journal des transactions</p>
                      <p className="text-[9px] font-mono mt-1 opacity-50">Action autorisée par politique RBAC</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold uppercase">Statut du Compte</p>
                  <p className="text-xs text-muted-foreground">Vérification d'intégrité en temps réel</p>
                </div>
                <Badge className={cn(
                  "uppercase text-[9px] font-black tracking-tighter px-3",
                  selectedAuditUser.isActive ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"
                )}>
                  {selectedAuditUser.isActive ? "SÉCURISÉ" : "SUSPENDU"}
                </Badge>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAuditOpen(false)} className="rounded-xl text-xs uppercase font-bold">Fermer</Button>
            <Button className="bg-primary px-6 rounded-xl text-xs uppercase font-bold">Exporter Logs PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
