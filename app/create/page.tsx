'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, ExternalLink, ArrowLeft } from 'lucide-react';

interface Parameter {
  name: string;
  value: string;
  sort_order: number;
}

export default function CreateLinkPage() {
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [parameters, setParameters] = useState<Parameter[]>([
    { name: '', value: '', sort_order: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdLink, setCreatedLink] = useState<{ short_url: string; original_url: string; name: string | null } | null>(null);

  function addParameter() {
    if (parameters.length >= 5) return;
    setParameters([...parameters, { name: '', value: '', sort_order: parameters.length }]);
  }

  function removeParameter(index: number) {
    if (parameters.length <= 1) return;
    const newParams = parameters.filter((_, i) => i !== index);
    newParams.forEach((p, i) => p.sort_order = i);
    setParameters(newParams);
  }

  function updateParameter(index: number, field: 'name' | 'value', value: string) {
    const newParams = [...parameters];
    newParams[index] = { ...newParams[index], [field]: value };
    setParameters(newParams);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_url: url,
          name: name || undefined,
          parameters: parameters.filter(p => p.name && p.value),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create link');
        return;
      }

      setCreatedLink({
        short_url: data.link.short_url,
        original_url: data.link.original_url,
        name: data.link.name,
      });
    } catch {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  function reset() {
    setUrl('');
    setName('');
    setParameters([{ name: '', value: '', sort_order: 0 }]);
    setCreatedLink(null);
  }

  if (createdLink) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-green-600">Link Created!</CardTitle>
            <CardDescription className="text-center">
              Your short link is ready to share
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="flex-1 text-center font-mono text-lg break-all">
                {createdLink.short_url}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(createdLink.short_url)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground text-center">
              <p>Redirects to:</p>
              <p className="truncate">{createdLink.original_url}</p>
            </div>

            <div className="flex gap-2">
              <a href={createdLink.short_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="outline" className="w-full">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Test Link
                </Button>
              </a>
              <Button variant="outline" onClick={reset} className="flex-1">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Create Another
              </Button>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <Link href="/login" className="hover:underline">
                Sign in
              </Link>
              {' '}to create and manage links with your account
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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

        <Card>
          <CardHeader>
            <CardTitle>Link Details</CardTitle>
            <CardDescription>Enter the destination URL for your short link</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Link Name (optional)</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="My Link Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground">
                  Give your link a memorable name (max 100 characters)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">Destination URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com/your-long-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Enter the full URL you want to shorten (max 2048 characters)
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Parameters (optional)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addParameter}
                    disabled={parameters.length >= 5}
                  >
                    Add Parameter
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Add tracking parameters (max 5). Parameters are sorted alphabetically when tracked.
                </p>

                {parameters.map((param, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder="Parameter name (e.g., utm_source)"
                        value={param.name}
                        onChange={(e) => updateParameter(index, 'name', e.target.value)}
                        maxLength={50}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder="Value (e.g., twitter)"
                        value={param.value}
                        onChange={(e) => updateParameter(index, 'value', e.target.value)}
                        maxLength={200}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeParameter(index)}
                      disabled={parameters.length <= 1}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <Link href="/" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Link'}
                </Button>
              </div>
            </CardContent>
          </form>
        </Card>
      </main>
    </div>
  );
}
