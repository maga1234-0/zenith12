"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  Search, 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Mail, 
  Loader2, 
  MoreHorizontal, 
  Phone, 
  Lock,
  UserMinus,
  UserCog,
  Power,
  Pencil,
  RefreshCw,
  MoreVertical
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
  
  const [newStaff, setNewStaff] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "reception",
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: userProfile } = useDoc(userDocRef);

  const staffQuery = useMemoFirebase(() => {
    if (!db || !userProfile?.hotelId) return null;
    return query(
      collection(db, "users"),
      where("hotelId", "==", userProfile.hotelId)
    );
  }, [db, userProfile?.hotelId]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    return staff.filter(member => {
      const searchStr = `${member.firstName || ""} ${member.lastName || ""} ${member.email || ""} ${member.role || ""}`.toLowerCase();
      return searchStr.includes(searchQuery.toLowerCase());
    });
  }, [staff, searchQuery]);

  const handleAddStaff = () => {
    if (!db || !userProfile?.hotelId || !newStaff.firstName || !newStaff.email || !newStaff.phone || !newStaff.password) {
      toast({
        variant: "destructive",
        title: "Information Required",
        description: "First Name, Email, Phone, and Password are mandatory.",
      });
      return;
    }

    const staffId = `staff-${Math.random().toString(36).substr(2, 9)}`;
    const staffData = {
      id: staffId,
      hotelId: userProfile.hotelId,
      firstName: newStaff.firstName,
      lastName: newStaff.lastName,
      email: newStaff.email,
      phone: newStaff.phone,
      password: newStaff.password,
      role: newStaff.role,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDocumentNonBlocking(doc(db, "users", staffId), staffData, { merge: true });

    setIsAddStaffOpen(false);
    setNewStaff({ firstName: "", lastName: "", email: "", phone: "", password: "", role: "reception" });
    
    toast({
      title: "Staff Added",
      description: `${newStaff.firstName} has been successfully added.`,
    });
  };

  const handleUpdateStaff = () => {
    if (!db || !editingStaff) return;

    updateDocumentNonBlocking(doc(db, "users", editingStaff.id), {
      firstName: editingStaff.firstName || "",
      lastName: editingStaff.lastName || "",
      phone: editingStaff.phone || "",
      password: editingStaff.password || "",
      role: editingStaff.role || "reception",
      updatedAt: new Date().toISOString()
    });

    setIsEditStaffOpen(false);
    setEditingStaff(null);
    
    toast({
      title: "Staff Updated",
      description: "Permissions and profile information synchronized.",
    });
  };

  const handleToggleStatus = (member: any) => {
    if (!db) return;
    updateDocumentNonBlocking(doc(db, "users", member.id), {
      isActive: !member.isActive,
      updatedAt: new Date().toISOString()
    });
    toast({
      title: "Status Toggled",
      description: `${member.firstName} is now ${!member.isActive ? 'active' : 'inactive'}.`,
    });
  };

  const handleDeleteStaff = (member: any) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "users", member.id));
    toast({
      title: "Staff Removed",
      description: `${member.firstName} has been deleted from the roster.`,
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <ShieldAlert className="w-4 h-4 text-accent" />;
      case 'manager': return <ShieldCheck className="w-4 h-4 text-primary" />;
      default: return <Shield className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (!isMounted) return null;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg hidden sm:block">
              <UserCog className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-lg sm:text-xl font-headline font-bold truncate">Staff Roster</h1>
          </div>
          
          <Button 
            onClick={() => setIsAddStaffOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4 sm:px-6 gap-2 h-9 sm:h-10"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Member</span>
            <span className="sm:hidden text-xs">Add</span>
          </Button>
        </header>

        <div className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name, role, email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-card/30 border-muted rounded-full focus-visible:ring-primary/50 text-sm h-10"
              />
            </div>
          </div>

          <Card className="rounded-2xl border-muted bg-card/30 overflow-hidden shadow-sm">
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pl-8 text-muted-foreground">Member</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground hidden md:table-cell">Role</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground hidden lg:table-cell">Contact</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Status</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pr-8 text-right text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50 mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : filteredStaff.length > 0 ? (
                    filteredStaff.map((member) => (
                      <TableRow key={member.id} className="border-muted hover:bg-muted/10 transition-colors">
                        <TableCell className="py-5 pl-8">
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">{member.firstName} {member.lastName}</span>
                            <span className="text-[10px] text-muted-foreground md:hidden">{member.role}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(member.role)}
                            <span className="text-xs capitalize">{member.role}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 hidden lg:table-cell">
                          <div className="flex flex-col text-[11px] text-muted-foreground">
                            <span>{member.email}</span>
                            <span>{member.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <Badge 
                            variant={member.isActive ? "default" : "secondary"} 
                            className={cn(
                              "text-[9px] uppercase font-black px-2 py-0.5 tracking-tighter border-none",
                              member.isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                            )}
                          >
                            {member.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 pr-8 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-card border-muted shadow-2xl">
                              <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Manage Staff</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer gap-2"
                                onClick={() => {
                                  setEditingStaff({...member});
                                  setIsEditStaffOpen(true);
                                }}
                              >
                                <Pencil className="w-3.5 h-3.5" /> Edit Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer gap-2"
                                onClick={() => handleToggleStatus(member)}
                              >
                                <Power className="w-3.5 h-3.5" /> {member.isActive ? 'Deactivate' : 'Activate'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer text-destructive focus:text-destructive gap-2"
                                onClick={() => handleDeleteStaff(member)}
                              >
                                <UserMinus className="w-3.5 h-3.5" /> Remove Member
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                        <p className="text-sm font-medium">No team members found</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Add Member Dialog */}
      <Dialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen}>
        <DialogContent className="sm:max-w-[450px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">New Staff Member</DialogTitle>
            <DialogDescription>Assign credentials and system role for your new staff member.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">First Name</Label>
                <Input 
                  value={newStaff.firstName || ""} 
                  onChange={(e) => setNewStaff({...newStaff, firstName: e.target.value})} 
                  className="bg-muted/30 border-muted"
                  placeholder="e.g. John"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Last Name</Label>
                <Input 
                  value={newStaff.lastName || ""} 
                  onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})} 
                  className="bg-muted/30 border-muted"
                  placeholder="e.g. Doe"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Email Address</Label>
              <Input 
                type="email" 
                value={newStaff.email || ""} 
                onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} 
                className="bg-muted/30 border-muted"
                placeholder="staff@hotel.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Phone Number</Label>
                <Input 
                  value={newStaff.phone || ""} 
                  onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})} 
                  className="bg-muted/30 border-muted"
                  placeholder="+33..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Password</Label>
                <Input 
                  type="password" 
                  value={newStaff.password || ""} 
                  onChange={(e) => setNewStaff({...newStaff, password: e.target.value})} 
                  className="bg-muted/30 border-muted"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">System Role</Label>
              <Select value={newStaff.role} onValueChange={(val) => setNewStaff({...newStaff, role: val})}>
                <SelectTrigger className="bg-muted/30 border-muted">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-muted text-popover-foreground">
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="reception">Reception</SelectItem>
                  <SelectItem value="housekeeping">Housekeeping</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddStaffOpen(false)}>Cancel</Button>
            <Button onClick={handleAddStaff} className="bg-primary px-8">Confirm Addition</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditStaffOpen} onOpenChange={setIsEditStaffOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl">Edit Staff Profile</DialogTitle>
            <DialogDescription>Update contact information and system permissions.</DialogDescription>
          </DialogHeader>
          {editingStaff && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">First Name</Label>
                  <Input 
                    value={editingStaff.firstName || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, firstName: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Last Name</Label>
                  <Input 
                    value={editingStaff.lastName || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, lastName: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Phone</Label>
                  <Input 
                    value={editingStaff.phone || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, phone: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Password</Label>
                  <Input 
                    type="password" 
                    value={editingStaff.password || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, password: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">System Role</Label>
                <Select value={editingStaff.role} onValueChange={(val) => setEditingStaff({...editingStaff, role: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-muted text-popover-foreground">
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="reception">Reception</SelectItem>
                    <SelectItem value="housekeeping">Housekeeping</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditStaffOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStaff} className="bg-primary px-8">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}