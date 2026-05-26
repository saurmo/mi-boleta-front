'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface Props {
  children: React.ReactNode;
}

// ─── Protección de rutas: tres capas de defensa ───────────────────────────────
//
// FALLA DE SEGURIDAD (intencional para demostración):
//   Si solo usáramos `user.role` directo del localStorage, cualquier persona
//   podría abrir DevTools → Application → localStorage → cambiar "role" a "admin"
//   y pasar esta verificación sin tener permisos reales.
//
// CÓMO SE MITIGA EN ESTA APP:
//   1. Opción 1: useAuth() sobrescribe el rol con el que viene firmado en el JWT
//      (ver hooks/useAuth.ts → buildVerifiedUser). Editar el localStorage no ayuda.
//   2. Opción 3: middleware.ts corre en el edge ANTES de renderizar y verifica
//      el JWT de la cookie — el HTML de /admin nunca llega al browser sin permiso.
//   3. Opción 4: useAuth() llama /auth/me al cargar, el servidor re-valida el rol.
//   4. Backend: aunque todo lo anterior fallara, GET /admin/tickets devuelve 403
//      porque el JWT firmado no contiene rol "admin".

export function AdminRoute({ children }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    // user.role ya viene verificado desde el JWT (opción 1 en useAuth)
    if (user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Verificando permisos...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 font-medium">Acceso restringido a administradores.</p>
      </div>
    );
  }

  return <>{children}</>;
}
