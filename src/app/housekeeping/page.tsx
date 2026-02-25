"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, CheckCircle2, AlertCircle, Clock, Search, Filter } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const tasks = [
  { id: 1, room: "103", type: "Full Clean", status: "In Progress", staff: "Maria S.", priority: "High" },
  { id: 2, room: "201", type: "Stay Over", status: "Pending", staff: "Unassigned", priority: "Medium" },
  { id: 3, room: "105", type: "Check-out", status: "Pending", staff: "James L.", priority: "High" },
  { id: 4, room: "302", type: "Full Clean", status: "Completed", staff: "Maria S.", priority: "Low" },
  { id: 5, room: "204", type: "Stay Over", status: "In Progress", staff: "Ahmed K.", priority: "Medium" },
];

export default function HousekeepingPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Housekeeping Operations</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2"><Filter className="w-4 h-4" /> Filter Tasks</Button>
            <Button size="sm" className="bg-primary">Assign All</Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card/30 border-muted">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Dirty Rooms</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-headline">12</div>
                <p className="text-[10px] text-destructive mt-1">4 Urgent Priory</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-headline">05</div>
                <p className="text-[10px] text-accent mt-1">Estimated completion 2h</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Available Staff</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-headline">08 / 12</div>
                <p className="text-[10px] text-primary mt-1">Shift B active</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/30 border-muted overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[100px]">Room</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id} className="hover:bg-muted/10 transition-colors border-muted">
                    <TableCell className="font-bold">{task.room}</TableCell>
                    <TableCell className="text-sm">{task.type}</TableCell>
                    <TableCell>
                      <Badge variant={task.status === 'Completed' ? 'default' : task.status === 'In Progress' ? 'outline' : 'secondary'} className="text-[10px]">
                        {task.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{task.staff}</TableCell>
                    <TableCell>
                      <span className={cn(
                        "text-[10px] font-bold uppercase",
                        task.priority === 'High' ? "text-destructive" : task.priority === 'Medium' ? "text-accent" : "text-muted-foreground"
                      )}>
                        {task.priority}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </main>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
