"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  UserPlus, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Loader2, 
  UserCog, 
  Power, 
  Briefcase,
  Eye,
  EyeOff,
  Mail,
  Phone as PhoneIcon,
  Building2,
  Trash2,
  User,
  Layout
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase, 
  setDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
  addDocumentNonBlocking,
  useUser,
  useDoc,
  useFirebase
} from "@/firebase";
import { collection, query, where, doc, serverTimestamp } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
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
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const HOTEL_ID = "zenith-01";

export default function StaffManagementPage() {
  const { user } = useUser();
  const { functions } = useFirebase();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isSuspending, setIsSuspending] = useState<string | null>(null);
  
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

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
    password: "",
    role: "staff",
    hotelId: ""
  });

  useEffect(() => {
    setIsMounted(true);
    if (profile) {
      setNewStaff(prev => ({ ...prev, hotelId: profile.hotelId || HOTEL_ID }));
    }
  }, [profile]);

  const staffQuery = useMemoFirebase(() => {
    if (!db || !user || !profile || !profile.role) return null;
    
    if (profile.role === 'super_admin') {
      return query(collection(db, "users"));
    }
    
    return query(
      collection(db, "users"),
      where("hotelId", "==", profile.hotelId || HOTEL_ID)
    );
  }, [db, user, profile]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    return staff.filter(member => {
      const searchStr = `${member.firstName || ""} ${member.lastName || ""} ${member.email || ""} ${member.role || ""} ${member.hotelId || ""}`.toLowerCase();
      return searchStr.includes(searchQuery.toLowerCase());
    });
  }, [staff, searchQuery]);

  const currentUserRole = profile?.role || 'staff';
  const hotelId = profile?.hotelId || HOTEL_ID;
  const isReadOnly = currentUserRole === 'auditor';
  const isSuperAdmin = currentUserRole === 'super_admin';
  const canManageStaff = !isReadOnly && (isSuperAdmin || currentUserRole === 'admin_hotel' || currentUserRole === 'manager');

  const handleAddStaff = () => {
    if (!db || !profile || !newStaff.firstName || !newStaff.email || !newStaff.phone || !newStaff.password || isReadOnly) {
      toast({ 
        variant: "destructive", 
        title: "Informations manquantes", 
        description: "Prénom, e-mail, téléphone et mot de passe sont obligatoires." 
      });
      return;
    }

    const existing = staff?.find(s => s.email?.toLowerCase() === newStaff.email.toLowerCase());
    const staffId = existing ? existing.id : newStaff.email;
    const effectiveHotelId = isSuperAdmin ? newStaff.hotelId : (profile.hotelId || HOTEL_ID);

    const staffData = {
      id: staffId,
      hotelId: effectiveHotelId || HOTEL_ID,
      firstName: newStaff.firstName,
      lastName: newStaff.lastName || "",
      email: newStaff.email,
      phone: newStaff.phone,
      password: newStaff.password,
      role: newStaff.role,
      isActive: true,
      updatedAt: new Date().toISOString(),
      ...(existing ? {} : { createdAt: new Date().toISOString() })
    };

    setDocumentNonBlocking(doc(db, "users", staffId), staffData, { merge: true });
    
    addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
      title: "Profil configuré",
      message: `Rôle ${newStaff.role} assigné à ${newStaff.firstName}.`,
      severity: "info",
      type: "security",
      read: false,
      createdAt: serverTimestamp()
    });

    setIsAddStaffOpen(false);
    setNewStaff({ firstName: "", lastName: "", email: "", phone: "", password: "", role: "staff", hotelId: profile.hotelId || HOTEL_ID });
    setShowAddPassword(false);
    toast({ 
      title: existing ? "Profil mis à jour" : "Profil créé", 
      description: `${newStaff.firstName} a maintenant le rôle ${newStaff.role}.` 
    });
  };

  const handleUpdateStaff = () => {
    if (!db || !editingStaff || isReadOnly || !editingStaff.phone) {
      toast({ variant: "destructive", title: "Erreur", description: "Le téléphone est obligatoire." });
      return;
    }
    updateDocumentNonBlocking(doc(db, "users", editingStaff.id), {
      ...editingStaff,
      updatedAt: new Date().toISOString()
    });

    addDocumentNonBlocking(collection(db, "hotels", hotelId, "notifications"), {
      title: "Mise à jour profil",
      message: `Rôle ${editingStaff.role} sauvegardé pour ${editingStaff.firstName}.`,
      severity: "warning",
      type: "security",
      read: false,
      createdAt: serverTimestamp()
    });

    setIsEditStaffOpen(false);
    toast({ title: "Profil mis à jour", description: "Les modifications ont été enregistrées." });
  };

  const handleDeleteStaff = async (memberId: string, name: string) => {
    if (!db || isReadOnly || !canManageStaff) return;
    
    if (isSuperAdmin && functions) {
      setIsDeleting(memberId);
      const deleteFn = httpsCallable(functions, "deleteStaffUser");
      try {
        await deleteFn({ uid: memberId });
        toast({ 
          variant: "destructive", 
          title: "Personnel supprimé", 
          description: `${name} a été retiré définitivement du système.` 
        });
      } catch (error: any) {
        console.error("Cloud function deletion failed:", error);
        deleteDocumentNonBlocking(doc(db, "users", memberId));
        toast({ 
          variant: "destructive", 
          title: "Suppression partielle", 
          description: "Le profil Firestore a été supprimé, mais l'accès Auth a pu échouer." 
        });
      } finally {
        setIsDeleting(null);
      }
    } else {
      deleteDocumentNonBlocking(doc(db, "users", memberId));
      toast({ variant: "destructive", title: "Personnel supprimé", description: `${name} a été retiré de la liste.` });
    }
  };

  const handleToggleStatus = async (member: any) => {
    if (!db || isReadOnly || !canManageStaff) return;
    
    const newActiveState = !member.isActive;

    if (isSuperAdmin && functions) {
      setIsSuspending(member.id);
      const suspendFn = httpsCallable(functions, "suspendUser");
      try {
        await suspendFn({ uid: member.id, disabled: !newActiveState });
        toast({ 
          title: newActiveState ? "Accès réactivé" : "Accès suspendu", 
          description: `Le système de sécurité a été mis à jour pour ${member.firstName}.` 
        });
      } catch (error: any) {
        console.error("Cloud function suspension failed:", error);
        updateDocumentNonBlocking(doc(db, "users", member.id), { isActive: newActiveState });
        toast({ 
          title: "Erreur synchronisation", 
          description: "Le statut Firestore a été mis à jour, mais le verrouillage Auth a peut-être échoué." 
        });
      } finally {
        setIsSuspending(null);
      }
    } else {
      updateDocumentNonBlocking(doc(db, "users", member.id), { isActive: newActiveState });
      toast({ 
        title: newActiveState ? "Accès activé" : "Accès suspendu", 
        description: `Le statut de ${member.firstName} a été mis à jour.` 
      });
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin': return { label: "Super Admin", color: "bg-destructive/20 text-destructive border-destructive/30", icon: ShieldAlert };
      case 'admin_hotel': return { label: "Admin Hôtel", color: "bg-orange-500/20 text-orange-500 border-orange-500/30", icon: ShieldAlert };
      case 'manager': return { label: "Manager", color: "bg-primary/20 text-primary border-primary/30", icon: ShieldCheck };
      case 'reception': return { label: "Réception", color: "bg-blue-500/20 text-blue-500 border-blue-500/30", icon: Layout };
      case 'auditor': return { label: "Auditeur", color: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30", icon: Eye };
      case 'staff': return { label: "Personnel", color: "bg-muted text-muted-foreground border-transparent", icon: Briefcase };
      default: return { label: role, color: "bg-muted text-muted-foreground border-transparent", icon: User };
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
            <h1 className="text-xl font-headline font-bold">Équipe & Collaborateurs</h1>
          </div>
          <div className="flex items-center gap-3">
            {canManageStaff && (
              <Button onClick={() => setIsAddStaffOpen(true)} className="bg-primary rounded-full px-6 gap-2 shadow-lg shadow-primary/20">
                <UserPlus className="w-4 h-4" /> Nouveau profil
              </Button>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              placeholder="Rechercher un collaborateur..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full pl-12 bg-card/30 border border-muted rounded-2xl h-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" 
            />
          </div>

          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredStaff.map((member) => {
                const roleInfo = getRoleBadge(member.role);
                const RoleIcon = roleInfo.icon;
                return (
                  <Card key={member.id} className={cn(
                    "group relative overflow-hidden bg-card/30 border-muted hover:border-primary/50 transition-all duration-300 rounded-3xl",
                    (!member.isActive || isDeleting === member.id) && "opacity-60 grayscale-[0.5]"
                  )}>
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <Avatar className="h-16 w-16 border-2 border-muted group-hover:border-primary transition-all shadow-xl">
                          <AvatarFallback className="bg-muted text-xl font-bold uppercase">{member.firstName?.[0]}</AvatarFallback>
                        </Avatar>
                        <Badge variant="outline" className={cn("text-[8px] h-5 px-2 font-black uppercase tracking-widest border-2", roleInfo.color)}>
                          <RoleIcon className="w-3 h-3 mr-1" /> {roleInfo.label}
                        </Badge>
                      </div>
                      <div className="pt-4 space-y-1">
                        <CardTitle className="text-lg font-headline font-bold leading-none">{member.firstName} {member.lastName}</CardTitle>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {member.hotelId || 'Global'}
                        </p>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pb-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="w-3.5 h-3.5 text-primary" />
                          <span className="truncate">{member.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <PhoneIcon className="w-3.5 h-3.5 text-primary" />
                          <span>{member.phone || "N/A"}</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 pb-6 px-6 flex gap-2">
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        className="flex-1 rounded-xl gap-2 text-[10px] font-bold uppercase tracking-widest"
                        onClick={() => {
                          setEditingStaff({...member});
                          setIsEditStaffOpen(true);
                          setShowEditPassword(false);
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" /> {canManageStaff ? "Gérer" : "Voir"}
                      </Button>
                      {canManageStaff && member.id !== user?.uid && (
                        <>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            disabled={isSuspending === member.id}
                            className={cn(
                              "rounded-xl h-9 w-9 transition-all",
                              member.isActive ? "text-accent border-accent/30 hover:bg-accent/10" : "text-primary border-primary/30 hover:bg-primary/10"
                            )}
                            onClick={() => handleToggleStatus(member)}
                          >
                            {isSuspending === member.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Power className="w-4 h-4" />}
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            disabled={isDeleting === member.id}
                            className="rounded-xl h-9 w-9 text-destructive border-destructive/30 hover:bg-destructive/10"
                            onClick={() => handleDeleteStaff(member.id, `${member.firstName} ${member.lastName}`)}
                          >
                            {isDeleting === member.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </Button>
                        </>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Dialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-muted text-card-foreground rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tighter">Nouveau Profil</DialogTitle>
            <DialogDescription>Créez le profil d'un employé. Si l'email existe déjà, le profil existant sera mis à jour.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Prénom *</Label>
                <Input value={newStaff.firstName} onChange={(e) => setNewStaff({...newStaff, firstName: e.target.value})} className="bg-muted/30 border-muted h-11 rounded-xl" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Nom</Label>
                <Input value={newStaff.lastName} onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})} className="bg-muted/30 border-muted h-11 rounded-xl" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">E-mail *</Label>
              <Input type="email" value={newStaff.email} onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} className="bg-muted/30 border-muted h-11 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Téléphone *</Label>
                <Input value={newStaff.phone} onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})} className="bg-muted/30 border-muted h-11 rounded-xl" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Mot de passe *</Label>
                <div className="relative">
                  <Input 
                    type={showAddPassword ? "text" : "password"} 
                    value={newStaff.password} 
                    onChange={(e) => setNewStaff({...newStaff, password: e.target.value})} 
                    className="bg-muted/30 border-muted h-11 rounded-xl pr-10" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword(!showAddPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showAddPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold opacity-60">Rôle réel</Label>
              <Select value={newStaff.role} onValueChange={(val) => setNewStaff({...newStaff, role: val})}>
                <SelectTrigger className="bg-muted/30 border-muted h-11 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-popover border-muted shadow-2xl">
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin_hotel">Admin Hôtel</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="reception">Réception</SelectItem>
                  <SelectItem value="staff">Personnel (Standard)</SelectItem>
                  <SelectItem value="auditor">Auditeur</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddStaffOpen(false)} className="rounded-xl">Annuler</Button>
            <Button onClick={handleAddStaff} className="bg-primary px-8 rounded-xl shadow-lg shadow-primary/20">Enregistrer Profil</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-muted text-card-foreground rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl uppercase tracking-tighter">Édition de Profil</DialogTitle>
          </DialogHeader>
          {editingStaff && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">Prénom</Label>
                  <Input value={editingStaff.firstName} onChange={(e) => setEditingStaff({...editingStaff, firstName: e.target.value})} disabled={!canManageStaff} className="bg-muted/30 border-muted h-11 rounded-xl" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold opacity-60">Nom</Label>
                  <Input value={editingStaff.lastName} onChange={(e) => setEditingStaff({...editingStaff, lastName: e.target.value})} disabled={!canManageStaff} className="bg-muted/30 border-muted h-11 rounded-xl" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Téléphone *</Label>
                <Input value={editingStaff.phone || ""} onChange={(e) => setEditingStaff({...editingStaff, phone: e.target.value})} disabled={!canManageStaff} className="bg-muted/30 border-muted h-11 rounded-xl" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Mot de passe</Label>
                <div className="relative">
                  <Input 
                    type={showEditPassword ? "text" : "password"} 
                    value={editingStaff.password || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, password: e.target.value})} 
                    disabled={!canManageStaff} 
                    className="bg-muted/30 border-muted h-11 rounded-xl pr-10" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword(!showEditPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-0"
                    disabled={!canManageStaff}
                  >
                    {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold opacity-60">Rôle réel</Label>
                <Select value={editingStaff.role} onValueChange={(val) => setEditingStaff({...editingStaff, role: val})} disabled={!canManageStaff}>
                  <SelectTrigger className="bg-muted/30 border-muted h-11 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-popover border-muted shadow-2xl">
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="admin_hotel">Admin Hôtel</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="reception">Réception</SelectItem>
                    <SelectItem value="staff">Personnel (Standard)</SelectItem>
                    <SelectItem value="auditor">Auditeur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditStaffOpen(false)} className="rounded-xl">Fermer</Button>
            {canManageStaff && (
              <Button onClick={handleUpdateStaff} className="bg-primary px-8 rounded-xl shadow-lg shadow-primary/20">Enregistrer les rôles</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
