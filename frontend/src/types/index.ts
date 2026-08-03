export interface Admin {
  id: number;
  email: string;
  fullName: string;
  createdAt?: string;
}

export interface Author {
  id: number;
  fullName: string;
  nationality?: string | null;
  biography?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { books: number };
  books?: Book[];
}

export interface Book {
  id: number;
  title: string;
  isbn: string;
  category: string;
  publishYear?: number | null;
  quantity: number;
  availableCopies: number;
  description?: string | null;
  coverImage?: string | null;
  authorId: number;
  author?: Author | { id: number; fullName: string };
  createdAt: string;
  updatedAt: string;
  _count?: { borrowings: number };
  borrowings?: Borrowing[];
}

export interface Member {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  registrationDate: string;
  createdAt: string;
  updatedAt: string;
  _count?: { borrowings: number };
  borrowings?: Borrowing[];
}

export type BorrowStatus = 'BORROWED' | 'RETURNED' | 'OVERDUE';

export interface Borrowing {
  id: number;
  memberId: number;
  bookId: number;
  borrowDate: string;
  dueDate: string;
  returnDate?: string | null;
  fineAmount: number | string;
  currentFine?: number;
  status: BorrowStatus;
  createdAt: string;
  updatedAt: string;
  book?: Book | { id: number; title: string; isbn: string; coverImage?: string | null; category?: string };
  member?: Member | { id: number; fullName: string; email: string; phone?: string | null };
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalBooks: number;
  totalAuthors: number;
  totalMembers: number;
  borrowedBooks: number;
  returnedBooks: number;
  overdueBooks: number;
  availableBooks: number;
}

export interface ChartData {
  month: string;
  borrowed: number;
  returned: number;
}

export interface CategoryData {
  category: string;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recentBorrows: Borrowing[];
  recentMembers: Member[];
  borrowChart: ChartData[];
  categoryDistribution: CategoryData[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: { field: string; message: string }[];
}

export interface SearchResults {
  books: Book[];
  authors: Author[];
  members: Member[];
}
