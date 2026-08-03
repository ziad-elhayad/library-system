const prisma = require('../config/prisma');

const getAll = async ({ search, page = 1, limit = 10 }) => {
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { nationality: { contains: search } },
    ];
  }

  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { fullName: 'asc' },
      include: { _count: { select: { books: true } } },
    }),
    prisma.author.count({ where }),
  ]);

  return {
    authors,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const getById = async (id) => {
  const author = await prisma.author.findUnique({
    where: { id: Number(id) },
    include: {
      books: {
        select: {
          id: true,
          title: true,
          isbn: true,
          category: true,
          availableCopies: true,
          coverImage: true,
        },
      },
      _count: { select: { books: true } },
    },
  });

  if (!author) {
    const err = new Error('Author not found');
    err.statusCode = 404;
    throw err;
  }

  return author;
};

const create = async (data) => {
  return prisma.author.create({ data });
};

const update = async (id, data) => {
  await getById(id);
  return prisma.author.update({
    where: { id: Number(id) },
    data,
  });
};

const remove = async (id) => {
  const author = await getById(id);

  if (author._count.books > 0) {
    const err = new Error('Cannot delete author with existing books. Remove books first.');
    err.statusCode = 400;
    throw err;
  }

  return prisma.author.delete({ where: { id: Number(id) } });
};

module.exports = { getAll, getById, create, update, remove };
