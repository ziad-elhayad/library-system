const prisma = require('../config/prisma');
const { comparePassword, generateToken, hashPassword } = require('../utils/helpers');

const login = async (email, password) => {
  const admin = await prisma.admin.findUnique({ where: { email } });

  if (!admin) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await comparePassword(password, admin.password);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken({ id: admin.id, email: admin.email });

  return {
    token,
    admin: {
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
    },
  };
};

const getProfile = async (adminId) => {
  return prisma.admin.findUnique({
    where: { id: adminId },
    select: { id: true, email: true, fullName: true, createdAt: true },
  });
};

const createAdmin = async ({ email, password, fullName }) => {
  const hashed = await hashPassword(password);
  return prisma.admin.create({
    data: { email, password: hashed, fullName },
    select: { id: true, email: true, fullName: true },
  });
};

module.exports = { login, getProfile, createAdmin };
