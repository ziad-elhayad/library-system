const prisma = require('../config/prisma');
const { calculateFine, addDays } = require('../utils/helpers');
const config = require('../config');

/**
 * Mark overdue borrowings (status update helper)
 */
const syncOverdueStatus = async () => {
  const now = new Date();
  await prisma.borrowing.updateMany({
    where: {
      status: 'BORROWED',
      dueDate: { lt: now },
      returnDate: null,
    },
    data: { status: 'OVERDUE' },
  });
};

const getAll = async ({ search, status, page = 1, limit = 10 }) => {
  await syncOverdueStatus();

  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { book: { title: { contains: search } } },
      { book: { isbn: { contains: search } } },
      { member: { fullName: { contains: search } } },
      { member: { email: { contains: search } } },
    ];
  }

  const [borrowings, total] = await Promise.all([
    prisma.borrowing.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { borrowDate: 'desc' },
      include: {
        book: {
          select: { id: true, title: true, isbn: true, coverImage: true, category: true },
        },
        member: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    }),
    prisma.borrowing.count({ where }),
  ]);

  // Attach calculated current fine for overdue items
  const enriched = borrowings.map((b) => {
    let currentFine = Number(b.fineAmount);
    if (b.status === 'OVERDUE' || (b.status === 'BORROWED' && new Date(b.dueDate) < new Date())) {
      currentFine = calculateFine(b.dueDate);
    }
    return { ...b, currentFine };
  });

  return {
    borrowings: enriched,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const borrow = async ({ memberId, bookId, dueDate }) => {
  const member = await prisma.member.findUnique({ where: { id: Number(memberId) } });
  if (!member) {
    const err = new Error('Member not found');
    err.statusCode = 404;
    throw err;
  }

  const book = await prisma.book.findUnique({ where: { id: Number(bookId) } });
  if (!book) {
    const err = new Error('Book not found');
    err.statusCode = 404;
    throw err;
  }

  if (book.availableCopies <= 0) {
    const err = new Error('Book is out of stock. No available copies.');
    err.statusCode = 400;
    throw err;
  }

  // Check if member already has this book borrowed
  const existingBorrow = await prisma.borrowing.findFirst({
    where: {
      memberId: Number(memberId),
      bookId: Number(bookId),
      status: { in: ['BORROWED', 'OVERDUE'] },
    },
  });

  if (existingBorrow) {
    const err = new Error('Member already has this book borrowed');
    err.statusCode = 400;
    throw err;
  }

  const borrowDate = new Date();
  const calculatedDue = dueDate
    ? new Date(dueDate)
    : addDays(borrowDate, config.defaultBorrowDays);

  const [borrowing] = await prisma.$transaction([
    prisma.borrowing.create({
      data: {
        memberId: Number(memberId),
        bookId: Number(bookId),
        borrowDate,
        dueDate: calculatedDue,
        status: 'BORROWED',
      },
      include: {
        book: { select: { id: true, title: true, isbn: true } },
        member: { select: { id: true, fullName: true, email: true } },
      },
    }),
    prisma.book.update({
      where: { id: Number(bookId) },
      data: { availableCopies: { decrement: 1 } },
    }),
  ]);

  return borrowing;
};

const returnBook = async (borrowingId) => {
  await syncOverdueStatus();

  const borrowing = await prisma.borrowing.findUnique({
    where: { id: Number(borrowingId) },
    include: {
      book: true,
      member: { select: { id: true, fullName: true, email: true } },
    },
  });

  if (!borrowing) {
    const err = new Error('Borrowing record not found');
    err.statusCode = 404;
    throw err;
  }

  if (borrowing.status === 'RETURNED') {
    const err = new Error('Book has already been returned');
    err.statusCode = 400;
    throw err;
  }

  const returnDate = new Date();
  const fineAmount = calculateFine(borrowing.dueDate, returnDate);

  const [updated] = await prisma.$transaction([
    prisma.borrowing.update({
      where: { id: Number(borrowingId) },
      data: {
        returnDate,
        fineAmount,
        status: 'RETURNED',
      },
      include: {
        book: { select: { id: true, title: true, isbn: true } },
        member: { select: { id: true, fullName: true, email: true } },
      },
    }),
    prisma.book.update({
      where: { id: borrowing.bookId },
      data: { availableCopies: { increment: 1 } },
    }),
  ]);

  return updated;
};

module.exports = { getAll, borrow, returnBook, syncOverdueStatus };
