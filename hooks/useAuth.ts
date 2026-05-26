'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { PublicUser } from '@/types';
import { authService, type LoginInput, type RegisterInput } from '@/services/auth';
import { api } from '@/services/api';
import { getRoleFromToken, isTokenExpired } from '@/services/token';

function readStoredUser(): PublicUser | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as PublicUser) : null;
  } catch {
    return null;
  }
}

// ─── Opción 1: leer rol del JWT en vez de confiar en localStorage ─────────────
// Si alguien edita manualmente "role" en localStorage, esta función ignora ese
// valor y devuelve el rol que viene firmado dentro del token.
function buildVerifiedUser(storedUser: PublicUser): PublicUser | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const roleFromJwt = getRoleFromToken(token);
  if (!roleFromJwt) return null;
  // Sobrescribe el rol del localStorage con el del JWT
  return { ...storedUser, role: roleFromJwt };
}

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token || isTokenExpired(token)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setLoading(false);
      return;
    }

    const stored = readStoredUser();
    if (stored) {
      // Opción 1: rol viene del JWT, no del localStorage
      setUser(buildVerifiedUser(stored));
    }

    // ─── Opción 4: validar sesión contra /auth/me al cargar ──────────────────
    // Confirma con el servidor que el token sigue vigente y el usuario existe.
    // Si falla (token revocado, usuario eliminado), limpia la sesión.
    api.get<{ data: PublicUser }>('/auth/me')
      .then((res) => {
        localStorage.setItem('user', JSON.stringify(res.data));
        setUser(res.data); // rol viene del servidor, no del localStorage
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const res = await authService.login(input);
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    // Cookie para que el middleware del edge (opción 3) también pueda leerla
    document.cookie = `token=${res.data.token}; path=/; max-age=86400; SameSite=Strict`;
    setUser(res.data.user);
    router.push('/dashboard');
  }, [router]);

  const register = useCallback(async (input: RegisterInput) => {
    await authService.register(input);
    router.push('/login');
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.cookie = 'token=; path=/; max-age=0';
    setUser(null);
    router.push('/login');
  }, [router]);

  return { user, loading, login, register, logout };
}
