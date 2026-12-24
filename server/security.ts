import crypto from 'crypto';
import path from 'path';

import type { PanelUserRole } from '../src/types/clinic.ts';

export interface SessionEntry {
  tokenHash: string;
  email: string;
  role: PanelUserRole;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
}

const SESSION_IDLE_MS = 2 * 60 * 60 * 1000;
const SESSION_MAX_MS = 8 * 60 * 60 * 1000;

const sessions = new Map<string, SessionEntry>();

// Sliding-window rate limit buckets (key -> timestamps[])
const rateBuckets = new Map<string, number[]>();
const lockouts = new Map<string, number>();

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(32).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return { salt, hash: derived.toString('hex') };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  if (!password || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Şifre en az 10 karakter olmalıdır.';
  }
  if (password.length > 128) {
    return 'Şifre en fazla 128 karakter olabilir.';
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.';
  }
  return null;
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createSession(email: string, role: PanelUserRole = 'admin'): string {
  pruneSessions();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  sessions.set(tokenHash, {
    tokenHash,
    email,
    role,
    createdAt: now,
    lastSeenAt: now,
    expiresAt: now + SESSION_MAX_MS,
  });
  return rawToken;
}

export function verifySessionToken(rawToken: string | undefined): SessionEntry | null {
  if (!rawToken || rawToken.length < 20 || rawToken.length > 200) return null;
  const tokenHash = hashToken(rawToken);
  const entry = sessions.get(tokenHash);
  if (!entry) return null;
  const now = Date.now();
  if (now > entry.expiresAt || now - entry.lastSeenAt > SESSION_IDLE_MS) {
    sessions.delete(tokenHash);
    return null;
  }
  entry.lastSeenAt = now;
  return entry;
}

export function revokeSessionToken(rawToken: string | undefined): void {
  if (!rawToken) return;
  sessions.delete(hashToken(rawToken));
}

export function revokeAllSessions(): void {
  sessions.clear();
}

export function revokeSessionsForEmail(email: string): void {
  const target = email.trim().toLowerCase();
  for (const [key, entry] of sessions.entries()) {
    if (entry.email.trim().toLowerCase() === target) {
      sessions.delete(key);
    }
  }
}

function pruneSessions(): void {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (now > entry.expiresAt || now - entry.lastSeenAt > SESSION_IDLE_MS) {
      sessions.delete(key);
    }
  }
}

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (bucket.length >= maxRequests) {
    rateBuckets.set(key, bucket);
    return false;
  }
  bucket.push(now);
  rateBuckets.set(key, bucket);
  return true;
}

export function getLockoutRemainingSeconds(key: string): number {
  const until = lockouts.get(key);
  if (!until) return 0;
  const remaining = Math.ceil((until - Date.now()) / 1000);
  if (remaining <= 0) {
    lockouts.delete(key);
    return 0;
  }
  return remaining;
}

export function recordFailedLogin(key: string): { locked: boolean; remainingSeconds: number } {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const bucket = (rateBuckets.get(`fail:${key}`) ?? []).filter((ts) => now - ts < windowMs);
  bucket.push(now);
  rateBuckets.set(`fail:${key}`, bucket);
  if (bucket.length >= 5) {
    const lockDurationMs = 15 * 60 * 1000;
    lockouts.set(key, now + lockDurationMs);
    rateBuckets.delete(`fail:${key}`);
    return { locked: true, remainingSeconds: Math.ceil(lockDurationMs / 1000) };
  }
  return { locked: false, remainingSeconds: 0 };
}

export function clearFailedLogins(key: string): void {
  rateBuckets.delete(`fail:${key}`);
  lockouts.delete(key);
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  // Strip control characters and trim safely
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '').slice(0, 15);
}

export function sanitizeSafeImageUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.length > 500) return '';
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('..') || trimmed.includes('\\')) {
      return '';
    }
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function isValidDateYmd(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const maxDate = new Date(today.getTime() + 180 * 24 * 60 * 60 * 1000);
  return parsed >= today && parsed <= maxDate;
}

export function detectImageExtensionByMagicBytes(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export function resolveSafeChildPath(baseDir: string, childName: string): string | null {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, childName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    return null;
  }
  return resolved;
}

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let code = 'MD-';
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export function getClientIp(reqHeaders: Record<string, string | string[] | undefined>, socketAddr?: string): string {
  const forwarded = reqHeaders['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim().slice(0, 64);
  }
  return (socketAddr ?? 'unknown').slice(0, 64);
}
