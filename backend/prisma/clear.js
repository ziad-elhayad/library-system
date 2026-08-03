const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🗑️ Clearing database...");

  // امسح الجداول حسب ترتيب العلاقات
  await prisma.borrowing.deleteMany();
  await prisma.book.deleteMany();
  await prisma.member.deleteMany();
  await prisma.author.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Database cleared successfully!");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });