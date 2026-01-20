'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ExternalLink, Plus, Trash2, BarChart2, Search, X } from 'lucide-react';
import type { LinkListItem } from '@/types';

export default function LinksPage() {
  const [links, setLinks] = useState<LinkListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    fetchLinks();
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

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

  // Filter links based on search query
  const filteredLinks = useMemo(() => {
    if (!debouncedQuery.trim()) return links;

    const query = debouncedQuery.toLowerCase();
    return links.filter(link =>
      link.name?.toLowerCase().includes(query) ||
      link.original_url.toLowerCase().includes(query) ||
      link.code.toLowerCase().includes(query)
    );
  }, [links, debouncedQuery]);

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
      <div className="flex items-center justify-between flex-wrap gap-4">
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

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search links by name, URL, or code..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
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
      ) : filteredLinks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="h-8 w-8 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">No links found</p>
            <p className="text-sm text-muted-foreground">
              Try a different search term
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredLinks.map((link) => (
            <Card key={link.id}>
              <CardContent className="flex items-center justify-between p-6">
                <div className="flex-1 min-w-0">
                  {link.name && (
                    <p className="font-medium text-lg mb-1">{link.name}</p>
                  )}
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
