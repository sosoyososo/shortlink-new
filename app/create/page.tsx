'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CreateLinkForm } from '@/components/create-link-form';

export default function CreateLinkPage() {
  return (
    <div className="min-h-screen bg-muted/50">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="text-xl font-bold">
            ShortLink
          </Link>
          <div className="flex gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container max-w-2xl px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">Create Short Link</h1>
          <p className="text-muted-foreground mt-2">No account required - create links instantly</p>
        </div>

        <div className="flex justify-center">
          <CreateLinkForm />
        </div>

        <div className="text-center text-sm text-muted-foreground mt-6">
          <Link href="/login" className="hover:underline">
            Sign in
          </Link>
          {' '}to create and manage links with your account
        </div>
      </main>
    </div>
  );
}
