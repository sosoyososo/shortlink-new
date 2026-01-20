'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, Plus, QrCode, Trash2, BarChart2 } from 'lucide-react';

interface LinkItem {
  id: string;
  code: string;
  original_url: string;
  created_at: string;
  total_visits: number;
  unique_users: number;
}

export default function LinksPage() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLinks();
  }, []);

  async function fetchLinks() {
    try {
      const res = await fetch('/api/links');
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this link?')) return;

    const link = links.find(l => l.id === id);
    if (!link) return;

    const res = await fetch(`/api/links/${link.code}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      setLinks(links.filter(l => l.id !== id));
    }
  }

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Links</h1>
          <p className="text-muted-foreground">Manage your short links and view analytics</p>
        </div>
        <Link href="/links/create">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Link
          </Button>
        </Link>
      </div>

      {links.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No links yet</p>
            <Link href="/links/create">
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Create your first link
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {links.map((link) => (
            <Card key={link.id}>
              <CardContent className="flex items-center justify-between p-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="text-lg font-mono bg-muted px-2 py-1 rounded">
                      {appUrl}/{link.code}
                    </code>
                    <a
                      href={`/${link.code}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                  <p className="text-sm text-muted-foreground truncate mt-1">
                    {link.original_url}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span>{link.total_visits} visits</span>
                    <span>{link.unique_users} unique</span>
                    <span>Created {new Date(link.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/links/${link.code}`}>
                    <Button variant="outline" size="sm">
                      <BarChart2 className="mr-2 h-4 w-4" />
                      Analytics
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(link.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
