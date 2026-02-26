"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";
import { 
  LayoutDashboard, 
  CalendarDays, 
  BedDouble, 
  Users, 
  Wand2, 
  ClipboardList, 
  BarChart3, 
  Settings, 
  ShieldCheck,
  CreditCard,
  Building2,
  ListRestart,
  UserCheck,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarDays, label: "Reservations", href: "/reservations" },
  { icon: BedDouble, label: "Inventory", href: "/inventory" },
  { icon: Users, label: "Guest CRM", href: "/crm" },
  { icon: UserCheck, label: "Staff Roster", href: "/staff" },
  { icon: Wand2, label: "AI Insights", href: "/ai-insights" },
  { icon: ClipboardList, label: "Housekeeping", href: "/housekeeping" },
  { icon: ListRestart, label: "Operations Log", href: "/activity" },
  { icon: CreditCard, label: "Finance", href: "/finance" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
  { icon: Building2, label: "Establishments", href: "/hotels" },
  { icon: ShieldCheck, label: "Security", href: "/security" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);

  const NavContent = ({ mobile = false }) => (
    <div className={cn("flex flex-col h-full", mobile ? "bg-card" : "bg-card border-r")}>
      <div className="p-6 border-b flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <span className="text-primary-foreground font-headline font-bold text-xl">
            {settings.systemName[0]}
          </span>
        </div>
        <div className="overflow-hidden">
          <h1 className="font-headline font-bold text-lg leading-none truncate">{settings.systemName}</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">PMS Generation II</p>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 no-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all group",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform",
                isActive ? "text-primary" : "group-hover:scale-110"
              )} />
              <span className="text-sm font-medium">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t mt-auto">
        <Link
          href="/settings"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col h-screen sticky top-0 overflow-hidden">
        <NavContent />
      </aside>

      {/* Mobile Trigger */}
      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button size="icon" className="h-14 w-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-none">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation Menu</SheetTitle>
            </SheetHeader>
            <NavContent mobile />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}