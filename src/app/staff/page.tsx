
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Loader2, 
  UserMinus, 
  UserCog, 
  Power, 
  Pencil, 
  MoreVertical,
  Briefcase,
  Eye
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase, 
  setDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
  useUser,
  useDoc
} from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function StaffManagementPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const [newStaff, setNewStaff] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "reception",
    hotelId: ""
  });

  useEffect(() => {
    setIsMounted(true);
    if (profile) {
      setNewStaff(prev => ({ ...prev, hotelId: profile.hotelId }));
    }
  }, [profile]);

  const staffQuery = useMemoFirebase(() => {
    if (!db || !profile) return null;
    if (profile.role === 'super_admin') {
      return query(collection(db, "users"));
    }
    return query(
      collection(db, "users"),
      where("hotelId", "==", profile.hotelId)
    );
  }, [db, profile]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    return staff.filter(member => {
      const searchStr = `${member.firstName || ""} ${member.lastName || ""} ${member.email || ""} ${member.role || ""} ${member.hotelId || ""}`.toLowerCase();
      return searchStr.includes(searchQuery.toLowerCase());
    });
  }, [staff, searchQuery]);

  const role = profile?.role || 'staff';
  const isReadOnly = role === 'auditor';
  const canManageStaff = !isReadOnly && (role === 'super_admin' || role === 'admin_hotel');

  const handleAddStaff = () => {
    if (!db || !profile || !newStaff.firstName || !newStaff.email || isReadOnly) {
      toast({ variant: "destructive", title: "Erreur", description: "Le prénom et l'email sont requis." });
      return;
    }

    const staffId = `staff-${Math.random().toString(36).substr(2, 9)}`;
    const effectiveHotelId = profile.role === 'super_admin' ? newStaff.hotelId : profile.hotelId;

    const staffData = {
      id: staffId,
      hotelId: effectiveHotelId,
      firstName: newStaff.firstName,
      lastName: newStaff.lastName || "",
      email: newStaff.email,
      phone: newStaff.phone || "",
      role: newStaff.role,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    setDocumentNonBlocking(doc(db, "users", staffId), staffData, { merge: true });
    setIsAddStaffOpen(false);
    setNewStaff({ firstName: "", lastName: "", email: "", phone: "", role: "reception", hotelId: profile.hotelId });
    toast({ title: "Personnel ajouté", description: `${newStaff.firstName} a été créé.` });
  };

  const handleUpdateStaff = () => {
    if (!db || !editingStaff || isReadOnly) return;
    updateDocumentNonBlocking(doc(db, "users", editingStaff.id), editingStaff);
    setIsEditStaffOpen(false);
    toast({ title: "Profil mis à jour", description: "Modifications enregistrées." });
  };

  const handleDeleteStaff = (member: any) => {
    if (!db || isReadOnly) return;
    deleteDocumentNonBlocking(doc(db, "users", member.id));
    toast({ variant: "destructive", title: "Personnel supprimé", description: `${member.firstName} a été retiré.` });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      case 'admin_hotel': return <ShieldAlert className="w-4 h-4 text-accent" />;
      case 'manager': return <ShieldCheck className="w-4 h-4 text-primary" />;
      case 'auditor': return <Eye className="w-4 h-4 text-blue-400" />;
      default: return <Briefcase className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (!isMounted) return null;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <UserCog className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Gestion des accès & Habilitations</h1>
          </div>
          {canManageStaff && (
            <Button onClick={() => setIsAddStaffOpen(true)} className="bg-primary rounded-full px-6 gap-2">
              <UserPlus className="w-4 h-4" /> Ajouter un collaborateur
            </Button>
          )}
        </header>

        <div className="flex-1 p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="flex items-center gap-4">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Chercher par nom, rôle ou établissement..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-12 bg-card/30 border border-muted rounded-full h-10 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50" 
              />
            </div>
          </div>

          <Card className="rounded-2xl border-muted bg-card/30 overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="py-5 pl-8">Membre</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Établissement</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-48 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></TableCell></TableRow>
                  ) : filteredStaff.map((member) => (
                    <TableRow key={member.id} className="border-muted hover:bg-muted/10 transition-colors">
                      <TableCell className="py-5 pl-8">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{member.firstName} {member.lastName}</span>
                          <span className="text-[10px] text-muted-foreground">{member.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRoleIcon(member.role)}
                          <span className="text-xs uppercase font-bold text-muted-foreground">{member.role?.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-mono uppercase text-muted-foreground">{member.hotelId || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={member.isActive ? "default" : "secondary"} className={cn("text-[9px] uppercase font-black px-2 py-0.5", member.isActive ? "bg-primary/20 text-primary" : "bg-muted")}>
                          {member.isActive ? "Actif" : "Suspendu"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52 bg-card border-muted shadow-2xl">
                            <DropdownMenuLabel className="text-[10px] uppercase font-bold tracking-widest opacity-50">Détails</DropdownMenuLabel>
                            
                            <DropdownMenuItem 
                              onSelect={(e) => {
                                e.preventDefault(); // Solution au blocage : évite le conflit de focus
                                setEditingStaff({...member});
                                setTimeout(() => setIsEditStaffOpen(true), 100);
                              }} 
                              className="text-xs cursor-pointer gap-2"
                            >
                              <Eye className="w-3.5 h-3.5" /> Voir profil
                            </DropdownMenuItem>
                            
                            {canManageStaff && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onSelect={(e) => {
                                    e.preventDefault(); // Solution au blocage
                                    setEditingStaff({...member});
                                    setTimeout(() => setIsEditStaffOpen(true), 100);
                                  }} 
                                  className="text-xs cursor-pointer gap-2"
                                >
                                  <Pencil className="w-3.5 h-3.5" /> Éditer
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onSelect={() => updateDocumentNonBlocking(doc(db, "users", member.id), { isActive: !member.isActive })} 
                                  className="text-xs cursor-pointer gap-2"
                                >
                                  <Power className="w-3.5 h-3.5" /> {member.isActive ? 'Désactiver' : 'Activer'}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onSelect={() => handleDeleteStaff(member)} 
                                  className="text-xs cursor-pointer text-destructive gap-2"
                                >
                                  <UserMinus className="w-3.5 h-3.5" /> Supprimer
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen}>
        <DialogContent className="sm:max-w-[450px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tighter">Nouveau collaborateur</DialogTitle>
            <DialogDescription>Enregistrez un nouveau membre de l'équipe et définissez ses accès.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Prénom</Label>
                <Input value={newStaff.firstName} onChange={(e) => setNewStaff({...newStaff, firstName: e.target.value})} className="bg-muted/30 border-muted h-11" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Nom</Label>
                <Input value={newStaff.lastName} onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})} className="bg-muted/30 border-muted h-11" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Adresse Email</Label>
              <Input type="email" value={newStaff.email} onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} className="bg-muted/30 border-muted h-11" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Rôle système</Label>
                <Select value={newStaff.role} onValueChange={(val) => setNewStaff({...newStaff, role: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-popover border-muted shadow-2xl">
                    {profile?.role === 'super_admin' && <SelectItem value="super_admin">Super Admin</SelectItem>}
                    <SelectItem value="admin_hotel">Hôtel Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="reception">Réception</SelectItem>
                    <SelectItem value="staff">Personnel</SelectItem>
                    <SelectItem value="auditor">Auditeur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Établissement</Label>
                <Input 
                  value={profile?.role === 'super_admin' ? newStaff.hotelId : (profile?.hotelId || "")} 
                  onChange={(e) => profile?.role === 'super_admin' && setNewStaff({...newStaff, hotelId: e.target.value})} 
                  disabled={profile?.role !== 'super_admin'} 
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
            </div>
          </div>
          <DialogFooter><Button onClick={handleAddStaff} className="bg-primary px-8 rounded-full">Confirmer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen}>
        <DialogContent className="sm:max-w-[450px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tighter">Profil collaborateur</DialogTitle>
            <DialogDescription>Détails du membre de l'équipe.</DialogDescription>
          </DialogHeader>
          {editingStaff && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">Prénom</Label>
                  <Input 
                    value={editingStaff.firstName} 
                    onChange={(e) => setEditingStaff({...editingStaff, firstName: e.target.value})} 
                    disabled={!canManageStaff}
                    className="bg-muted/30 border-muted h-11" 
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">Nom</Label>
                  <Input 
                    value={editingStaff.lastName} 
                    onChange={(e) => setEditingStaff({...editingStaff, lastName: e.target.value})} 
                    disabled={!canManageStaff}
                    className="bg-muted/30 border-muted h-11" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Adresse Email</Label>
                <Input 
                  type="email" 
                  value={editingStaff.email} 
                  onChange={(e) => setEditingStaff({...editingStaff, email: e.target.value})} 
                  disabled={!canManageStaff}
                  className="bg-muted/30 border-muted h-11" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">Rôle</Label>
                  <Select 
                    value={editingStaff.role} 
                    onValueChange={(val) => setEditingStaff({...editingStaff, role: val})}
                    disabled={!canManageStaff}
                  >
                    <SelectTrigger className="bg-muted/30 border-muted h-11"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-popover border-muted shadow-2xl">
                      {profile?.role === 'super_admin' && <SelectItem value="super_admin">Super Admin</SelectItem>}
                      <SelectItem value="admin_hotel">Hôtel Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="reception">Réception</SelectItem>
                      <SelectItem value="staff">Personnel</SelectItem>
                      <SelectItem value="auditor">Auditeur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">ID Hôtel</Label>
                  <Input 
                    value={editingStaff.hotelId} 
                    disabled
                    className="bg-muted/30 border-muted h-11" 
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditStaffOpen(false)}>Fermer</Button>
            {canManageStaff && (
              <Button onClick={handleUpdateStaff} className="bg-primary px-8 rounded-full">Enregistrer les modifications</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
