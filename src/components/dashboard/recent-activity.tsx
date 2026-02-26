
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogIn, LogOut, CalendarCheck, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo, useState, useEffect } from "react";

interface RecentActivityProps {
  reservations: any[];
}

export function RecentActivity({ reservations }: RecentActivityProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activities = useMemo(() => {
    if (!reservations || !mounted) return [];
    
    return [...reservations]
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 5)
      .map(res => {
        let action = "Nouvelle Réservation";
        let icon = CalendarCheck;
        
        if (res.status === 'Arrivé') {
          action = "Client Enregistré";
          icon = LogIn;
        } else if (res.status === 'Terminé') {
          action = "Client Départ";
          icon = LogOut;
        } else if (res.status === 'En attente') {
          action = "Réservation en attente";
          icon = Clock;
        }

        const date = res.createdAt?.toDate ? res.createdAt.toDate() : new Date(res.createdAt || 0);
        const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return {
          id: res.id,
          user: res.guestName,
          action,
          time: timeStr,
          status: res.status,
          room: `Chambre ${res.roomNumber || 'N/A'} - ${res.roomType}`,
          icon,
        };
      });
  }, [reservations, mounted]);

  return (
    <Card className="col-span-1 bg-card/30 border-muted print:border-none print:bg-white print:shadow-none">
      <CardHeader className="print:border-b-2 print:border-black print:px-0">
        <CardTitle className="text-lg font-headline flex items-center gap-2 print:text-black">
          Flux opérationnel
        </CardTitle>
      </CardHeader>
      <CardContent className="print:px-0 print:pt-6">
        <div className="space-y-6">
          {!mounted ? (
             <div className="text-center py-10">
               <p className="text-sm text-muted-foreground">Chargement des activités...</p>
             </div>
          ) : activities.length > 0 ? (
            activities.map((item) => (
              <div key={item.id} className="flex gap-4 items-start relative pb-6 border-l-2 border-muted ml-3 last:pb-0 last:border-0 print:border-slate-200">
                <div className={cn(
                  "absolute -left-[13px] p-1.5 rounded-full z-10 bg-muted text-foreground print:bg-slate-100 print:text-black print:border print:border-slate-200"
                )}>
                  <item.icon className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 pl-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-semibold print:text-black">{item.action}</p>
                      <p className="text-xs text-muted-foreground print:text-slate-600">{item.user} • {item.room}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap print:text-slate-500">{item.time}</span>
                  </div>
                  <div className="mt-2">
                    <Badge variant="secondary" className="text-[9px] h-5 px-2 print:bg-slate-100 print:text-black print:border-slate-200">
                      {item.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <p className="text-sm text-muted-foreground print:text-slate-500">Aucune activité récente.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
