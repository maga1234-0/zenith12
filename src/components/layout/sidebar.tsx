
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";
import { 
  LayoutDashboard, 
  CalendarDays, 
  BedDouble, 
  Users, 
  ClipboardList, 
  BarChart3, 
  Settings, 
  ShieldCheck,
  CreditCard,
  Building2,
  ListRestart,
  UserCheck,
  Menu,
  ChevronLeft,
  ChevronRight,
  LogOut
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useUser, useDoc, useMemoFirebase, useFirestore, useAuth } from "@/firebase";
import { doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const navItems = [
  { icon: LayoutDashboard, labelKey: "dashboard", href: "/", roles: ['super_admin', 'admin_hotel', 'manager', 'reception', 'staff', 'auditor'] },
  { icon: CalendarDays, labelKey: "reservations", href: "/reservations", roles: ['super_admin', 'admin_hotel', 'manager', 'reception', 'auditor'] },
  { icon: BedDouble, labelKey: "inventory", href: "/inventory", roles: ['super_admin', 'admin_hotel', 'manager', 'reception', 'staff', 'auditor'] },
  { icon: Users, labelKey: "crm", href: "/crm", roles: ['super_admin', 'admin_hotel', 'manager', 'reception', 'auditor'] },
  { icon: UserCheck, labelKey: "staff", href: "/staff", roles: ['super_admin', 'admin_hotel', 'manager', 'auditor'] },
  { icon: ClipboardList, labelKey: "housekeeping", href: "/housekeeping", roles: ['super_admin', 'admin_hotel', 'manager', 'auditor', 'reception'] },
  { icon: ListRestart, labelKey: "activity", href: "/activity", roles: ['super_admin', 'admin_hotel', 'manager', 'auditor'] },
  { icon: CreditCard, labelKey: "finance", href: "/finance", roles: ['super_admin', 'admin_hotel', 'manager', 'auditor', 'reception'] },
  { icon: BarChart3, labelKey: "analytics", href: "/analytics", roles: ['super_admin', 'admin_hotel', 'manager', 'auditor'] },
  { icon: Building2, labelKey: "hotels", href: "/hotels", roles: ['super_admin', 'admin_hotel'] },
  { icon: ShieldCheck, labelKey: "security", href: "/security", roles: ['super_admin', 'admin_hotel', 'auditor', 'reception'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, t } = useSettings();
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fallbackLogo = PlaceHolderImages.find(img => img.id === 'system-logo');
  const dynamicLogoUrl = settings.logos?.primary?.url;

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profile } = useDoc(userDocRef);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("sidebar_collapsed");
    if (saved) setIsCollapsed(JSON.parse(saved));
  }, []);

  const toggleCollapse = () => {
    const nextState = !isCollapsed;
    setIsCollapsed(nextState);
    localStorage.setItem("sidebar_collapsed", JSON.stringify(nextState));
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (!mounted) return null;

  const NavContent = ({ mobile = false }) => (
    <div className={cn(
      "flex flex-col h-full transition-all duration-300", 
      mobile ? "bg-card" : "bg-card border-r"
    )}>
      <div className={cn(
        "p-6 border-b flex items-center gap-3 transition-all",
        !mobile && isCollapsed ? "px-4 justify-center" : "px-6"
      )}>
        <div className="w-10 h-10 rounded-xl bg-[#111] flex items-center justify-center shrink-0 shadow-lg shadow-primary/5 overflow-hidden border border-accent/10 relative">
          <Image 
            src={dynamicLogoUrl || fallbackLogo?.imageUrl || ""} 
            alt="Logo" 
            width={40} 
            height={40} 
            className="object-cover w-full h-full"
            data-ai-hint="corporate monogram"
          />
        </div>
        {(!isCollapsed || mobile) && (
          <div className="overflow-hidden animate-in fade-in slide-in-from-left-2 duration-300">
            <h1 className="font-headline font-bold text-lg leading-none truncate uppercase tracking-tighter">{settings.systemName}</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Path to Excellence</p>
          </div>
        )}
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 no-scrollbar">
        <TooltipProvider delayDuration={0}>
          {navItems
            .filter(item => !profile?.role || item.roles.includes(profile.role))
            .map((item) => {
              const isActive = pathname === item.href;
              const label = t(item.labelKey);
              const linkContent = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all group relative",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    !mobile && isCollapsed && "justify-center px-2"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5 transition-transform",
                    isActive ? "text-primary" : "group-hover:scale-110"
                  )} />
                  {(!isCollapsed || mobile) && (
                    <span className="text-sm font-medium truncate">{label}</span>
                  )}
                  {isActive && !isCollapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                  {isActive && isCollapsed && !mobile && (
                    <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
                  )}
                </Link>
              );

              if (!mobile && isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" className="font-medium">{label}</TooltipContent>
                  </Tooltip>
                );
              }

              return linkContent;
            })}
        </TooltipProvider>
      </nav>

      <div className="mt-auto border-t">
        {!mobile && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleCollapse}
            className="w-full rounded-none h-12 text-muted-foreground hover:bg-muted border-b"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 mr-2" />}
            {!isCollapsed && <span className="text-xs uppercase font-bold tracking-widest">{t('settings')}</span>}
          </Button>
        )}
        
        <Link
          href="/settings"
          onClick={() => setIsOpen(false)}
          className={cn(
            "flex items-center gap-3 px-7 py-5 text-muted-foreground hover:text-foreground transition-colors",
            !mobile && isCollapsed && "justify-center px-4"
          )}
        >
          <Settings className="w-5 h-5" />
          {(!isCollapsed || mobile) && <span className="text-sm font-medium">{t('settings')}</span>}
        </Link>

        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 px-7 py-5 w-full text-destructive hover:bg-destructive/5 transition-all border-t border-muted/30",
            !mobile && isCollapsed && "justify-center px-4"
          )}
        >
          <LogOut className="w-5 h-5" />
          {(!isCollapsed || mobile) && <span className="text-sm font-medium">{t('logout')}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 overflow-hidden transition-all duration-300",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <NavContent />
      </aside>

      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button size="icon" className="h-14 w-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-none">
            <SheetHeader className="sr-only">
              <SheetTitle>Menu de navigation</SheetTitle>
            </SheetHeader>
            <NavContent mobile />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
