
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wand2, TrendingUp, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { intelligentPricingOptimization, type IntelligentPricingOptimizationOutput } from "@/ai/flows/intelligent-pricing-optimization";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";

export default function AIInsightsPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IntelligentPricingOptimizationOutput | null>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const { currencyCode, currencySymbol } = useSettings();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const result = await intelligentPricingOptimization({
        hotelId: "zenith-01",
        currency: currencyCode,
        historicalDataSummary: "Forte demande en mai due au Festival de Cannes. L'occupation du week-end est en moyenne de 92%.",
        localEventsSummary: "Grand Prix dans 10 jours. Plusieurs conférences technologiques locales la semaine prochaine.",
        marketDemandSummary: "Les concurrents ont augmenté leurs prix de 15% pour les 2 prochaines semaines. Les réservations d'entreprises sont en hausse.",
        currentOccupancyRate: 78,
        targetDateRangeDescription: "Les 14 prochains jours"
      });
      setData(result);
      toast({
        title: "Analyse terminée",
        description: `L'IA a optimisé avec succès les prix en ${currencyCode}.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Échec de l'analyse",
        description: "Impossible de générer des insights pour le moment.",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!mounted) return dateStr;
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/20 rounded-lg">
              <Wand2 className="w-5 h-5 text-accent" />
            </div>
            <h1 className="text-xl font-headline font-bold">Intelligence des revenus</h1>
          </div>
          <Button 
            onClick={handleRunAnalysis} 
            disabled={loading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Rafraîchir l'analyse IA
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          {!data ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center animate-pulse">
                <Wand2 className="w-10 h-10 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-headline font-bold">Prêt à optimiser ?</h2>
                <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                  Cliquez sur le bouton pour analyser les données du marché, les tarifs des concurrents et les événements locaux afin de maximiser votre RevPAR.
                </p>
              </div>
              <Button onClick={handleRunAnalysis} disabled={loading} size="lg" className="bg-primary px-10">
                Lancer l'analyse initiale
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 bg-card/30 border-muted">
                  <CardHeader>
                    <CardTitle className="font-headline text-lg">Suggestions de tarification dynamique</CardTitle>
                    <CardDescription>Tarifs optimisés basés sur les signaux actuels du marché</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {data.pricingSuggestions.map((suggestion, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-muted group hover:border-accent/50 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="text-center min-w-[60px]">
                              <p className="text-[10px] uppercase text-muted-foreground">Date</p>
                              <p className="font-bold text-sm">{formatDate(suggestion.date)}</p>
                            </div>
                            <div className="h-8 w-[1px] bg-muted" />
                            <div>
                              <p className="text-sm font-medium">{suggestion.reasoning}</p>
                              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-primary" /> Vérifié par sentiment de marché
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] uppercase text-muted-foreground">Tarif suggéré</p>
                            <p className="text-xl font-headline font-bold text-accent">{currencySymbol} {suggestion.suggestedRate}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card className="bg-accent/10 border-accent/20">
                    <CardHeader>
                      <CardTitle className="font-headline text-lg flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" /> Recommandation stratégique
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed italic text-accent-foreground/80">
                        "{data.overallRecommendations}"
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/30 border-muted">
                    <CardHeader>
                      <CardTitle className="font-headline text-lg">Prévisions d'occupation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {data.occupancyForecast.map((forecast, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{mounted ? new Date(forecast.date).toLocaleDateString('fr-FR') : forecast.date}</span>
                            <span className="font-bold">{forecast.forecastedOccupancyPercentage}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all duration-1000" 
                              style={{ width: `${forecast.forecastedOccupancyPercentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
