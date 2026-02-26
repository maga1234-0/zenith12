
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bed, TrendingUp, DollarSign, Banknote } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useSettings } from "@/context/settings-context";

interface StatsGridProps {
  rooms: any[];
  reservations: any[];
}

export function StatsGrid({ rooms, reservations }: StatsGridProps) {
  const { currencySymbol } = useSettings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const calculations = useMemo(() => {
    if (!mounted) return [];

    const totalRooms = rooms.length || 1;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const occupancyRate = (occupiedRooms / totalRooms) * 100;
    
    const totalRevenue = reservations.reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const netProfit = reservations
      .filter(r => r.status === 'Terminé')
      .reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    
    const adr = occupiedRooms > 0 ? totalRevenue / occupiedRooms : 0;
    const revPar = totalRooms > 0 ? totalRevenue / totalRooms : 0;

    return [
      {
        title: "Taux d'occupation",
        value: `${occupancyRate.toFixed(1)}%`,
        trend: occupiedRooms > 0 ? "Données en direct" : "Aucun client",
        icon: Bed,
        color: "text-primary",
      },
      {
        title: "Bénéfice Net",
        value: `${currencySymbol}${netProfit.toLocaleString()}`,
        trend: "Collecté (Check-outs)",
        icon: Banknote,
        color: "text-accent",
      },
      {
        title: "ADR (Prix moyen)",
        value: `${currencySymbol}${adr.toFixed(2)}`,
        trend: "Tarif journalier moyen",
        icon: DollarSign,
        color: "text-chart-2",
      },
      {
        title: "RevPAR",
        value: `${currencySymbol}${revPar.toFixed(2)}`,
        trend: "Revenu par chambre",
        icon: TrendingUp,
        color: "text-chart-3",
      },
    ];
  }, [rooms, reservations, currencySymbol, mounted]);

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
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {calculations.map((stat) => (
        <Card key={stat.title} className="bg-card/50 backdrop-blur-sm border-muted transition-all hover:border-primary/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.title}
            </CardTitle>
            <stat.icon className={stat.color + " h-4 w-4"} />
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
