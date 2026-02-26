
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bed, TrendingUp, DollarSign, Banknote, ShieldAlert } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useSettings } from "@/context/settings-context";
import { useUser, useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";

interface StatsGridProps {
  rooms: any[];
  reservations: any[];
}

export function StatsGrid({ rooms, reservations }: StatsGridProps) {
  const { currencySymbol } = useSettings();
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profile } = useDoc(userDocRef);
  
  const role = profile?.role || 'staff';
  const isBasicView = role === 'staff';

  const calculations = useMemo(() => {
    if (!mounted) return [];

    const totalRooms = rooms.length || 1;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const dirtyRooms = rooms.filter(r => r.status === 'dirty').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
    const occupancyRate = (occupiedRooms / totalRooms) * 100;
    
    if (isBasicView) {
      return [
        {
          title: "Taux d'occupation",
          value: `${occupancyRate.toFixed(1)}%`,
          trend: `${occupiedRooms} chambres occupées`,
          icon: Bed,
          color: "text-primary",
        },
        {
          title: "Chambres à nettoyer",
          value: dirtyRooms,
          trend: "Tâches Housekeeping",
          icon: Bed,
          color: "text-destructive",
        },
        {
          title: "En Maintenance",
          value: maintenanceRooms,
          trend: "Interventions techniques",
          icon: ShieldAlert,
          color: "text-accent",
        }
      ];
    }

    // Revenue logic: Only count "Terminé" (confirmed/paid in finance)
    const confirmedReservations = reservations.filter(r => r.status === 'Terminé');
    const confirmedRevenue = confirmedReservations.reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    
    // ADR and RevPAR are now based on confirmed revenue as per user request
    const adr = occupiedRooms > 0 ? confirmedRevenue / occupiedRooms : 0;
    const revPar = totalRooms > 0 ? confirmedRevenue / totalRooms : 0;

    return [
      {
        title: "Taux d'occupation",
        value: `${occupancyRate.toFixed(1)}%`,
        trend: occupiedRooms > 0 ? "Données en direct" : "Aucun client",
        icon: Bed,
        color: "text-primary",
      },
      {
        title: "Revenus Encaissés",
        value: `${currencySymbol}${confirmedRevenue.toLocaleString()}`,
        trend: "Confirmé en Finance",
        icon: Banknote,
        color: "text-accent",
      },
      {
        title: "ADR (Prix moyen)",
        value: `${currencySymbol}${adr.toFixed(2)}`,
        trend: "Basé sur encaissements",
        icon: DollarSign,
        color: "text-chart-2",
      },
      {
        title: "RevPAR",
        value: `${currencySymbol}${revPar.toFixed(2)}`,
        trend: "Revenu/chambre confirmé",
        icon: TrendingUp,
        color: "text-chart-3",
      },
    ];
  }, [rooms, reservations, currencySymbol, mounted, isBasicView]);

  if (!mounted) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-card/50 backdrop-blur-sm border-muted h-24 animate-pulse">
            <CardContent className="h-full bg-muted/20" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={cn(
      "grid gap-4",
      isBasicView ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"
    )}>
      {calculations.map((stat) => (
        <Card key={stat.title} className="bg-card/50 backdrop-blur-sm border-muted transition-all hover:border-primary/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.title}
            </CardTitle>
            <stat.icon className={cn(stat.color, "h-4 w-4")} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{stat.value}</div>
            <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
              <span>{stat.trend}</span> 
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
