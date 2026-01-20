import { z } from 'zod';

export const urlSchema = z.string().url().max(2048);

export const parameterSchema = z.object({
  name: z.string().min(1).max(50),
  value: z.string().min(1).max(200),
  sort_order: z.number().min(0).max(4),
});

export const createLinkSchema = z.object({
  original_url: urlSchema,
  name: z.string().max(100).optional(),
  parameters: z.array(parameterSchema).max(5).optional(),
});

export const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1),
});

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return 'https://' + trimmed;
  }
  return trimmed;
}
