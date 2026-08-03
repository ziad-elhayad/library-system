const prisma = require('../config/prisma');
const { syncOverdueStatus } = require('./borrowService');

const getStats = async () => {
  await syncOverdueStatus();

  const [
    totalBooks,
    totalAuthors,
    totalMembers,
    borrowedBooks,
    returnedBooks,
    overdueBooks,
    availableBooksAgg,
  ] = await Promise.all([
    prisma.book.count(),
    prisma.author.count(),
    prisma.member.count(),
    prisma.borrowing.count({ where: { status: { in: ['BORROWED', 'OVERDUE'] } } }),
    prisma.borrowing.count({ where: { status: 'RETURNED' } }),
    prisma.borrowing.count({ where: { status: 'OVERDUE' } }),
    prisma.book.aggregate({ _sum: { availableCopies: true } }),
  ]);

  return {
    totalBooks,
    totalAuthors,
    totalMembers,
    borrowedBooks,
    returnedBooks,
    overdueBooks,
    availableBooks: availableBooksAgg._sum.availableCopies || 0,
  };
};

const getRecentActivity = async (limit = 8) => {
  await syncOverdueStatus();

  const [recentBorrows, recentMembers] = await Promise.all([
    prisma.borrowing.findMany({
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        book: { select: { id: true, title: true, coverImage: true } },
        member: { select: { id: true, fullName: true } },
      },
    }),
    prisma.member.findMany({
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        registrationDate: true,
      },
    }),
  ]);

  return { recentBorrows, recentMembers };
};

const getBorrowChart = async () => {
  // Last 6 months borrow statistics
  const months = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });

    const [borrowed, returned] = await Promise.all([
      prisma.borrowing.count({
        where: { borrowDate: { gte: d, lt: next } },
      }),
      prisma.borrowing.count({
        where: { returnDate: { gte: d, lt: next }, status: 'RETURNED' },
      }),
    ]);

    months.push({ month: label, borrowed, returned });
  }

  return months;
};

const getCategoryDistribution = async () => {
  const books = await prisma.book.groupBy({
    by: ['category'],
    _count: { category: true },
    orderBy: { _count: { category: 'desc' } },
  });

  return books.map((b) => ({
    category: b.category,
    count: b._count.category,
  }));
};

const getReports = async (type) => {
  await syncOverdueStatus();

  switch (type) {
    case 'borrowed':
      return prisma.borrowing.findMany({
        where: { status: { in: ['BORROWED', 'OVERDUE'] } },
        include: {
          book: { select: { title: true, isbn: true, category: true } },
          member: { select: { fullName: true, email: true, phone: true } },
        },
        orderBy: { borrowDate: 'desc' },
      });

    case 'returned':
      return prisma.borrowing.findMany({
        where: { status: 'RETURNED' },
        include: {
          book: { select: { title: true, isbn: true, category: true } },
          member: { select: { fullName: true, email: true } },
        },
        orderBy: { returnDate: 'desc' },
      });

    case 'overdue':
      return prisma.borrowing.findMany({
        where: { status: 'OVERDUE' },
        include: {
          book: { select: { title: true, isbn: true } },
          member: { select: { fullName: true, email: true, phone: true } },
        },
        orderBy: { dueDate: 'asc' },
      });

    case 'most-borrowed': {
      const results = await prisma.borrowing.groupBy({
        by: ['bookId'],
        _count: { bookId: true },
        orderBy: { _count: { bookId: 'desc' } },
        take: 20,
      });

      const bookIds = results.map((r) => r.bookId);
      const books = await prisma.book.findMany({
        where: { id: { in: bookIds } },
        include: { author: { select: { fullName: true } } },
      });

      return results.map((r) => {
        const book = books.find((b) => b.id === r.bookId);
        return {
          book,
          borrowCount: r._count.bookId,
        };
      });
    }

    case 'active-members': {
      const results = await prisma.borrowing.groupBy({
        by: ['memberId'],
        where: { status: { in: ['BORROWED', 'OVERDUE'] } },
        _count: { memberId: true },
        orderBy: { _count: { memberId: 'desc' } },
      });

      const memberIds = results.map((r) => r.memberId);
      const members = await prisma.member.findMany({
        where: { id: { in: memberIds } },
      });

      return results.map((r) => {
        const member = members.find((m) => m.id === r.memberId);
        return {
          member,
          activeBorrows: r._count.memberId,
        };
      });
    }

    case 'monthly':
      return getBorrowChart();

    default: {
      const err = new Error('Invalid report type');
      err.statusCode = 400;
      throw err;
    }
  }
};

const globalSearch = async (query) => {
  if (!query || query.trim().length < 1) {
    return { books: [], authors: [], members: [] };
  }

  const q = query.trim();

  const [books, authors, members] = await Promise.all([
    prisma.book.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { isbn: { contains: q } },
          { category: { contains: q } },
          { author: { fullName: { contains: q } } },
        ],
      },
      take: 10,
      include: { author: { select: { fullName: true } } },
    }),
    prisma.author.findMany({
      where: {
        OR: [{ fullName: { contains: q } }, { nationality: { contains: q } }],
      },
      take: 10,
    }),
    prisma.member.findMany({
      where: {
        OR: [
          { fullName: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      },
      take: 10,
    }),
  ]);

  return { books, authors, members };
};

module.exports = {
  getStats,
  getRecentActivity,
  getBorrowChart,
  getCategoryDistribution,
  getReports,
  globalSearch,
};
