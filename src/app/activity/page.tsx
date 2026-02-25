"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListRestart, Search, Filter, Download, CalendarCheck, Wand2, ShieldAlert, LogIn } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const activityLogs = [
  { id: 1, type: "booking", action: "New Reservation: RES-8821", user: "System", time: "2 mins ago", severity: "info", icon: CalendarCheck },
  { id: 2, type: "ai", action: "Dynamic Pricing Suggestion: +15% Weekend Rate", user: "AI Engine", time: "15 mins ago", severity: "accent", icon: Wand2 },
  { id: 3, type: "checkin", action: "Guest Checked In: Room 102", user: "Reception-Paris", time: "45 mins ago", severity: "info", icon: LogIn },
  { id: 4, type: "security", action: "Multiple Failed Login Attempts (45.122.9.231)", user: "Firewall", time: "1 hour ago", severity: "error", icon: ShieldAlert },
  { id: 5, type: "maintenance", action: "AC Failure Reported: Room 102", user: "Maria S. (Housekeeping)", time: "2 hours ago", severity: "error", icon: ListRestart },
  { id: 6, type: "finance", action: "Invoice Generated: INV-004", user: "System", time: "4 hours ago", severity: "info", icon: ListRestart },
];

export default function ActivityLogPage() {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return "text-destructive bg-destructive/10";
      case 'accent': return "text-accent bg-accent/10";
      default: return "text-primary bg-primary/10";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ListRestart className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Operations Log</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
            <Button size="sm" className="bg-primary gap-2"><Filter className="w-4 h-4" /> Filter Log</Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              placeholder="Search activity by keyword, user or room..." 
              className="w-full bg-card border-muted rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>

          <Card className="bg-card/30 border-muted">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow className="border-muted">
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Event Action</TableHead>
                    <TableHead>Triggered By</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activityLogs.map((log) => (
                    <TableRow key={log.id} className="border-muted hover:bg-muted/5 transition-colors">
                      <TableCell>
                        <div className={cn("p-2 rounded-lg", getSeverityColor(log.severity))}>
                          <log.icon className="w-4 h-4" />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{log.action}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{log.user}</TableCell>
                      <TableCell className="text-xs">{log.time}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("text-[9px] uppercase font-bold px-2 py-0", getSeverityColor(log.severity))}>
                          {log.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-[10px] uppercase font-bold text-muted-foreground">View JSON</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
