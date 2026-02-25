"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Wand2, LogIn, LogOut, CalendarCheck } from "lucide-react";

const activities = [
  {
    id: 1,
    type: "booking",
    user: "Jean Dupont",
    action: "New Reservation",
    time: "2 mins ago",
    status: "Confirmed",
    room: "204 - Deluxe",
    icon: CalendarCheck,
  },
  {
    id: 2,
    type: "ai",
    user: "AI System",
    action: "Dynamic Pricing Suggestion",
    time: "15 mins ago",
    status: "Suggested",
    room: "Whole Inventory",
    icon: Wand2,
  },
  {
    id: 3,
    type: "checkin",
    user: "Marie Curie",
    action: "Guest Checked In",
    time: "45 mins ago",
    status: "Active",
    room: "102 - Suite",
    icon: LogIn,
  },
];

export function RecentActivity() {
  return (
    <Card className="col-span-1 bg-card/30 border-muted">
      <CardHeader>
        <CardTitle className="text-lg font-headline flex items-center gap-2">
          Operations Feed
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {activities.map((item) => (
            <div key={item.id} className="flex gap-4 items-start relative pb-6 border-l-2 border-muted ml-3 last:pb-0 last:border-0">
              <div className={cn(
                "absolute -left-[13px] p-1.5 rounded-full z-10",
                item.type === 'ai' ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"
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
                  <Badge variant={item.type === 'ai' ? "default" : "secondary"} className="text-[9px] h-5 px-2">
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

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}
