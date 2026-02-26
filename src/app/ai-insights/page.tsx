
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
        historicalDataSummary: "High demand in May due to Cannes Film Festival. Weekend occupancy averages 92%.",
        localEventsSummary: "Grand Prix in 10 days. Several local tech conferences next week.",
        marketDemandSummary: "Competitors increased prices by 15% for the next 2 weeks. Corporate bookings trending up.",
        currentOccupancyRate: 78,
        targetDateRangeDescription: "Next 14 days"
      });
      setData(result);
      toast({
        title: "Analysis Complete",
        description: `AI has successfully optimized pricing in ${currencyCode}.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not generate insights at this time.",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!mounted) return dateStr;
    return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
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
            <h1 className="text-xl font-headline font-bold">Revenue Intelligence</h1>
          </div>
          <Button 
            onClick={handleRunAnalysis} 
            disabled={loading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Refresh AI Analysis
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          {!data ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center animate-pulse">
                <Wand2 className="w-10 h-10 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-headline font-bold">Ready to Optimize?</h2>
                <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                  Click the button to analyze market data, competitor rates, and local events to maximize your RevPAR.
                </p>
              </div>
              <Button onClick={handleRunAnalysis} disabled={loading} size="lg" className="bg-primary px-10">
                Run Initial Analysis
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 bg-card/30 border-muted">
                  <CardHeader>
                    <CardTitle className="font-headline text-lg">Dynamic Pricing Suggestions</CardTitle>
                    <CardDescription>Optimized rates based on current market signals</CardDescription>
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
                                <CheckCircle2 className="w-3 h-3 text-primary" /> Verified by Market Sentiment
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] uppercase text-muted-foreground">Suggested Rate</p>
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
                        <TrendingUp className="w-5 h-5" /> Strategic Recommendation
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
                      <CardTitle className="font-headline text-lg">Occupancy Forecast</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {data.occupancyForecast.map((forecast, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{mounted ? new Date(forecast.date).toLocaleDateString() : forecast.date}</span>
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
