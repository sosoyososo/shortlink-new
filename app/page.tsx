import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link as LinkIcon, BarChart3, QrCode } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="flex min-h-[70vh] flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-background to-muted">
        <h1 className="text-5xl font-bold mb-4 tracking-tight">ShortLink</h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-md">
          Create short links instantly. Track visits. Generate QR codes. No account required.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <Link href="/create">
            <Button size="lg" className="gap-2">
              <LinkIcon className="h-4 w-4" />
              Create Link Now
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="gap-2">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <LinkIcon className="h-10 w-10 text-primary mb-4" />
              <h2 className="text-xl font-semibold mb-2">Instant Links</h2>
              <p className="text-muted-foreground">
                Create short links in seconds. No registration needed for basic use.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <BarChart3 className="h-10 w-10 text-primary mb-4" />
              <h2 className="text-xl font-semibold mb-2">Track Visits</h2>
              <p className="text-muted-foreground">
                Monitor total visits and unique users for every link you create.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <QrCode className="h-10 w-10 text-primary mb-4" />
              <h2 className="text-xl font-semibold mb-2">QR Codes</h2>
              <p className="text-muted-foreground">
                Generate QR codes for any link. Perfect for print and offline use.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-muted py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-muted-foreground mb-6">
          Create your first short link in seconds. Free and instant.
        </p>
        <Link href="/create">
          <Button size="lg">Create Your First Link</Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>&copy; 2026 ShortLink. All rights reserved.</p>
      </footer>
    </main>
  );
}
