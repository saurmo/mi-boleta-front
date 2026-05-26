'use client';

import { FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useTicketForm } from '@/hooks/useTicketForm';
import { GAME_TYPES, TICKET_STATUSES } from '@/types';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { form, fieldErrors, serverError, submitting, loading, loadError, setField, submit } = useTicketForm('edit', id);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submit();
  }

  return (
    <PrivateRoute>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="max-w-xl mx-auto w-full px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Editar boleta</h1>

          {loading && <p className="text-gray-400 text-center py-12">Cargando...</p>}

          {!loading && loadError && (
            <p className="text-red-500 text-center py-12">{loadError}</p>
          )}

          {!loading && !loadError && (
            <Card>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                  label="Título"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  error={fieldErrors.title}
                />
                <Select
                  label="Tipo de juego"
                  value={form.gameType}
                  onChange={(e) => setField('gameType', e.target.value)}
                  options={GAME_TYPES.map((g) => ({ value: g, label: g }))}
                  error={fieldErrors.gameType}
                />
                <Input
                  label="Número de boleta"
                  value={form.gameNumber}
                  onChange={(e) => setField('gameNumber', e.target.value)}
                />
                <Input
                  label="Fecha del sorteo"
                  type="date"
                  value={form.gameDate}
                  onChange={(e) => setField('gameDate', e.target.value)}
                  error={fieldErrors.gameDate}
                />
                <Input
                  label="Valor ($)"
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={(e) => setField('amount', e.target.value)}
                  error={fieldErrors.amount}
                />
                <Input
                  label="Lugar"
                  value={form.place}
                  onChange={(e) => setField('place', e.target.value)}
                />
                <Select
                  label="Estado"
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                  options={TICKET_STATUSES.map((s) => ({ value: s, label: s }))}
                  error={fieldErrors.status}
                />
                <div className="flex flex-col gap-1">
                  <label htmlFor="notes" className="text-sm font-medium text-gray-700">Notas</label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setField('notes', e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {serverError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {serverError}
                  </p>
                )}

                <div className="flex gap-3 mt-2">
                  <Button type="submit" loading={submitting} className="flex-1">Guardar cambios</Button>
                  <Button type="button" variant="secondary" onClick={() => router.back()} className="flex-1">Cancelar</Button>
                </div>
              </form>
            </Card>
          )}
        </main>
      </div>
    </PrivateRoute>
  );
}
