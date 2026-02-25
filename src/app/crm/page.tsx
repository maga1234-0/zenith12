"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus, FileUp, Sparkles, Languages, Heart } from "lucide-react";
import { useState } from "react";
import { extractGuestInfo, type GuestInfoExtractionOutput } from "@/ai/flows/automated-guest-info-extraction";
import { useToast } from "@/hooks/use-toast";

const mockGuests = [
  { id: 1, name: "Jean-Pierre Raffarin", stays: 12, loyalty: "Platinum", avatar: "https://picsum.photos/seed/p1/100/100", pref: "High Floor, Sparkling Water" },
  { id: 2, name: "Sophie Marceau", stays: 4, loyalty: "Gold", avatar: "https://picsum.photos/seed/p2/100/100", pref: "Quiet Room, Late Checkout" },
  { id: 3, name: "David Guetta", stays: 25, loyalty: "VIP Black", avatar: "https://picsum.photos/seed/p3/100/100", pref: "Party Friendly, Soundproof" },
];

export default function GuestCRMPage() {
  const [extractedGuest, setExtractedGuest] = useState<GuestInfoExtractionOutput | null>(null);
  const [scanning, setScanning] = useState(false);
  const { toast } = useToast();

  const handleScanID = async () => {
    setScanning(true);
    try {
      // Simulate ID scan with sample image
      const result = await extractGuestInfo({
        documentImage: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5/ooooA//2Q=="
      });
      setExtractedGuest(result);
      toast({
        title: "Scan Successful",
        description: `Successfully extracted info for ${result.fullName}`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Scan Failed",
        description: "Could not process document image.",
      });
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-headline font-bold">Guest Relations (CRM)</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleScanID} variant="outline" size="sm" className="gap-2 border-accent text-accent hover:bg-accent/10" disabled={scanning}>
              {scanning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
              AI ID Scan
            </Button>
            <Button size="sm" className="gap-2 bg-primary"><UserPlus className="w-4 h-4" /> New Guest Profile</Button>
          </div>
        </header>

        <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto no-scrollbar">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input 
                placeholder="Search global guest database..." 
                className="w-full bg-card border-muted rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
              />
            </div>

            <Card className="bg-card/50 border-muted">
              <CardHeader className="pb-0">
                <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Top Frequent Travelers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-muted">
                  {mockGuests.map(guest => (
                    <div key={guest.id} className="flex items-center justify-between py-4 group cursor-pointer hover:bg-muted/10 transition-colors px-2 rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 border-2 border-muted group-hover:border-primary transition-all">
                          <AvatarImage src={guest.avatar} />
                          <AvatarFallback>{guest.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-headline font-bold">{guest.name}</p>
                          <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <Badge variant="outline" className="text-[8px] h-4 px-1 border-accent text-accent">{guest.loyalty}</Badge>
                            <span>{guest.stays} stays in record</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-primary text-xs font-medium mb-1">
                          <Heart className="w-3 h-3 fill-current" /> Preference Active
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{guest.pref}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-card/30 border-dashed border-2 border-muted">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent" /> AI Check-in Capture
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {extractedGuest ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 bg-primary/5 rounded-xl space-y-3">
                      <div className="flex justify-between border-b border-primary/10 pb-2">
                        <span className="text-[10px] text-muted-foreground uppercase">Full Name</span>
                        <span className="text-sm font-bold">{extractedGuest.fullName}</span>
                      </div>
                      <div className="flex justify-between border-b border-primary/10 pb-2">
                        <span className="text-[10px] text-muted-foreground uppercase">Nationality</span>
                        <span className="text-sm">{extractedGuest.nationality}</span>
                      </div>
                      <div className="flex justify-between border-b border-primary/10 pb-2">
                        <span className="text-[10px] text-muted-foreground uppercase">Doc Number</span>
                        <span className="text-sm font-mono">{extractedGuest.documentNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[10px] text-muted-foreground uppercase">Expiry</span>
                        <span className="text-sm text-destructive">{extractedGuest.dateOfExpiry}</span>
                      </div>
                    </div>
                    <Button className="w-full bg-primary" onClick={() => setExtractedGuest(null)}>Save to Guest Profile</Button>
                    <Button variant="ghost" className="w-full text-xs" onClick={() => setExtractedGuest(null)}>Discard</Button>
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-16 h-16 bg-muted rounded-2xl mx-auto flex items-center justify-center border-border border">
                      <FileUp className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Digital ID Scan</p>
                      <p className="text-xs text-muted-foreground mt-1">Upload a photo of a guest's ID to automatically extract data.</p>
                    </div>
                    <Button variant="outline" size="sm" className="w-full" onClick={handleScanID} disabled={scanning}>
                      {scanning ? "Processing..." : "Select Document Image"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="text-sm font-headline uppercase tracking-widest flex items-center gap-2">
                  <Languages className="w-4 h-4" /> Multilingual Support
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your system currently supports French, English, and German for guest communications. Automated translations are active for direct messages.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}
