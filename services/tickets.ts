import { api } from './api';
import type {
  ApiResponse,
  CreateTicketInput,
  PaginatedResponse,
  Ticket,
  TicketFilters,
} from '@/types';

function buildQuery(filters: TicketFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.gameType) params.set('gameType', filters.gameType);
  if (filters.q) params.set('q', filters.q);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
  if (filters.userId) params.set('userId', filters.userId);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const ticketsService = {
  list: (filters: TicketFilters = {}) =>
    api.get<PaginatedResponse<Ticket>>(`/tickets${buildQuery(filters)}`),

  getById: (id: string) =>
    api.get<ApiResponse<Ticket>>(`/tickets/${id}`),

  create: (input: CreateTicketInput) =>
    api.post<ApiResponse<Ticket>>('/tickets', input),

  update: (id: string, input: Partial<CreateTicketInput>) =>
    api.put<ApiResponse<Ticket>>(`/tickets/${id}`, input),

  remove: (id: string) =>
    api.delete<void>(`/tickets/${id}`),
};

export const adminService = {
  listAll: (filters: TicketFilters = {}) =>
    api.get<PaginatedResponse<Ticket>>(`/admin/tickets${buildQuery(filters)}`),
};
