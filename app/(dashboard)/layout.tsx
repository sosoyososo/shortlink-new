'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check auth status
    fetch('/api/auth/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => setUser(data.user))
      .catch(() => {
        router.push('/login');
      });
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/50">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/links" className="text-xl font-bold">
            ShortLink
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <nav className="border-b bg-background">
        <div className="container flex gap-6 px-4 py-2">
          <Link
            href="/links"
            className={cn(
              'text-sm font-medium transition-colors hover:text-primary',
              pathname === '/links' ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            My Links
          </Link>
          <Link
            href="/links/create"
            className={cn(
              'text-sm font-medium transition-colors hover:text-primary',
              pathname === '/links/create' ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            Create Link
          </Link>
        </div>
      </nav>
      <main className="container px-4 py-8">
        {children}
      </main>
    </div>
  );
}
