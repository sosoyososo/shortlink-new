export interface User {
  id: number;
  google_id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
  created_at: string;
}

export interface CreateUserData {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface UpdateUserData {
  email?: string;
  name?: string;
  avatarUrl?: string | null;
}

export interface ShortLink {
  id: string;
  code: string;
  original_url: string;
  name: string | null;
  user_id: number | null;
  created_at: string;
}

export interface LinkParameter {
  id: string;
  link_id: string;
  name: string;
  value: string;
  sort_order: number;
}

export interface LinkVisit {
  id: string;
  link_id: string;
  fingerprint: string;
  params: string | null;
  referer: string | null;
  created_at: string;
}

export interface LinkWithParams extends ShortLink {
  parameters: LinkParameter[];
}

export interface LinkListItem {
  id: string;
  code: string;
  original_url: string;
  name: string | null;
  created_at: string;
  total_visits: number;
  unique_users: number;
}

export interface LinkAnalytics {
  total_visits: number;
  unique_users: number;
  visits_by_params: { params: string; count: number }[];
  daily_stats: { date: string; visits: number; unique_users: number }[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
}

export interface CreateLinkInput {
  original_url: string;
  name?: string;
  parameters?: Array<{
    name: string;
    value: string;
    sort_order: number;
  }>;
}

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// Rate limiting types
export interface RateLimitResult {
  allowed: boolean;
  currentCount: number;
  limit: number;
  resetDate: string;
}

export interface RateLimitHeaders {
  'X-RateLimit-Limit': string;
  'X-RateLimit-Remaining': string;
  'X-RateLimit-Reset': string;
}
