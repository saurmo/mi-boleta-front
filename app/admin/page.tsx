'use client';

import { AdminRoute } from '@/components/layout/AdminRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useAdminTickets } from '@/hooks/useAdminTickets';
import type { TicketStatus } from '@/types';
import { GAME_TYPES, TICKET_STATUSES } from '@/types';

const statusColors: Record<TicketStatus, string> = {
  Pendiente: 'bg-yellow-100 text-yellow-800',
  Ganado: 'bg-green-100 text-green-800',
  Perdido: 'bg-red-100 text-red-800',
};

export default function AdminPage() {
  const { tickets, meta, loading, error, filters, page, setFilter, setPage } = useAdminTickets();

  return (
    <AdminRoute>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="max-w-5xl mx-auto w-full px-4 py-8">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">Panel de administración</h1>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                Solo admin
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Todas las boletas del sistema — {meta.total} en total
            </p>
          </div>

          <Card className="mb-6">
            <div className="flex flex-wrap gap-4">
              <Select
                label="Estado"
                value={filters.status}
                onChange={(e) => setFilter('status', e.target.value)}
                options={TICKET_STATUSES.map((s) => ({ value: s, label: s }))}
                placeholder="Todos los estados"
                className="min-w-[160px]"
              />
              <Select
                label="Tipo de juego"
                value={filters.gameType}
                onChange={(e) => setFilter('gameType', e.target.value)}
                options={GAME_TYPES.map((g) => ({ value: g, label: g }))}
                placeholder="Todos los tipos"
                className="min-w-[180px]"
              />
            </div>
          </Card>

          {loading && <p className="text-center text-gray-400 py-12">Cargando...</p>}
          {!loading && error && <p className="text-center text-red-500 py-12">{error}</p>}
          {!loading && !error && tickets.length === 0 && (
            <p className="text-center text-gray-400 py-12">No hay boletas con esos filtros.</p>
          )}

          {!loading && !error && tickets.length > 0 && (
            <>
              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Título</th>
                      <th className="px-4 py-3 font-medium">Tipo</th>
                      <th className="px-4 py-3 font-medium">Fecha</th>
                      <th className="px-4 py-3 font-medium">Valor</th>
                      <th className="px-4 py-3 font-medium">Estado</th>
                      <th className="px-4 py-3 font-medium">Usuario ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                          {ticket.title}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{ticket.gameType}</td>
                        <td className="px-4 py-3 text-gray-600">
                          {new Date(ticket.gameDate).toLocaleDateString('es-CO')}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {ticket.amount != null ? `$${ticket.amount.toLocaleString('es-CO')}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[ticket.status]}`}>
                            {ticket.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs font-mono truncate max-w-[100px]">
                          {ticket.userId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-6">
                  <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Anterior
                  </Button>
                  <span className="text-sm text-gray-600">
                    Página {meta.page} de {meta.totalPages}
                  </span>
                  <Button variant="secondary" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
                    Siguiente
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </AdminRoute>
  );
}
