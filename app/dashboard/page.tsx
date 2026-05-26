'use client';

import Link from 'next/link';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useTickets } from '@/hooks/useTickets';
import type { TicketStatus } from '@/types';
import { GAME_TYPES, TICKET_STATUSES } from '@/types';

const statusColors: Record<TicketStatus, string> = {
  Pendiente: 'bg-yellow-100 text-yellow-800',
  Ganado: 'bg-green-100 text-green-800',
  Perdido: 'bg-red-100 text-red-800',
};

export default function DashboardPage() {
  const { tickets, meta, loading, error, deleteError, filters, page, setFilter, setPage, remove } = useTickets();

  return (
    <PrivateRoute>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mis Boletas</h1>
              <p className="text-sm text-gray-500">{meta.total} boleta{meta.total !== 1 ? 's' : ''} en total</p>
            </div>
            <Link href="/tickets/new">
              <Button>+ Nueva boleta</Button>
            </Link>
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

          {deleteError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4">
              {deleteError}
            </p>
          )}

          {loading && <p className="text-center text-gray-400 py-12">Cargando...</p>}

          {!loading && error && <p className="text-center text-red-500 py-12">{error}</p>}

          {!loading && !error && tickets.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-400 text-lg mb-4">No hay boletas aún</p>
              <Link href="/tickets/new">
                <Button>Crear la primera boleta</Button>
              </Link>
            </div>
          )}

          {!loading && !error && tickets.length > 0 && (
            <>
              <div className="flex flex-col gap-3">
                {tickets.map((ticket) => (
                  <Card key={ticket.id} className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 truncate">{ticket.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[ticket.status]}`}>
                          {ticket.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {ticket.gameType} · {new Date(ticket.gameDate).toLocaleDateString('es-CO')}
                        {ticket.amount != null && ` · $${ticket.amount.toLocaleString('es-CO')}`}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4 shrink-0">
                      <Link href={`/tickets/${ticket.id}`}>
                        <Button variant="secondary" className="text-sm py-1">Ver</Button>
                      </Link>
                      <Button
                        variant="danger"
                        className="text-sm py-1"
                        onClick={() => {
                          if (confirm('¿Eliminar esta boleta?')) remove(ticket.id);
                        }}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </Card>
                ))}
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
    </PrivateRoute>
  );
}
