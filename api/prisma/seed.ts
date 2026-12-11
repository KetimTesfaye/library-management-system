import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.local' },
    update: {},
    create: {
      email: 'librarian@library.local',
      name: 'Selamawit Bekele',
      role: Role.LIBRARIAN,
    },
  });

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.local' },
    update: {},
    create: {
      email: 'patron@library.local',
      name: 'Dawit Tadesse',
      role: Role.PATRON,
    },
  });

  const genresInput = [
    { name: 'Science Fiction', description: 'Future science, space, and speculative worlds.' },
    { name: 'History', description: 'Historical accounts, civilizations, and biographies.' },
    { name: 'Computer Science', description: 'Algorithms, distributed systems, and software.' },
    { name: 'Literary Fiction', description: 'Character-driven stories and cultural narratives.' },
    { name: 'Economics', description: 'Markets, trade, and economic policy.' },
  ];

  const genreMap = new Map<string, string>();
  for (const g of genresInput) {
    const genre = await prisma.genre.upsert({
      where: { name: g.name },
      update: { description: g.description },
      create: g,
    });
    genreMap.set(genre.name, genre.id);
  }

  const booksInput = [
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', publishedYear: 1965, totalCopies: 4, genre: 'Science Fiction' },
    { title: 'Foundation', author: 'Isaac Asimov', isbn: '978-0553293357', publishedYear: 1951, totalCopies: 3, genre: 'Science Fiction' },
    { title: 'Neuromancer', author: 'William Gibson', isbn: '978-0441569595', publishedYear: 1984, totalCopies: 2, genre: 'Science Fiction' },
    { title: 'Project Hail Mary', author: 'Andy Weir', isbn: '978-0593135204', publishedYear: 2021, totalCopies: 4, genre: 'Science Fiction' },

    { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', publishedYear: 2011, totalCopies: 3, genre: 'History' },
    { title: 'The Silk Roads', author: 'Peter Frankopan', isbn: '978-1101946329', publishedYear: 2015, totalCopies: 2, genre: 'History' },
    { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '978-0393317558', publishedYear: 1997, totalCopies: 3, genre: 'History' },

    { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '978-1449373320', publishedYear: 2017, totalCopies: 3, genre: 'Computer Science' },
    { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', publishedYear: 2008, totalCopies: 4, genre: 'Computer Science' },
    { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '978-0262046305', publishedYear: 2022, totalCopies: 2, genre: 'Computer Science' },

    { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '978-0385474542', publishedYear: 1958, totalCopies: 5, genre: 'Literary Fiction' },
    { title: 'Purple Hibiscus', author: 'Chimamanda Ngozi Adichie', isbn: '978-1400033416', publishedYear: 2003, totalCopies: 3, genre: 'Literary Fiction' },
    { title: 'The Shadow of the Wind', author: 'Carlos Ruiz Zafón', isbn: '978-0143034902', publishedYear: 2001, totalCopies: 2, genre: 'Literary Fiction' },

    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', publishedYear: 2011, totalCopies: 3, genre: 'Economics' },
    { title: 'Poor Economics', author: 'Abhijit V. Banerjee & Esther Duflo', isbn: '978-1610390934', publishedYear: 2011, totalCopies: 2, genre: 'Economics' },
    { title: 'Good to Great', author: 'Jim Collins', isbn: '978-0066620992', publishedYear: 2001, totalCopies: 2, genre: 'Economics' },
  ];

  const createdBooks = [];
  for (const b of booksInput) {
    const genreId = genreMap.get(b.genre)!;
    const book = await prisma.book.upsert({
      where: { isbn: b.isbn },
      update: {
        title: b.title,
        author: b.author,
        publishedYear: b.publishedYear,
        totalCopies: b.totalCopies,
        genreId,
      },
      create: {
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        publishedYear: b.publishedYear,
        totalCopies: b.totalCopies,
        genreId,
      },
    });
    createdBooks.push(book);
  }

  await prisma.review.upsert({
    where: { bookId_userId: { bookId: createdBooks[0].id, userId: patron.id } },
    update: { rating: 5, comment: 'Great world-building.' },
    create: { bookId: createdBooks[0].id, userId: patron.id, rating: 5, comment: 'Great world-building.' },
  });

  await prisma.review.upsert({
    where: { bookId_userId: { bookId: createdBooks[7].id, userId: librarian.id } },
    update: { rating: 5, comment: 'Core systems reference.' },
    create: { bookId: createdBooks[7].id, userId: librarian.id, rating: 5, comment: 'Core systems reference.' },
  });

  console.log(`Seeded ${genreMap.size} genres and ${createdBooks.length} books.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });