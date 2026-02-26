"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, PieChart, Calendar, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useToast } from "@/hooks/use-toast";

const data = [
  { month: "Jan", revenue: 4000, occupancy: 65 },
  { month: "Feb", revenue: 3000, occupancy: 58 },
  { month: "Mar", revenue: 2000, occupancy: 45 },
  { month: "Apr", revenue: 2780, occupancy: 55 },
  { month: "May", revenue: 5890, occupancy: 82 },
  { month: "Jun", revenue: 6390, occupancy: 91 },
  { month: "Jul", revenue: 7490, occupancy: 95 },
];

export default function AnalyticsPage() {
  const { toast } = useToast();

  const handleExportPDF = () => {
    toast({
      title: "Génération du Rapport",
      description: "L'audit de performance est prêt pour l'exportation PDF.",
    });
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <div className="print:hidden">
        <Sidebar />
      </div>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-40 print:hidden">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Business Intelligence</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2 rounded-full border-muted"><Calendar className="w-4 h-4" /> YTD 2024</Button>
            <Button 
              size="sm" 
              className="bg-primary rounded-full gap-2"
              onClick={handleExportPDF}
            >
              <FileText className="w-4 h-4" /> Télécharger PDF
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar print:p-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 bg-card/30 border-muted print:border-none">
              <CardHeader>
                <CardTitle className="text-lg font-headline print:text-black">Revenue Growth Analysis</CardTitle>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="month" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--primary))' }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-primary/10 border-primary/20 print:border-none print:bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-headline flex items-center gap-2 print:text-black">
                    <TrendingUp className="w-4 h-4" /> Performance Insight
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-primary/80 leading-relaxed print:text-black">
                    Q2 performance has exceeded projections by 18.4%. The Cannes Film Festival impact drove RevPAR to record highs in May.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-muted print:border-none">
                <CardHeader>
                  <CardTitle className="text-sm font-headline print:text-black">Occupancy vs Forecast</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground print:text-black">Actual</span>
                      <span className="font-bold print:text-black">84%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: '84%' }} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground print:text-black">Forecasted</span>
                      <span className="font-bold print:text-black">78%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-accent" style={{ width: '78%' }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}