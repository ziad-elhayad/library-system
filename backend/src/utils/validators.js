const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const authorSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(150),
  nationality: z.string().max(100).optional().nullable(),
  biography: z.string().optional().nullable(),
});

const bookSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  isbn: z
    .any()
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === '') return undefined;
      return String(val);
    }),
  category: z.string().min(1, 'Category is required').max(100),
  publishYear: z
    .union([z.string(), z.number()])
    .optional()
    .nullable()
    .transform((val) => {
      if (val === null || val === undefined || val === '') return null;
      const num = Number(val);
      return Number.isNaN(num) ? null : num;
    }),
  quantity: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .pipe(z.number().int().min(1, 'Quantity must be at least 1')),
  description: z.string().optional().nullable(),
  authorId: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .pipe(z.number().int().positive('Author is required')),
});

const memberSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(150),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .regex(/^[\d\s\-+()]*$/, 'Invalid phone number')
    .optional()
    .nullable()
    .or(z.literal('')),
  address: z.string().optional().nullable(),
});

const borrowSchema = z.object({
  memberId: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .pipe(z.number().int().positive('Member is required')),
  bookId: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .pipe(z.number().int().positive('Book is required')),
  dueDate: z
    .any()
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === '') return undefined;
      return String(val);
    }),
});

const returnSchema = z.object({
  borrowingId: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .pipe(z.number().int().positive('Borrowing ID is required')),
});

module.exports = {
  loginSchema,
  authorSchema,
  bookSchema,
  memberSchema,
  borrowSchema,
  returnSchema,
};
