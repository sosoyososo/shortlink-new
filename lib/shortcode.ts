import { nanoid } from 'nanoid';

export function generateShortCode(length: number = 6): string {
  return nanoid(length);
}

export function isValidShortCode(code: string): boolean {
  // Only allow alphanumeric characters, 6-10 characters
  return /^[a-zA-Z0-9]{6,10}$/.test(code);
}
