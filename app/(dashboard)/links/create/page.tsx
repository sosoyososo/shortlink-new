'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CreateLinkForm } from '@/components/create-link-form';
import { useRouter } from 'next/navigation';

export default function CreateLinkPage() {
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Short Link</h1>
        <p className="text-muted-foreground">Generate a new short link for your URL</p>
      </div>

      <CreateLinkForm
        onSuccess={() => {
          router.push('/links');
          router.refresh();
        }}
      />

      <div className="flex justify-start">
        <Link href="/links">
          <Button variant="outline">Back to Links</Button>
        </Link>
      </div>
    </div>
  );
}
