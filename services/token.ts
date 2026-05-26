import { jwtDecode } from 'jwt-decode';
import type { UserRole } from '@/types';

interface JwtPayload {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

// Rol extraído del JWT firmado — no manipulable sin invalidar la firma
export function getRoleFromToken(token: string): UserRole | null {
  return decodeToken(token)?.role ?? null;
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  return Date.now() / 1000 > payload.exp;
}
