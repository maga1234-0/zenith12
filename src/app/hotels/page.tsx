"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Plus, MoreVertical, Star } from "lucide-react";
import Image from "next/image";

const hotels = [
  { id: 1, name: "Zenith Grand Paris", location: "8th Arr., Paris", rooms: 128, rating: 5, image: "https://picsum.photos/seed/h1/600/400" },
  { id: 2, name: "Zenith Alpine Lodge", location: "Chamonix, France", rooms: 45, rating: 4, image: "https://picsum.photos/seed/h2/600/400" },
  { id: 3, name: "Zenith Riviera Resort", location: "Nice, France", rooms: 82, rating: 5, image: "https://picsum.photos/seed/h3/600/400" },
];

export default function HotelsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card/30 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-headline font-bold">Property Portfolio</h1>
          </div>
          <Button size="sm" className="gap-2 bg-primary">
            <Plus className="w-4 h-4" /> Add Establishment
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {hotels.map((hotel) => (
              <Card key={hotel.id} className="group overflow-hidden bg-card/30 border-muted hover:border-primary/50 transition-all">
                <div className="relative h-48 w-full overflow-hidden">
                  <Image 
                    src={hotel.image} 
                    alt={hotel.name} 
                    fill 
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    data-ai-hint="luxury hotel"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    {Array.from({ length: hotel.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                    ))}
                  </div>
                </div>
                <CardHeader className="p-4 flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-headline">{hotel.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" /> {hotel.location}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-center justify-between border-t border-muted pt-4">
                    <span className="text-xs text-muted-foreground">{hotel.rooms} Rooms Total</span>
                    <Button variant="outline" size="sm" className="h-7 text-[10px] uppercase font-bold px-3">Manage</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
