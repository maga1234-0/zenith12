
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogIn, LogOut, CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "booking",
    user: "Jean Dupont",
    action: "Nouvelle Réservation",
    time: "Il y a 2 mins",
    status: "Confirmé",
    room: "204 - Deluxe",
    icon: CalendarCheck,
  },
  {
    id: 3,
    type: "checkin",
    user: "Marie Curie",
    action: "Client Enregistré",
    time: "Il y a 45 mins",
    status: "Actif",
    room: "102 - Suite",
    icon: LogIn,
  },
  {
    id: 4,
    type: "checkout",
    user: "Robert De Niro",
    action: "Client Départ",
    time: "Il y a 2 heures",
    status: "Terminé",
    room: "305 - Standard",
    icon: LogOut,
  },
];

export function RecentActivity() {
  return (
    <Card className="col-span-1 bg-card/30 border-muted">
      <CardHeader>
        <CardTitle className="text-lg font-headline flex items-center gap-2">
          Flux opérationnel
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {activities.map((item) => (
            <div key={item.id} className="flex gap-4 items-start relative pb-6 border-l-2 border-muted ml-3 last:pb-0 last:border-0">
              <div className={cn(
                "absolute -left-[13px] p-1.5 rounded-full z-10 bg-muted text-foreground"
              )}>
                <item.icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 pl-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-semibold">{item.action}</p>
                    <p className="text-xs text-muted-foreground">{item.user} • {item.room}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{item.time}</span>
                </div>
                <div className="mt-2">
                  <Badge variant="secondary" className="text-[9px] h-5 px-2">
                    {item.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
