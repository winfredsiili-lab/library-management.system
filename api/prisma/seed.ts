import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const genres = [
  { name: 'Fiction', description: 'Novels and short stories' },
  { name: 'Technology', description: 'Software, computing and engineering' },
  { name: 'Science', description: 'Natural sciences and popular science' },
  { name: 'History', description: 'Historical and biographical works' },
  { name: 'Self-Help', description: 'Personal development' },
];

const books: Array<{
  title: string;
  author: string;
  isbn: string;
  publishedYear: number;
  genre: string;
}> = [
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', publishedYear: 1958, genre: 'Fiction' },
  { title: 'Purple Hibiscus', author: 'Chimamanda Ngozi Adichie', isbn: '9781616202415', publishedYear: 2003, genre: 'Fiction' },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', publishedYear: 1937, genre: 'Fiction' },
  { title: 'The Silent Patient', author: 'Alex Michaelides', isbn: '9781250301697', publishedYear: 2019, genre: 'Fiction' },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', publishedYear: 2008, genre: 'Technology' },
  { title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '9780135957059', publishedYear: 2019, genre: 'Technology' },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9781449373320', publishedYear: 2017, genre: 'Technology' },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', publishedYear: 1988, genre: 'Science' },
  { title: 'Cosmos', author: 'Carl Sagan', isbn: '9780345539434', publishedYear: 1980, genre: 'Science' },
  { title: 'The Selfish Gene', author: 'Richard Dawkins', isbn: '9780198788607', publishedYear: 1976, genre: 'Science' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316110', publishedYear: 2011, genre: 'History' },
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780393317558', publishedYear: 1997, genre: 'History' },
  { title: 'Long Walk to Freedom', author: 'Nelson Mandela', isbn: '9780316548182', publishedYear: 1994, genre: 'History' },
  { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', publishedYear: 2018, genre: 'Self-Help' },
  { title: 'Deep Work', author: 'Cal Newport', isbn: '9781455586691', publishedYear: 2016, genre: 'Self-Help' },
  { title: 'Mindset', author: 'Carol S. Dweck', isbn: '9780345472328', publishedYear: 2006, genre: 'Self-Help' },
];

async function main() {
  const genreIds = new Map<string, number>();
  for (const g of genres) {
    const row = await prisma.genre.upsert({
      where: { name: g.name },
      update: { description: g.description },
      create: g,
    });
    genreIds.set(g.name, row.id);
  }

  for (const { genre, ...book } of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: { ...book, totalCopies: 3, genreId: genreIds.get(genre)! },
    });
  }

  // Librarian credentials come from .env so no password is hard-coded in the repo.
  const librarianPassword = process.env.SEED_LIBRARIAN_PASSWORD;
  if (!librarianPassword) {
    throw new Error('Set SEED_LIBRARIAN_PASSWORD in .env before seeding.');
  }
  const patronPassword = process.env.SEED_PATRON_PASSWORD ?? 'Patron12345!';

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.test' },
    update: { password: await bcrypt.hash(librarianPassword, 10), role: Role.LIBRARIAN },
    create: {
      name: 'Head Librarian',
      email: 'librarian@library.test',
      password: await bcrypt.hash(librarianPassword, 10),
      role: Role.LIBRARIAN,
    },
  });
  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.test' },
    update: { password: await bcrypt.hash(patronPassword, 10) },
    create: {
      name: 'Sample Patron',
      email: 'patron@library.test',
      password: await bcrypt.hash(patronPassword, 10),
      role: Role.PATRON,
    },
  });

  const cosmos = await prisma.book.findUnique({ where: { isbn: '9780345539434' } });
  if (cosmos) {
    await prisma.review.upsert({
      where: { bookId_userId: { bookId: cosmos.id, userId: patron.id } },
      update: {},
      create: { bookId: cosmos.id, userId: patron.id, rating: 5, comment: 'A classic.' },
    });
  }

  console.log(
    `Seeded ${genres.length} genres, ${books.length} books, 2 users (${librarian.role}, ${patron.role}), 1 review.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
