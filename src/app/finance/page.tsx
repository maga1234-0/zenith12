"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, DollarSign, ArrowUpRight, ArrowDownRight, FileText, Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSettings } from "@/context/settings-context";
import { cn } from "@/lib/utils";

const transactions = [
  { id: "INV-001", guest: "Jean Dupont", amount: 450, status: "Paid", date: "2024-05-20" },
  { id: "INV-002", guest: "Sarah Smith", amount: 1200, status: "Pending", date: "2024-05-21" },
  { id: "INV-003", guest: "Mike Ross", amount: 210, status: "Paid", date: "2024-05-21" },
  { id: "INV-004", guest: "Harvey Specter", amount: 3500, status: "Overdue", date: "2024-05-15" },
];

export default function FinancePage() {
  const { currencySymbol, localeCode } = useSettings();

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${amount.toLocaleString()}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(localeCode);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-accent" />
            <h1 className="text-xl font-headline font-bold">Financial Controller</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2"><Download className="w-4 h-4" /> Export Report</Button>
            <Button size="sm" className="bg-primary">New Invoice</Button>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Total Revenue</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(142500)}</span>
                  <span className="text-primary text-[10px] flex items-center"><ArrowUpRight className="w-3 h-3" /> 12%</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Pending Invoices</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(8240)}</span>
                  <span className="text-muted-foreground text-[10px]">14 items</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-muted">
              <CardContent className="pt-6">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">OpEx (Monthly)</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold">{formatCurrency(45800)}</span>
                  <span className="text-destructive text-[10px] flex items-center"><ArrowDownRight className="w-3 h-3" /> 4%</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="pt-6">
                <p className="text-[10px] text-accent uppercase font-bold tracking-widest">Net Profit</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-headline font-bold text-accent">{formatCurrency(96700)}</span>
                  <span className="text-accent text-[10px]">Healthy</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/30 border-muted">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-muted hover:bg-transparent">
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Guest</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((t) => (
                    <TableRow key={t.id} className="border-muted hover:bg-muted/10 transition-colors">
                      <TableCell className="font-mono text-xs">{t.id}</TableCell>
                      <TableCell className="text-sm font-medium">{t.guest}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(t.date)}</TableCell>
                      <TableCell className="text-sm font-bold">{formatCurrency(t.amount)}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase",
                          t.status === 'Paid' ? "bg-primary/20 text-primary" : t.status === 'Pending' ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive"
                        )}>
                          {t.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <FileText className="w-4 h-4 text-muted-foreground" />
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
