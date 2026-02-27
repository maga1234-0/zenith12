
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Bell, UserCircle, Info, AlertTriangle, ShieldAlert, Loader2, TrendingUp, FileText, LogOut, Settings, Check, BedDouble, CheckCircle2, User, Droplets, Wrench, Trash2, Building2 } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc, useAuth, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, collectionGroup, doc, orderBy, limit } from "firebase/firestore";
import { useSettings } from "@/context/settings-context";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DEFAULT_HOTEL_ID = "zenith-01";

export default function Dashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { currencySymbol, settings, t, localeCode } = useSettings();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showGlobalView, setShowGlobalView] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);
  
  // Use assigned hotelId, or fallback to default if 'global' is just a role flag
  const hotelId = useMemo(() => {
    if (!profile) return DEFAULT_HOTEL_ID;
    if (profile.hotelId === 'global') return DEFAULT_HOTEL_ID;
    return profile.hotelId || DEFAULT_HOTEL_ID;
  }, [profile]);

  // Fetch specific hotel info
  const hotelDocRef = useMemoFirebase(() => {
    if (!db || !hotelId) return null;
    return doc(db, 'hotels', hotelId);
  }, [db, hotelId]);
  const { data: hotelData } = useDoc(hotelDocRef);

  // Real-time notifications
  const notifQuery = useMemoFirebase(() => {
    if (!db || !user || !profile || !hotelId) return null;
    
    // Only use collectionGroup if explicitly in global mode and is super_admin
    const useGroup = showGlobalView && profile.role === 'super_admin';
    const path = useGroup 
      ? collectionGroup(db, "notifications") 
      : collection(db, "hotels", hotelId, "notifications");
    
    return query(path, orderBy("createdAt", "desc"), limit(20));
  }, [db, user, profile, hotelId, showGlobalView]);

  const { data: notifications, isLoading: notifsLoading } = useCollection(notifQuery);

  const unreadCount = useMemo(() => {
    return notifications?.length || 0;
  }, [notifications]);

  const roomsQuery = useMemoFirebase(() => {
    if (!db || !user || !profile || !hotelId) return null;
    
    const useGroup = showGlobalView && profile.role === 'super_admin';
    if (useGroup) {
      return query(collectionGroup(db, "rooms"));
    }
    return query(collection(db, "hotels", hotelId, "rooms"));
  }, [db, user, profile, hotelId, showGlobalView]);

  const resQuery = useMemoFirebase(() => {
    if (!db || !user || !profile || !hotelId) return null;
    
    const useGroup = showGlobalView && profile.role === 'super_admin';
    if (useGroup) {
      return query(collectionGroup(db, "reservations"));
    }
    return query(collection(db, "hotels", hotelId, "reservations"));
  }, [db, user, profile, hotelId, showGlobalView]);

  const { data: rooms, isLoading: roomsLoading } = useCollection(roomsQuery);
  const { data: reservations, isLoading: resLoading } = useCollection(resQuery);

  const deleteNotification = (id: string) => {
    if (!db || !hotelId) return;
    // In global mode, we'd need the specific path, but for now we delete from current hotel context
    deleteDocumentNonBlocking(doc(db, "hotels", hotelId, "notifications", id));
  };

  const deleteAllNotifications = () => {
    if (!notifications || !db || !hotelId) return;
    notifications.forEach(n => {
      deleteNotification(n.id);
    });
    toast({
      title: "Notifications effacées",
      description: "Toutes les alertes ont été supprimées.",
    });
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'error': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-accent" />;
      default: return <Info className="w-4 h-4 text-primary" />;
    }
  };

  const handleExportPDF = () => {
    toast({
      title: "Export",
      description: "Génération de l'audit PDF en cours.",
    });
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const filteredReservations = useMemo(() => {
    if (!reservations) return [];
    
    return reservations.filter(res => 
      !searchQuery || 
      res.guestName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.status?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.id?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [reservations, searchQuery]);

  const roomStats = useMemo(() => {
    if (!rooms) return { available: 0, occupied: 0, dirty: 0, maintenance: 0, total: 0 };
    return {
      available: rooms.filter(r => r.status === 'available').length,
      occupied: rooms.filter(r => r.status === 'occupied').length,
      dirty: rooms.filter(r => r.status === 'dirty').length,
      maintenance: rooms.filter(r => r.status === 'maintenance').length,
      total: rooms.length
    };
  }, [rooms]);

  const chartData = useMemo(() => {
    const days = localeCode.includes('en') ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const totalRoomsCount = rooms?.length || 1;

    if (!reservations || reservations.length === 0) {
      return days.map(day => ({ name: day, rev: 0, occupancy: 0 }));
    }

    const revenueByDay = new Array(7).fill(0);
    const occupancyCountByDay = new Array(7).fill(0);
    
    reservations.forEach(res => {
      const date = res.createdAt?.toDate ? res.createdAt.toDate() : (res.createdAt ? new Date(res.createdAt) : null);
      if (date) {
        const dayIndex = (date.getDay() + 6) % 7;
        if (res.status === 'Terminé') {
          revenueByDay[dayIndex] += Number(res.amount) || 0;
        }
        if (res.status !== 'Annulée') {
          occupancyCountByDay[dayIndex] += 1;
        }
      }
    });

    return days.map((day, i) => ({
      name: day,
      rev: revenueByDay[i],
      occupancy: Math.round(Math.min((occupancyCountByDay[i] / totalRoomsCount) * 100, 100))
    }));
  }, [reservations, rooms, localeCode]);

  const formatTime = (createdAt: any) => {
    if (!createdAt) return "";
    const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return date.toLocaleDateString();
  };

  if (roomsLoading || resLoading || !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  const isSuperAdmin = profile?.role === 'super_admin';

  return (
    <div className="flex min-h-screen bg-background print:bg-white">
      <div className="print:hidden">
        <Sidebar />
      </div>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40 print:hidden">
          <div className="flex items-center gap-4 w-1/3">
            <div className="relative w-full max-sm:hidden max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder={t('global_search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-muted/30 border-muted rounded-full pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
              />
            </div>
            {isSuperAdmin && (
              <Button 
                variant={showGlobalView ? "default" : "outline"} 
                size="sm" 
                onClick={() => setShowGlobalView(!showGlobalView)}
                className="text-[10px] uppercase rounded-full h-8 px-3"
              >
                {showGlobalView ? t('group_view') : "Vue Locale"}
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative group">
                  <Bell className="w-5 h-5 group-hover:text-primary transition-colors" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-background animate-pulse" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0 bg-card border-muted shadow-2xl mr-4" align="end">
                <div className="p-4 border-b flex justify-between items-center bg-muted/20">
                  <h3 className="font-headline font-bold text-sm">{t('notifications')}</h3>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={deleteAllNotifications} className="h-6 text-[9px] uppercase font-bold px-2 rounded-full hover:bg-destructive/10 text-destructive">
                        Tout effacer
                      </Button>
                    )}
                    <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                      {unreadCount}
                    </span>
                  </div>
                </div>
                <div className="max-h-[400px] overflow-y-auto no-scrollbar">
                  {notifications && notifications.length > 0 ? (
                    notifications.map((alert) => (
                      <div 
                        key={alert.id} 
                        onClick={() => deleteNotification(alert.id)}
                        className="p-4 border-b border-muted/50 cursor-pointer hover:bg-muted/10 transition-colors flex gap-3 group/item"
                      >
                        <div className="mt-1">{getAlertIcon(alert.severity)}</div>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <p className="text-xs font-bold">{alert.title}</p>
                            <span className="text-[10px] text-muted-foreground">{formatTime(alert.createdAt)}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-tight">{alert.message}</p>
                        </div>
                        <div className="opacity-0 group-hover/item:opacity-100 transition-opacity">
                          <Check className="w-3.5 h-3.5 text-primary" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-muted-foreground italic text-xs">
                      Aucune notification pour le moment.
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>

            <div className="h-8 w-[1px] bg-muted mx-2" />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 hover:bg-muted/30 px-3 py-1.5 rounded-xl transition-all">
                  <div className="text-right max-sm:hidden">
                    <p className="text-xs font-semibold">{profile?.firstName || 'User'}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{profile?.role?.replace('_', ' ') || 'Admin'}</p>
                  </div>
                  <UserCircle className="w-8 h-8 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-muted shadow-2xl">
                <DropdownMenuLabel className="font-headline font-bold">{t('my_account')}</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-muted" />
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer gap-2">
                    <Settings className="w-4 h-4" /> {t('settings')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-muted" />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive gap-2">
                  <LogOut className="w-4 h-4" /> {t('logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="hidden print:block p-8 border-b-4 border-slate-900 mb-8">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-headline font-black uppercase tracking-tighter">{settings.systemName}</h1>
              <p className="text-sm font-bold text-slate-500 tracking-[0.3em] uppercase">
                {showGlobalView ? 'Audit de Performance Groupe' : `Audit de Performance : ${hotelData?.name || settings.systemName}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase text-slate-400">Date de l'Audit</p>
              <p className="text-sm font-mono font-bold text-slate-900">
                {mounted ? new Date().toLocaleDateString(localeCode, { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar print:p-0">
          <div className="flex justify-between items-end print:hidden">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-3xl font-headline font-bold text-foreground">{t('dashboard')}</h2>
                {hotelData?.name && !showGlobalView && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 gap-1.5">
                    <Building2 className="w-3 h-3" /> {hotelData.name}
                  </Badge>
                )}
                {showGlobalView && (
                  <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20 gap-1.5">
                    <TrendingUp className="w-3 h-3" /> Vue Consolidée (Groupe)
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mt-1 text-sm">
                {showGlobalView ? 'Analyse de l\'ensemble du portefeuille en temps réel.' : `Performances actuelles de votre établissement.`}
              </p>
            </div>
            <Button 
              onClick={handleExportPDF}
              variant="outline" 
              size="sm" 
              className="bg-card/50 text-xs font-bold uppercase tracking-widest gap-2 rounded-full border-muted"
            >
              <FileText className="w-4 h-4" />
              {t('download_report')}
            </Button>
          </div>

          <StatsGrid rooms={rooms || []} reservations={reservations || []} />

          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3 print:grid-cols-1 print:gap-12">
            <Card className="lg:col-span-2 bg-card/30 border-muted relative overflow-hidden group print:border-none print:bg-white print:shadow-none">
              <CardHeader className="flex flex-row items-center justify-between border-b border-muted/50 pb-6 print:border-b-2 print:border-black">
                <div>
                  <CardTitle className="text-lg font-headline font-bold print:text-black">{t('weekly_analysis')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1 print:text-black">Revenus vs Taux d'Occupation %</p>
                </div>
                <div className="flex items-center gap-4 print:hidden">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Revenus</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-accent" />
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Occupation %</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[350px] pt-8 print:h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorOcc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" opacity={0.2} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
                      formatter={(value: any, name: string) => {
                        if (name === 'rev') return [`${currencySymbol}${value}`, 'Revenu'];
                        return [`${value}%`, 'Occupation %'];
                      }}
                    />
                    <Area type="monotone" dataKey="occupancy" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorOcc)" />
                    <Area type="monotone" dataKey="rev" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-card/30 border-muted print:border-none print:bg-white print:shadow-none">
                <CardHeader>
                  <CardTitle className="text-lg font-headline flex items-center gap-2 print:text-black">
                    <BedDouble className="w-5 h-5 text-primary" /> État du parc hôtelier
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="h-3 w-full bg-muted rounded-full overflow-hidden flex shadow-inner">
                    <div className="h-full bg-primary transition-all" style={{ width: `${(roomStats.available / Math.max(roomStats.total, 1)) * 100 || 0}%` }} />
                    <div className="h-full bg-accent transition-all" style={{ width: `${(roomStats.occupied / Math.max(roomStats.total, 1)) * 100 || 0}%` }} />
                    <div className="h-full bg-destructive transition-all" style={{ width: `${(roomStats.dirty / Math.max(roomStats.total, 1)) * 100 || 0}%` }} />
                    <div className="h-full bg-slate-500 transition-all" style={{ width: `${(roomStats.maintenance / Math.max(roomStats.total, 1)) * 100 || 0}%` }} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/10">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Disponibles</p>
                        <p className="text-lg font-headline font-bold">{roomStats.available}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-accent/5 rounded-xl border border-accent/10">
                      <User className="w-4 h-4 text-accent" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Occupées</p>
                        <p className="text-lg font-headline font-bold">{roomStats.occupied}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-destructive/5 rounded-xl border border-destructive/10">
                      <Droplets className="w-4 h-4 text-destructive" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">À nettoyer</p>
                        <p className="text-lg font-headline font-bold">{roomStats.dirty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-xl border border-muted-foreground/10">
                      <Wrench className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Maintenance</p>
                        <p className="text-lg font-headline font-bold">{roomStats.maintenance}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <Link href="/inventory">
                      <Button variant="ghost" className="w-full text-[10px] uppercase font-bold tracking-widest text-primary hover:bg-primary/5">
                        Détail de l'inventaire
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <RecentActivity reservations={filteredReservations} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
