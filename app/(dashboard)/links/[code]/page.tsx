'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, Copy, QrCode, ArrowLeft, BarChart2, Users, MousePointer } from 'lucide-react';

interface LinkAnalytics {
  total_visits: number;
  unique_users: number;
  visits_by_params: { params: string; count: number }[];
  daily_stats: { date: string; visits: number; unique_users: number }[];
}

interface LinkDetail {
  id: string;
  code: string;
  original_url: string;
  created_at: string;
  parameters: { name: string; value: string; sort_order: number }[];
  analytics: LinkAnalytics;
}

export default function LinkDetailPage() {
  const params = useParams();
  const code = params.code as string;
  const [link, setLink] = useState<LinkDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLink();
  }, [code]);

  async function fetchLink() {
    try {
      const res = await fetch(`/api/links/${code}`);
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to load link');
        return;
      }
      const data = await res.json();
      setLink(data.link);
    } finally {
      setLoading(false);
    }
  }

  async function loadQRCode() {
    if (qrCode) {
      setShowQR(true);
      return;
    }

    try {
      const res = await fetch(`/api/links/${code}/qr-code`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        setQrCode(url);
        setShowQR(true);
      }
    } catch {
      setError('Failed to load QR code');
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shortUrl = link ? `${appUrl}/${link.code}` : '';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <p className="text-red-500">{error || 'Link not found'}</p>
        <Link href="/links">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Links
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/links">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Links
        </Button>
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Link Analytics</h1>
          <p className="text-muted-foreground">View performance metrics for your link</p>
        </div>
        <Button onClick={loadQRCode}>
          <QrCode className="mr-2 h-4 w-4" />
          QR Code
        </Button>
      </div>

      {/* QR Code Modal */}
      {showQR && qrCode && (
        <Card className="max-w-sm mx-auto">
          <CardHeader>
            <CardTitle className="text-center">QR Code</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <img src={qrCode} alt="QR Code" className="w-64 h-64" />
            <p className="text-sm text-muted-foreground text-center mt-2">
              Scan to visit {shortUrl}
            </p>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(shortUrl)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy URL
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowQR(false)}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Link Info */}
      <Card>
        <CardHeader>
          <CardTitle>Link Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <code className="text-lg font-mono bg-muted px-3 py-2 rounded flex-1">
              {shortUrl}
            </code>
            <Button variant="outline" size="sm" onClick={() => copyToClipboard(shortUrl)}>
              <Copy className="h-4 w-4" />
            </Button>
            <a href={`/${link.code}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Destination:</p>
            <p className="truncate">{link.original_url}</p>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Created: {new Date(link.created_at).toLocaleDateString()}</p>
          </div>
          {link.parameters.length > 0 && (
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Parameters:</p>
              <ul className="list-disc list-inside">
                {link.parameters.map((p) => (
                  <li key={p.name}>{p.name}={p.value}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{link.analytics.total_visits}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{link.analytics.unique_users}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {link.analytics.total_visits > 0
                ? Math.round((link.analytics.unique_users / link.analytics.total_visits) * 100)
                : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visits by Parameters */}
      {link.analytics.visits_by_params.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Visits by Parameters</CardTitle>
            <CardDescription>How many visits for each parameter combination</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {link.analytics.visits_by_params.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <code className="text-sm bg-muted px-2 py-1 rounded">
                    {item.params}
                  </code>
                  <span className="font-medium">{item.count} visits</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daily Stats */}
      {link.analytics.daily_stats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Statistics</CardTitle>
            <CardDescription>Visit trends over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {link.analytics.daily_stats.map((day) => (
                <div key={day.date} className="flex items-center justify-between">
                  <span className="text-sm">{day.date}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      {day.visits} visits / {day.unique_users} unique
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
