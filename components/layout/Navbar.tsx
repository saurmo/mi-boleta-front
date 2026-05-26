'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <Link href="/dashboard" className="text-lg font-bold text-blue-600">
        Mi Boleta
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
            Mis boletas
          </Link>

          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="text-sm font-medium text-purple-600 hover:text-purple-800 bg-purple-50 px-3 py-1 rounded-full"
            >
              Admin
            </Link>
          )}

          <span className="text-sm text-gray-500">
            {user.name}
            <span className="ml-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {user.role}
            </span>
          </span>

          <Button variant="secondary" onClick={logout} className="text-sm py-1">
            Salir
          </Button>
        </div>
      )}
    </nav>
  );
}
