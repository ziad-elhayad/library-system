import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const authorSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(150),
  nationality: z.string().max(100).optional().or(z.literal('')),
  biography: z.string().optional().or(z.literal('')),
});

export const bookSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  category: z.string().min(1, 'Category is required').max(100),
  publishYear: z.string().optional().or(z.literal('')),
  quantity: z.string().refine((v) => Number(v) >= 1, 'Quantity must be at least 1'),
  description: z.string().optional().or(z.literal('')),
  authorId: z.string().min(1, 'Author is required'),
});

export const memberSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(150),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .regex(/^[\d\s\-+()]*$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
});

export const borrowSchema = z.object({
  memberId: z.string().min(1, 'Member is required'),
  bookId: z.string().min(1, 'Book is required'),
  dueDate: z.string().optional().or(z.literal('')),
});
