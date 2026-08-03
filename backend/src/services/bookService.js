const prisma = require('../config/prisma');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const getAll = async ({ search, category, authorId, page = 1, limit = 10 }) => {
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { isbn: { contains: search } },
      { category: { contains: search } },
      { author: { fullName: { contains: search } } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (authorId) {
    where.authorId = Number(authorId);
  }

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, fullName: true } },
        _count: { select: { borrowings: true } },
      },
    }),
    prisma.book.count({ where }),
  ]);

  return {
    books,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const getById = async (id) => {
  const book = await prisma.book.findUnique({
    where: { id: Number(id) },
    include: {
      author: true,
      borrowings: {
        take: 10,
        orderBy: { borrowDate: 'desc' },
        include: { member: { select: { id: true, fullName: true } } },
      },
    },
  });

  if (!book) {
    const err = new Error('Book not found');
    err.statusCode = 404;
    throw err;
  }

  return book;
};

/** Generate a unique internal book code when ISBN is not provided */
const generateBookCode = () => `BK-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;

const create = async (data, coverImage = null) => {
  const author = await prisma.author.findUnique({ where: { id: data.authorId } });
  if (!author) {
    const err = new Error('Author not found');
    err.statusCode = 404;
    throw err;
  }

  const isbn = data.isbn || generateBookCode();

  if (data.isbn) {
    const existing = await prisma.book.findUnique({ where: { isbn: data.isbn } });
    if (existing) {
      const err = new Error('A book with this ISBN already exists');
      err.statusCode = 409;
      throw err;
    }
  }

  return prisma.book.create({
    data: {
      ...data,
      isbn,
      availableCopies: data.quantity,
      coverImage,
    },
    include: { author: { select: { id: true, fullName: true } } },
  });
};

const update = async (id, data, coverImage = null) => {
  const book = await getById(id);

  // Keep existing ISBN when form no longer sends one
  const updateData = { ...data };
  if (!updateData.isbn) {
    delete updateData.isbn;
  } else if (updateData.isbn !== book.isbn) {
    const existing = await prisma.book.findUnique({ where: { isbn: updateData.isbn } });
    if (existing) {
      const err = new Error('A book with this ISBN already exists');
      err.statusCode = 409;
      throw err;
    }
  }

  // Adjust available copies if quantity changed
  if (updateData.quantity !== undefined && updateData.quantity !== book.quantity) {
    const borrowed = book.quantity - book.availableCopies;
    updateData.availableCopies = Math.max(0, updateData.quantity - borrowed);
  }

  if (coverImage) {
    // Delete old cover if exists
    if (book.coverImage) {
      const oldPath = path.join(__dirname, '..', '..', config.uploadDir, path.basename(book.coverImage));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    updateData.coverImage = coverImage;
  }

  return prisma.book.update({
    where: { id: Number(id) },
    data: updateData,
    include: { author: { select: { id: true, fullName: true } } },
  });
};

const remove = async (id) => {
  const book = await getById(id);

  const activeBorrows = await prisma.borrowing.count({
    where: { bookId: Number(id), status: { in: ['BORROWED', 'OVERDUE'] } },
  });

  if (activeBorrows > 0) {
    const err = new Error('Cannot delete book with active borrowings');
    err.statusCode = 400;
    throw err;
  }

  if (book.coverImage) {
    const imgPath = path.join(__dirname, '..', '..', config.uploadDir, path.basename(book.coverImage));
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  return prisma.book.delete({ where: { id: Number(id) } });
};

const getCategories = async () => {
  const results = await prisma.book.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });
  return results.map((r) => r.category);
};

module.exports = { getAll, getById, create, update, remove, getCategories };
