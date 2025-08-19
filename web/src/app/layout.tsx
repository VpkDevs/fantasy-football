import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import RealDataLoader from "@/components/RealDataLoader";

export const metadata: Metadata = {
  title: "Fantasy Football Assistant",
  description: "Your AI-powered fantasy football companion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <RealDataLoader>
            {children}
          </RealDataLoader>
        </AuthProvider>
      </body>
    </html>
  );
}
