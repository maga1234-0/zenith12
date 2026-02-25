"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Lock, UserX, Activity, Eye, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const logs = [
  { id: 1, user: "admin@zenith.com", action: "Login Success", ip: "192.168.1.45", time: "2 mins ago", device: "MacBook Pro" },
  { id: 2, user: "reception_paris", action: "Password Change", ip: "82.34.12.11", time: "1 hour ago", device: "Desktop-FR-01" },
  { id: 3, user: "unknown_user", action: "Failed Attempt", ip: "45.122.9.231", time: "3 hours ago", device: "Mobile App" },
  { id: 4, user: "it_support", action: "Policy Update", ip: "10.0.0.5", time: "5 hours ago", device: "Admin Terminal" },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Security & Compliance</h1>
          </div>
          <Button size="sm" variant="outline" className="gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh Logs
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl text-primary">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-primary">System Integrity</p>
                  <p className="text-lg font-bold">Healthy</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-accent/20 rounded-xl text-accent">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-accent">Active Sessions</p>
                  <p className="text-lg font-bold">24</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/20">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-destructive/20 rounded-xl text-destructive">
                  <UserX className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-destructive">Security Alerts</p>
                  <p className="text-lg font-bold">01</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/30 border-muted">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Access Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-muted">
                    <TableHead>Account</TableHead>
                    <TableHead>Activity</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead className="text-right">Inspect</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id} className="border-muted hover:bg-muted/10 transition-colors">
                      <TableCell className="text-sm">{log.user}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "text-[10px] font-bold uppercase",
                          log.action === 'Failed Attempt' ? "text-destructive" : "text-primary"
                        )}>
                          {log.action}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs font-mono">{log.ip}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{log.device}</TableCell>
                      <TableCell className="text-xs">{log.time}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </Button>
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

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
