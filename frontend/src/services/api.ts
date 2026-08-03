import { api } from '@/lib/api';
import type {
  Admin,
  Author,
  Book,
  Member,
  Borrowing,
  DashboardData,
  Pagination,
  SearchResults,
} from '@/types';

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; admin: Admin }>('/auth/login', { email, password }),
  me: () => api.get<Admin>('/auth/me'),
};

// Authors
export const authorsApi = {
  getAll: (params?: Record<string, string | number>) => {
    const qs = new URLSearchParams(
      Object.entries(params || {}).map(([k, v]) => [k, String(v)])
    ).toString();
    return api.get<{ authors: Author[]; pagination: Pagination }>(`/authors?${qs}`);
  },
  getById: (id: number) => api.get<Author>(`/authors/${id}`),
  create: (data: Partial<Author>) => api.post<Author>('/authors', data),
  update: (id: number, data: Partial<Author>) => api.put<Author>(`/authors/${id}`, data),
  delete: (id: number) => api.delete(`/authors/${id}`),
};

// Books
export const booksApi = {
  getAll: (params?: Record<string, string | number>) => {
    const qs = new URLSearchParams(
      Object.entries(params || {})
        .filter(([, v]) => v !== '' && v !== undefined)
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return api.get<{ books: Book[]; pagination: Pagination }>(`/books?${qs}`);
  },
  getById: (id: number) => api.get<Book>(`/books/${id}`),
  create: (data: FormData) => api.post<Book>('/books', data),
  update: (id: number, data: FormData) => api.put<Book>(`/books/${id}`, data),
  delete: (id: number) => api.delete(`/books/${id}`),
  getCategories: () => api.get<string[]>('/books/categories/list'),
};

// Members
export const membersApi = {
  getAll: (params?: Record<string, string | number>) => {
    const qs = new URLSearchParams(
      Object.entries(params || {}).map(([k, v]) => [k, String(v)])
    ).toString();
    return api.get<{ members: Member[]; pagination: Pagination }>(`/members?${qs}`);
  },
  getById: (id: number) => api.get<Member>(`/members/${id}`),
  create: (data: Partial<Member>) => api.post<Member>('/members', data),
  update: (id: number, data: Partial<Member>) => api.put<Member>(`/members/${id}`, data),
  delete: (id: number) => api.delete(`/members/${id}`),
};

// Borrowings
export const borrowingsApi = {
  getAll: (params?: Record<string, string | number>) => {
    const qs = new URLSearchParams(
      Object.entries(params || {})
        .filter(([, v]) => v !== '' && v !== undefined)
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return api.get<{ borrowings: Borrowing[]; pagination: Pagination }>(`/borrowings?${qs}`);
  },
  borrow: (data: { memberId: number; bookId: number; dueDate?: string }) =>
    api.post<Borrowing>('/borrow', data),
  return: (borrowingId: number) => api.post<Borrowing>('/return', { borrowingId }),
};

// Dashboard & Reports
export const dashboardApi = {
  get: () => api.get<DashboardData>('/dashboard'),
  search: (q: string) => api.get<SearchResults>(`/dashboard/search?q=${encodeURIComponent(q)}`),
  reports: (type: string) => api.get(`/dashboard/reports/${type}`),
};
