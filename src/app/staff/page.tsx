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
  Pencil
} from "lucide-react";
import { useState, useMemo } from "react";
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
  
  const [newStaff, setNewStaff] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "reception",
  });

  // Get current user profile to determine hotelId for the query
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: userProfile } = useDoc(userDocRef);

  // Staff query restricted to the current user's hotel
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
      `${member.firstName} ${member.lastName} ${member.email} ${member.role}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [staff, searchQuery]);

  const handleAddStaff = () => {
    if (!db || !userProfile?.hotelId || !newStaff.firstName || !newStaff.email || !newStaff.phone || !newStaff.password) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in all mandatory fields: Name, Email, Phone, and Password.",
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
      description: `${newStaff.firstName} ${newStaff.lastName} has been added to the team.`,
    });
  };

  const handleUpdateStaff = () => {
    if (!db || !editingStaff) return;

    if (!editingStaff.phone || !editingStaff.firstName) {
      toast({
        variant: "destructive",
        title: "Mandatory Fields",
        description: "First Name and Phone Number are required.",
      });
      return;
    }

    updateDocumentNonBlocking(doc(db, "users", editingStaff.id), {
      firstName: editingStaff.firstName,
      lastName: editingStaff.lastName || "",
      phone: editingStaff.phone,
      role: editingStaff.role,
      updatedAt: new Date().toISOString()
    });

    setIsEditStaffOpen(false);
    setEditingStaff(null);
    
    toast({
      title: "Staff Updated",
      description: "Team member details have been updated successfully.",
    });
  };

  const handleToggleStatus = (memberId: string, currentStatus: boolean) => {
    if (!db) return;
    updateDocumentNonBlocking(doc(db, "users", memberId), {
      isActive: !currentStatus,
      updatedAt: new Date().toISOString()
    });
    toast({
      title: "Status Updated",
      description: `Staff member is now ${!currentStatus ? 'active' : 'inactive'}.`,
    });
  };

  const handleDeleteStaff = (memberId: string, name: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "users", memberId));
    toast({
      title: "Member Removed",
      description: `${name} has been removed from the roster.`,
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <ShieldAlert className="w-4 h-4 text-accent" />;
      case 'manager': return <ShieldCheck className="w-4 h-4 text-primary" />;
      default: return <Shield className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Staff Management</h1>
          </div>
          <Dialog open={isAddStaffOpen} onOpenChange={setIsAddStaffOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2 bg-primary text-primary-foreground">
                <UserPlus className="w-4 h-4" /> Add Team Member
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground">
              <DialogHeader>
                <DialogTitle className="font-headline font-bold text-xl">Add Team Member</DialogTitle>
                <DialogDescription>
                  Invite a new staff member to join the property.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-xs font-bold uppercase text-muted-foreground">First Name</Label>
                    <Input 
                      id="firstName" 
                      value={newStaff.firstName || ""} 
                      onChange={(e) => setNewStaff({...newStaff, firstName: e.target.value})} 
                      className="bg-muted/30 border-muted"
                      placeholder="Jane"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-xs font-bold uppercase text-muted-foreground">Last Name</Label>
                    <Input 
                      id="lastName" 
                      value={newStaff.lastName || ""} 
                      onChange={(e) => setNewStaff({...newStaff, lastName: e.target.value})} 
                      className="bg-muted/30 border-muted"
                      placeholder="Doe"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-bold uppercase text-muted-foreground">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={newStaff.email || ""} 
                      onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} 
                      className="bg-muted/30 border-muted"
                      placeholder="jane@hotel.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone Number
                    </Label>
                    <Input 
                      id="phone" 
                      type="tel" 
                      value={newStaff.phone || ""} 
                      onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})} 
                      className="bg-muted/30 border-muted"
                      placeholder="+33 1 23 45 67 89"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Initial Password
                  </Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={newStaff.password || ""} 
                    onChange={(e) => setNewStaff({...newStaff, password: e.target.value})} 
                    className="bg-muted/30 border-muted"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role" className="text-xs font-bold uppercase text-muted-foreground">System Role</Label>
                  <Select value={newStaff.role} onValueChange={(val) => setNewStaff({...newStaff, role: val})}>
                    <SelectTrigger className="bg-muted/30 border-muted">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-muted text-popover-foreground">
                      <SelectItem value="admin">Administrator</SelectItem>
                      <SelectItem value="manager">Hotel Manager</SelectItem>
                      <SelectItem value="reception">Front Desk</SelectItem>
                      <SelectItem value="housekeeping">Housekeeping</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsAddStaffOpen(false)}>Cancel</Button>
                <Button onClick={handleAddStaff} className="bg-primary text-primary-foreground px-6">Add Member</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <div className="flex-1 p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Filter by name, email or role..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card/30 border-muted rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>

          <Card className="bg-card/30 border-muted rounded-2xl overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pl-8 text-muted-foreground">Staff Member</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Role</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Contact</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 text-muted-foreground">Status</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] py-5 pr-8 text-right text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Loading roster...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredStaff.length > 0 ? (
                    filteredStaff.map((member) => (
                      <TableRow key={member.id} className="border-muted hover:bg-muted/10 transition-colors group">
                        <TableCell className="py-5 pl-8">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-foreground">{member.firstName} {member.lastName}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: {member.id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(member.role)}
                            <span className="text-xs capitalize font-medium text-foreground">{member.role}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Mail className="w-3 h-3 opacity-50" />
                              {member.email}
                            </div>
                            {member.phone && (
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                <Phone className="w-2.5 h-2.5 opacity-50" />
                                {member.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-5">
                          <Badge 
                            variant={member.isActive ? "default" : "secondary"} 
                            className={cn(
                              "text-[9px] uppercase font-black px-2 py-0.5 tracking-widest",
                              member.isActive ? "bg-primary/20 text-primary border-none" : "bg-muted text-muted-foreground border-none"
                            )}
                          >
                            {member.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 pr-8 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-popover border-muted text-popover-foreground shadow-xl">
                              <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Manage Staff</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-muted" />
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer gap-2"
                                onClick={() => {
                                  setEditingStaff({...member});
                                  setIsEditStaffOpen(true);
                                }}
                              >
                                <UserCog className="w-3.5 h-3.5" />
                                Edit Permissions
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer gap-2"
                                onClick={() => handleToggleStatus(member.id, member.isActive)}
                              >
                                <Power className="w-3.5 h-3.5" />
                                {member.isActive ? 'Deactivate' : 'Activate'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-muted" />
                              <DropdownMenuItem 
                                className="text-xs cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 gap-2"
                                onClick={() => handleDeleteStaff(member.id, `${member.firstName} ${member.lastName}`)}
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                                Remove from Property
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
                          <p className="text-sm font-medium">{searchQuery ? "No matching team members" : "No team members found"}</p>
                          <p className="text-[10px] uppercase tracking-widest">{searchQuery ? "Try a different search term" : "Add your first staff member to begin"}</p>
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
        <DialogContent className="sm:max-w-[425px] bg-card border-muted text-card-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline font-bold text-xl flex items-center gap-2">
              <Pencil className="w-5 h-5 text-primary" /> Edit Staff Member
            </DialogTitle>
            <DialogDescription>
              Update role and contact information for this team member.
            </DialogDescription>
          </DialogHeader>
          {editingStaff && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-firstName" className="text-xs font-bold uppercase text-muted-foreground">First Name</Label>
                  <Input 
                    id="edit-firstName" 
                    value={editingStaff.firstName || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, firstName: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-lastName" className="text-xs font-bold uppercase text-muted-foreground">Last Name</Label>
                  <Input 
                    id="edit-lastName" 
                    value={editingStaff.lastName || ""} 
                    onChange={(e) => setEditingStaff({...editingStaff, lastName: e.target.value})} 
                    className="bg-muted/30 border-muted"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone" className="text-xs font-bold uppercase text-muted-foreground">Phone Number</Label>
                <Input 
                  id="edit-phone" 
                  value={editingStaff.phone || ""} 
                  onChange={(e) => setEditingStaff({...editingStaff, phone: e.target.value})} 
                  className="bg-muted/30 border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role" className="text-xs font-bold uppercase text-muted-foreground">System Role (Permissions)</Label>
                <Select value={editingStaff.role} onValueChange={(val) => setEditingStaff({...editingStaff, role: val})}>
                  <SelectTrigger className="bg-muted/30 border-muted">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-muted text-popover-foreground">
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="manager">Hotel Manager</SelectItem>
                    <SelectItem value="reception">Front Desk</SelectItem>
                    <SelectItem value="housekeeping">Housekeeping</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => {
              setIsEditStaffOpen(false);
              setEditingStaff(null);
            }}>Cancel</Button>
            <Button onClick={handleUpdateStaff} className="bg-primary text-primary-foreground px-6">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
