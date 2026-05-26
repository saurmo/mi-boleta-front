'use client';

import { useState, useEffect, useCallback } from 'react';
import { ticketsService } from '@/services/tickets';
import type { GameType, Ticket, TicketStatus } from '@/types';

interface Filters {
  status: string;
  gameType: string;
}

interface Meta {
  total: number;
  page: number;
  totalPages: number;
}

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [filters, setFilters] = useState<Filters>({ status: '', gameType: '' });
  const [page, setPage] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ticketsService.list({
        status: filters.status as TicketStatus || undefined,
        gameType: filters.gameType as GameType || undefined,
        page,
        pageSize: 10,
      });
      setTickets(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar boletas');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetch(); }, [fetch]);

  const setFilter = useCallback((key: keyof Filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    setDeleteError('');
    try {
      await ticketsService.remove(id);
      setTickets((prev) => prev.filter((t) => t.id !== id));
      setMeta((prev) => ({ ...prev, total: prev.total - 1 }));
      return true;
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Error al eliminar la boleta');
      return false;
    }
  }, []);

  return { tickets, meta, loading, error, deleteError, filters, page, setFilter, setPage, remove };
}
