const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data (order matters for FKs)
  await prisma.borrowing.deleteMany();
  await prisma.book.deleteMany();
  await prisma.member.deleteMany();
  await prisma.author.deleteMany();
  await prisma.admin.deleteMany();

  // Admin
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.admin.create({
    data: {
      email: 'admin@library.com',
      password: hashedPassword,
      fullName: 'System Administrator',
    },
  });
  console.log(`✅ Admin created: ${admin.email} / admin123`);

  // Authors
  const authors = await Promise.all([
    prisma.author.create({
      data: {
        fullName: 'George Orwell',
        nationality: 'British',
        biography:
          'Eric Arthur Blair, known by his pen name George Orwell, was an English novelist, essayist, journalist, and critic.',
      },
    }),
    prisma.author.create({
      data: {
        fullName: 'J.K. Rowling',
        nationality: 'British',
        biography:
          'Joanne Rowling is a British author and philanthropist. She wrote the Harry Potter fantasy series.',
      },
    }),
    prisma.author.create({
      data: {
        fullName: 'Harper Lee',
        nationality: 'American',
        biography:
          'Nelle Harper Lee was an American novelist best known for To Kill a Mockingbird.',
      },
    }),
    prisma.author.create({
      data: {
        fullName: 'F. Scott Fitzgerald',
        nationality: 'American',
        biography:
          'Francis Scott Key Fitzgerald was an American novelist and short story writer of the Jazz Age.',
      },
    }),
    prisma.author.create({
      data: {
        fullName: 'Jane Austen',
        nationality: 'British',
        biography:
          'Jane Austen was an English novelist known primarily for her six major novels.',
      },
    }),
    prisma.author.create({
      data: {
        fullName: 'Gabriel García Márquez',
        nationality: 'Colombian',
        biography:
          'Gabriel José de la Concordia García Márquez was a Colombian novelist and Nobel Prize winner.',
      },
    }),
  ]);
  console.log(`✅ ${authors.length} authors created`);

  // Books
  const booksData = [
    {
      title: '1984',
      isbn: '978-0451524935',
      category: 'Fiction',
      publishYear: 1949,
      quantity: 5,
      availableCopies: 3,
      description: 'A dystopian social science fiction novel and cautionary tale.',
      authorId: authors[0].id,
    },
    {
      title: 'Animal Farm',
      isbn: '978-0451526342',
      category: 'Fiction',
      publishYear: 1945,
      quantity: 4,
      availableCopies: 4,
      description: 'An allegorical novella reflecting events leading up to the Russian Revolution.',
      authorId: authors[0].id,
    },
    {
      title: "Harry Potter and the Philosopher's Stone",
      isbn: '978-0747532699',
      category: 'Fantasy',
      publishYear: 1997,
      quantity: 8,
      availableCopies: 5,
      description: 'The first novel in the Harry Potter series.',
      authorId: authors[1].id,
    },
    {
      title: 'Harry Potter and the Chamber of Secrets',
      isbn: '978-0747538493',
      category: 'Fantasy',
      publishYear: 1998,
      quantity: 6,
      availableCopies: 6,
      description: 'The second novel in the Harry Potter series.',
      authorId: authors[1].id,
    },
    {
      title: 'To Kill a Mockingbird',
      isbn: '978-0061120084',
      category: 'Fiction',
      publishYear: 1960,
      quantity: 5,
      availableCopies: 4,
      description: 'A novel about racial injustice in the American South.',
      authorId: authors[2].id,
    },
    {
      title: 'The Great Gatsby',
      isbn: '978-0743273565',
      category: 'Fiction',
      publishYear: 1925,
      quantity: 4,
      availableCopies: 2,
      description: 'A portrait of the Jazz Age in all of its decadence and excess.',
      authorId: authors[3].id,
    },
    {
      title: 'Pride and Prejudice',
      isbn: '978-0141439518',
      category: 'Romance',
      publishYear: 1813,
      quantity: 5,
      availableCopies: 5,
      description: 'A romantic novel of manners.',
      authorId: authors[4].id,
    },
    {
      title: 'Sense and Sensibility',
      isbn: '978-0141439662',
      category: 'Romance',
      publishYear: 1811,
      quantity: 3,
      availableCopies: 3,
      description: "Austen's first published novel about the Dashwood sisters.",
      authorId: authors[4].id,
    },
    {
      title: 'One Hundred Years of Solitude',
      isbn: '978-0060883287',
      category: 'Magical Realism',
      publishYear: 1967,
      quantity: 4,
      availableCopies: 3,
      description: 'The multi-generational story of the Buendía family.',
      authorId: authors[5].id,
    },
    {
      title: 'Love in the Time of Cholera',
      isbn: '978-0307387264',
      category: 'Romance',
      publishYear: 1985,
      quantity: 3,
      availableCopies: 3,
      description: 'A love story spanning decades.',
      authorId: authors[5].id,
    },
  ];

  const books = await Promise.all(booksData.map((b) => prisma.book.create({ data: b })));
  console.log(`✅ ${books.length} books created`);

  // Members
  const members = await Promise.all([
    prisma.member.create({
      data: {
        fullName: 'Alice Johnson',
        email: 'alice.johnson@email.com',
        phone: '+1-555-0101',
        address: '123 Oak Street, Springfield',
      },
    }),
    prisma.member.create({
      data: {
        fullName: 'Bob Smith',
        email: 'bob.smith@email.com',
        phone: '+1-555-0102',
        address: '456 Maple Avenue, Riverside',
      },
    }),
    prisma.member.create({
      data: {
        fullName: 'Carol Williams',
        email: 'carol.williams@email.com',
        phone: '+1-555-0103',
        address: '789 Pine Road, Lakeside',
      },
    }),
    prisma.member.create({
      data: {
        fullName: 'David Brown',
        email: 'david.brown@email.com',
        phone: '+1-555-0104',
        address: '321 Elm Boulevard, Hilltown',
      },
    }),
    prisma.member.create({
      data: {
        fullName: 'Emma Davis',
        email: 'emma.davis@email.com',
        phone: '+1-555-0105',
        address: '654 Cedar Lane, Meadowbrook',
      },
    }),
  ]);
  console.log(`✅ ${members.length} members created`);

  // Borrowings
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  const daysFrom = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  await Promise.all([
    // Active borrows
    prisma.borrowing.create({
      data: {
        memberId: members[0].id,
        bookId: books[0].id,
        borrowDate: daysAgo(5),
        dueDate: daysFrom(9),
        status: 'BORROWED',
      },
    }),
    prisma.borrowing.create({
      data: {
        memberId: members[1].id,
        bookId: books[2].id,
        borrowDate: daysAgo(3),
        dueDate: daysFrom(11),
        status: 'BORROWED',
      },
    }),
    prisma.borrowing.create({
      data: {
        memberId: members[2].id,
        bookId: books[5].id,
        borrowDate: daysAgo(10),
        dueDate: daysFrom(4),
        status: 'BORROWED',
      },
    }),
    // Overdue
    prisma.borrowing.create({
      data: {
        memberId: members[3].id,
        bookId: books[0].id,
        borrowDate: daysAgo(25),
        dueDate: daysAgo(11),
        status: 'OVERDUE',
      },
    }),
    prisma.borrowing.create({
      data: {
        memberId: members[0].id,
        bookId: books[4].id,
        borrowDate: daysAgo(20),
        dueDate: daysAgo(6),
        status: 'OVERDUE',
      },
    }),
    // Returned
    prisma.borrowing.create({
      data: {
        memberId: members[4].id,
        bookId: books[6].id,
        borrowDate: daysAgo(30),
        dueDate: daysAgo(16),
        returnDate: daysAgo(15),
        fineAmount: 0,
        status: 'RETURNED',
      },
    }),
    prisma.borrowing.create({
      data: {
        memberId: members[1].id,
        bookId: books[8].id,
        borrowDate: daysAgo(40),
        dueDate: daysAgo(26),
        returnDate: daysAgo(20),
        fineAmount: 6.0,
        status: 'RETURNED',
      },
    }),
    prisma.borrowing.create({
      data: {
        memberId: members[2].id,
        bookId: books[3].id,
        borrowDate: daysAgo(15),
        dueDate: daysAgo(1),
        returnDate: daysAgo(2),
        fineAmount: 0,
        status: 'RETURNED',
      },
    }),
  ]);
  console.log('✅ Borrowing records created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('─────────────────────────────────');
  console.log('Login credentials:');
  console.log('  Email:    admin@library.com');
  console.log('  Password: admin123');
  console.log('─────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
