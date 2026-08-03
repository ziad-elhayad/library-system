const prisma = require('../config/prisma');

const getAll = async ({ search, page = 1, limit = 10 }) => {
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ];
  }

  const [members, total] = await Promise.all([
    prisma.member.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            borrowings: true,
          },
        },
      },
    }),
    prisma.member.count({ where }),
  ]);

  return {
    members,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const getById = async (id) => {
  const member = await prisma.member.findUnique({
    where: { id: Number(id) },
    include: {
      borrowings: {
        orderBy: { borrowDate: 'desc' },
        include: {
          book: { select: { id: true, title: true, isbn: true, coverImage: true } },
        },
      },
    },
  });

  if (!member) {
    const err = new Error('Member not found');
    err.statusCode = 404;
    throw err;
  }

  return member;
};

const create = async (data) => {
  const existing = await prisma.member.findUnique({ where: { email: data.email } });
  if (existing) {
    const err = new Error('A member with this email already exists');
    err.statusCode = 409;
    throw err;
  }

  return prisma.member.create({
    data: {
      ...data,
      phone: data.phone || null,
      address: data.address || null,
    },
  });
};

const update = async (id, data) => {
  const member = await getById(id);

  if (data.email && data.email !== member.email) {
    const existing = await prisma.member.findUnique({ where: { email: data.email } });
    if (existing) {
      const err = new Error('A member with this email already exists');
      err.statusCode = 409;
      throw err;
    }
  }

  return prisma.member.update({
    where: { id: Number(id) },
    data: {
      ...data,
      phone: data.phone || null,
      address: data.address || null,
    },
  });
};

const remove = async (id) => {
  await getById(id);

  const activeBorrows = await prisma.borrowing.count({
    where: { memberId: Number(id), status: { in: ['BORROWED', 'OVERDUE'] } },
  });

  if (activeBorrows > 0) {
    const err = new Error('Cannot delete member with active borrowings');
    err.statusCode = 400;
    throw err;
  }

  return prisma.member.delete({ where: { id: Number(id) } });
};

module.exports = { getAll, getById, create, update, remove };
