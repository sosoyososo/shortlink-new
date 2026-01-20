'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Parameter {
  name: string;
  value: string;
  sort_order: number;
}

export default function CreateLinkPage() {
  const [url, setUrl] = useState('');
  const [parameters, setParameters] = useState<Parameter[]>([
    { name: '', value: '', sort_order: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  function addParameter() {
    if (parameters.length >= 5) return;
    setParameters([...parameters, { name: '', value: '', sort_order: parameters.length }]);
  }

  function removeParameter(index: number) {
    if (parameters.length <= 1) return;
    const newParams = parameters.filter((_, i) => i !== index);
    // Reorder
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
          parameters: parameters.filter(p => p.name && p.value),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create link');
        return;
      }

      router.push('/links');
      router.refresh();
    } catch {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Short Link</h1>
        <p className="text-muted-foreground">Generate a new short link for your URL</p>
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
              <Link href="/links" className="flex-1">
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
    </div>
  );
}
