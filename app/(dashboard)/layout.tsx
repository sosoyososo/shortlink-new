'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  const user = session?.user;

  return (
    <div className="min-h-screen bg-muted/50">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/links" className="text-xl font-bold">
            ShortLink
          </Link>
          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.image ?? undefined} alt={user.name ?? ''} />
                  <AvatarFallback>{user.name?.charAt(0) ?? 'U'}</AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>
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
