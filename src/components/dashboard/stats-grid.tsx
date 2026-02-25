"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bed, Users, TrendingUp, DollarSign, Clock } from "lucide-react";

export function StatsGrid() {
  const stats = [
    {
      title: "Occupancy Rate",
      value: "84.2%",
      trend: "+2.4%",
      icon: Bed,
      color: "text-primary",
    },
    {
      title: "ADR (Average Daily Rate)",
      value: "€142.50",
      trend: "+€12.30",
      icon: DollarSign,
      color: "text-accent",
    },
    {
      title: "RevPAR",
      value: "€119.98",
      trend: "+5.1%",
      icon: TrendingUp,
      color: "text-chart-2",
    },
    {
      title: "Active Guests",
      value: "128",
      trend: "Peak Season",
      icon: Users,
      color: "text-chart-3",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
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
              <span className={stat.trend.startsWith('+') ? "text-primary" : ""}>
                {stat.trend}
              </span> 
              <span>vs. last period</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
