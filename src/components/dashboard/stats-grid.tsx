"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bed, Users, TrendingUp, DollarSign } from "lucide-react";
import { useMemo } from "react";

interface StatsGridProps {
  rooms: any[];
  reservations: any[];
}

export function StatsGrid({ rooms, reservations }: StatsGridProps) {
  const calculations = useMemo(() => {
    const totalRooms = rooms.length || 1;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const occupancyRate = (occupiedRooms / totalRooms) * 100;
    
    const totalRevenue = reservations.reduce((acc, res) => acc + (Number(res.amount) || 0), 0);
    const adr = occupiedRooms > 0 ? totalRevenue / occupiedRooms : 0;
    const revPar = totalRooms > 0 ? totalRevenue / totalRooms : 0;

    return [
      {
        title: "Occupancy Rate",
        value: `${occupancyRate.toFixed(1)}%`,
        trend: occupiedRooms > 0 ? "Live Data" : "No Guests",
        icon: Bed,
        color: "text-primary",
      },
      {
        title: "ADR",
        value: `€${adr.toFixed(2)}`,
        trend: "Average Daily Rate",
        icon: DollarSign,
        color: "text-accent",
      },
      {
        title: "RevPAR",
        value: `€${revPar.toFixed(2)}`,
        trend: "Revenue Per Room",
        icon: TrendingUp,
        color: "text-chart-2",
      },
      {
        title: "Active Guests",
        value: reservations.filter(r => r.status === 'Confirmed' || r.status === 'Arrived').length.toString(),
        trend: "Total Records",
        icon: Users,
        color: "text-chart-3",
      },
    ];
  }, [rooms, reservations]);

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
