'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/tickets';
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

export function useAdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<Filters>({ status: '', gameType: '' });
  const [page, setPage] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listAll({
        status: filters.status as TicketStatus || undefined,
        gameType: filters.gameType as GameType || undefined,
        page,
        pageSize: 15,
      });
      setTickets(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetch(); }, [fetch]);

  const setFilter = useCallback((key: keyof Filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  return { tickets, meta, loading, error, filters, page, setFilter, setPage };
}
