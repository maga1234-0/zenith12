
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
  RefreshCw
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
  DialogTrigger,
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

  // Get current user profile for hotel context
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: userProfile } = useDoc(userDocRef);

  // Staff query strictly filtered by hotelId
  const staffQuery = useMemoFirebase(() => {
    if (!db || !user || !userProfile?.hotelId) return null;
    return query(
      collection(db, "users"),
      where("hotelId", "==", userProfile.hotelId)
    );
  }, [db, user, userProfile?.hotelId]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    return staff.filter(member => 
      `${member.firstName || ""} ${member.lastName || ""} ${member.email || ""} ${member.role || ""}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [staff, searchQuery]);

  const handleAddStaff = () => {
    if (!db || !userProfile?.hotelId || !newStaff.firstName || !newStaff.email || !newStaff.phone || !newStaff.password) {
      toast({
        variant: "destructive",
        title: "Information Required",
        description: "Full Name, Email, Phone, and Password are mandatory for all team members.",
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
      title: "Staff Invited",
      description: `${newStaff.firstName} has been added to the property roster.`,
    });
  };

  const handleUpdateStaff = () => {
    if (!db || !editingStaff) return;

    if (!editingStaff.phone || !editingStaff.firstName || !editingStaff.password) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Full Name, Phone, and Password cannot be empty.",
      });
      return;
    }

    updateDocumentNonBlocking(doc(db, "users", editingStaff.id), {
      firstName: editingStaff.firstName,
      lastName: editingStaff.lastName || "",
      phone: editingStaff.phone,
      password: editingStaff.password,
      role: editingStaff.role,
      updatedAt: new Date().toISOString()
    });

    setIsEditStaffOpen(false);
    setEditingStaff(null);
    
    toast({
      title: "Update Successful",
      description: "Staff profile and permissions have been updated.",
    });
  };

  const handleToggleStatus = (memberId: string, currentStatus: boolean) => {
    if (!db) return;
    updateDocumentNonBlocking(doc(db, "users", memberId), {
      isActive: !currentStatus,
      updatedAt: new Date().toISOString()
    });
    toast({
      title: "Status Changed",
      description: `User is now ${!currentStatus ? 'Active' : 'Inactive'}.`,
    });
  };

  const handleDeleteStaff = (memberId: string, name: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "users", memberId));
    toast({
      title: "Staff Removed",
      description: `${name} is no longer part of the system.`,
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
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <UserCog className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-xl font-headline font-bold">Staff Directory</h1>
          </div>
          
          <Dialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 gap-2">
                <UserPlus className="w-4 h-4" />
                <span>Add Team Member</span>
              </Button>
            </DialogTrigger>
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
                      className="bg-muted/30 border-muted h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Last Name</Label>
                    <Input 
                      value={newStaff.lastName || ""} 
                      onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})} 
                      className="bg-muted/30 border-muted h-9"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Email Address</Label>
                  <Input 
                    type="email" 
                    value={newStaff.email || ""} 
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} 
                    className="bg-muted/30 border-muted h-9"
                    placeholder="staff@hotel.com"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone
                    </Label>
                    <Input 
                      value={newStaff.phone || ""} 
                      onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})} 
                      className="bg-muted/30 border-muted h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Password
                    </Label>
                    <Input 
                      type="password" 
                      value={newStaff.password || ""} 
                      onChange={(e) => setNewStaff({...newStaff, password: e.target.value})} 
                      className="bg-muted/30 border-muted h-9"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">System Role</Label>
                  <Select value={newStaff.role} onValueChange={(val) => setNewStaff({...newStaff, role: val})}>
                    <SelectTrigger className="bg-muted/30 border-muted h-9">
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
                <Button variant="ghost" size="sm" onClick={() => setIsAddStaffOpen(false)}>Cancel</Button>
                <Button onClick={handleAddStaff} size="sm" className="bg-primary px-8">Confirm</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <div className="flex-1 p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search team by name, role or email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-card/30 border-muted rounded-full focus-visible:ring-primary/50"
              />
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="h-9 px-4 rounded-full border-muted bg-card/50">
                {filteredStaff.length} active members
              </Badge>
            </div>
          </div>

          <Card className="rounded-2xl border-muted bg-card/30 overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pl-8 text-muted-foreground">Staff Member</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Role</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Contact</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Status</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pr-8 text-right text-muted-foreground">Management</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Accessing Roster...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredStaff.length > 0 ? (
                    filteredStaff.map((member) => (
                      <TableRow key={member.id} className="border-muted hover:bg-muted/10 transition-colors group">
                        <TableCell className="py-5 pl-8 font-bold text-sm">
                          {member.firstName} {member.lastName}
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(member.role)}
                            <span className="text-xs capitalize">{member.role}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-1 text-[11px] text-muted-foreground">
                            <span className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> {member.email}</span>
                            <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> {member.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <Badge 
                            variant={member.isActive ? "default" : "secondary"} 
                            className={cn(
                              "text-[9px] uppercase font-black px-2 py-0.5 tracking-tighter",
                              member.isActive ? "bg-primary/20 text-primary border-none" : "bg-muted text-muted-foreground border-none"
                            )}
                          >
                            {member.isActive ? "On Duty" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 pr-8 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-popover border-muted shadow-2xl">
                              <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-muted" />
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
                                onClick={() => handleToggleStatus(member.id, member.isActive)}
                              >
                                <Power className="w-3.5 h-3.5" /> {member.isActive ? 'Deactivate' : 'Activate'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-muted" />
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 gap-2"
                                onClick={() => handleDeleteStaff(member.id, `${member.firstName} ${member.lastName}`)}
                              >
                                <UserMinus className="w-3.5 h-3.5" /> Remove Staff
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2 opacity-50">
                          <Shield className="w-10 h-10" />
                          <p className="text-sm font-medium">Roster is empty</p>
                          <p className="text-[10px] uppercase tracking-widest">No matching team members found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Staff Dialog */}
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
                    className="bg-muted/30 border-muted h-9"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Last Name</Label>
                  <Input 
                    value={editingStaff.lastName || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, lastName: e.target.value})} 
                    className="bg-muted/30 border-muted h-9"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone
                  </Label>
                  <Input 
                    value={editingStaff.phone || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, phone: e.target.value})} 
                    className="bg-muted/30 border-muted h-9"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Password
                  </Label>
                  <Input 
                    type="password" 
                    value={editingStaff.password || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, password: e.target.value})} 
                    className="bg-muted/30 border-muted h-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest opacity-70">System Role</Label>
                <Select value={editingStaff.role} onValueChange={(val) => setEditingStaff({...editingStaff, role: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted h-9">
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
            <Button variant="ghost" size="sm" onClick={() => setIsEditStaffOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStaff} size="sm" className="bg-primary px-8">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
