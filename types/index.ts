export type UserRole = 'user' | 'admin';

export type GameType = 'Lotería' | 'Rifa' | 'Sorteo' | 'Boleta' | 'Juego ocasional';

export type TicketStatus = 'Pendiente' | 'Ganado' | 'Perdido';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Ticket {
  id: string;
  userId: string;
  title: string;
  gameType: GameType;
  gameNumber?: string | null;
  gameDate: string;
  amount?: number | null;
  place?: string | null;
  status: TicketStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  error: string;
}

export interface LoginResponse {
  data: {
    token: string;
    user: PublicUser;
  };
}

export interface TicketFilters {
  status?: TicketStatus;
  gameType?: GameType;
  q?: string;
  page?: number;
  pageSize?: number;
  userId?: string;
}

export interface CreateTicketInput {
  title: string;
  gameType: GameType;
  gameNumber?: string;
  gameDate: string;
  amount?: number;
  place?: string;
  status: TicketStatus;
  notes?: string;
}

export const GAME_TYPES: GameType[] = ['Lotería', 'Rifa', 'Sorteo', 'Boleta', 'Juego ocasional'];
export const TICKET_STATUSES: TicketStatus[] = ['Pendiente', 'Ganado', 'Perdido'];
