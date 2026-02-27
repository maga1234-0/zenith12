import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { SettingsProvider } from "@/context/settings-context";
import { FirebaseClientProvider } from "@/firebase";
import { AuthGate } from "@/components/auth-gate";
import { DynamicFavicon } from "@/components/dynamic-favicon";

export const metadata: Metadata = {
  title: 'Zenith Stay PMS',
  description: 'Next-generation Property Management System for modern hospitality.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background overflow-x-hidden">
        <FirebaseClientProvider>
          <SettingsProvider>
            <DynamicFavicon />
            <AuthGate>
              {children}
            </AuthGate>
            <Toaster />
          </SettingsProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}