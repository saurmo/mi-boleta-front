import { NextRequest, NextResponse } from 'next/server';
import { jwtDecode } from 'jwt-decode';
import type { UserRole } from '@/types';

interface JwtPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

// ─── Opción 3: protección de rutas en el servidor (edge) ─────────────────────
// Este middleware corre ANTES de que el browser reciba cualquier HTML.
// Incluso si alguien edita el localStorage, este código ya habrá redirigido
// porque lee el token de la cookie "token" (no del localStorage).
//
// NOTA: para que funcione completamente hay que guardar el token en una cookie
// además del localStorage. Ver login en useAuth.ts donde se setea la cookie.

export function middleware(req: NextRequest) {
  
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;

  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isAdminPage = pathname.startsWith('/admin');
  const isPrivatePage = isAdminPage || pathname.startsWith('/dashboard') || pathname.startsWith('/tickets');

  // Sin token → solo se puede ver login/register
  if (!token) {
    if (isPrivatePage) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    return NextResponse.next();
  }

  // Decodificar el JWT (sin verificar firma — eso lo hace el backend)
  let payload: JwtPayload | null = null;
  try {
    payload = jwtDecode<JwtPayload>(token);
  } catch {
    // Token malformado: limpiar y redirigir
    const res = NextResponse.redirect(new URL('/login', req.url));
    res.cookies.delete('token');
    return res;
  }

  // Token expirado
  if (Date.now() / 1000 > payload.exp) {
    const res = NextResponse.redirect(new URL('/login', req.url));
    res.cookies.delete('token');
    return res;
  }

  // Con sesión activa no puede visitar login/register
  if (isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  // Ruta /admin requiere rol admin
  if (isAdminPage && payload.role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/tickets/:path*', '/admin/:path*', '/login', '/register'],
};
