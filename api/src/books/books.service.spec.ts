import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { BooksService } from './books.service';

describe('BooksService', () => {
  let service: BooksService;
  const book = { id: 1, title: 'Cosmos', author: 'Carl Sagan', totalCopies: 3, genreId: 3 };
  const prisma = {
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    book: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [BooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(BooksService);
  });

  it('lists books with genre, defaulting to page 1 / limit 10', async () => {
    prisma.book.findMany.mockResolvedValue([book]);
    prisma.book.count.mockResolvedValue(1);
    const result = await service.findAll();
    expect(result).toEqual({ data: [book], meta: { total: 1, page: 1, limit: 10, totalPages: 1 } });
    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ include: { genre: true }, skip: 0, take: 10 }),
    );
  });

  it('builds where clause from genreId and search, and paginates', async () => {
    prisma.book.findMany.mockResolvedValue([]);
    prisma.book.count.mockResolvedValue(25);
    const result = await service.findAll({ genreId: 3, search: 'sag', page: 2, limit: 10 });
    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          genreId: 3,
          OR: [
            { title: { contains: 'sag', mode: 'insensitive' } },
            { author: { contains: 'sag', mode: 'insensitive' } },
          ],
        },
        skip: 10,
        take: 10,
      }),
    );
    expect(result.meta.totalPages).toBe(3);
  });

  it('throws NotFound for a missing book', async () => {
    prisma.book.findUnique.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps Prisma P2025 to NotFound on update and delete', async () => {
    const err = { code: 'P2025' };
    prisma.book.update.mockRejectedValue(err);
    prisma.book.delete.mockRejectedValue(err);
    await expect(service.update(99, { title: 'x' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps duplicate ISBN (P2002) to Conflict and bad genre (P2003) to BadRequest', async () => {
    const dto = { title: 'Cosmos', author: 'Carl Sagan', totalCopies: 3, genreId: 3 };
    prisma.book.create.mockRejectedValueOnce({ code: 'P2002' });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    prisma.book.create.mockRejectedValueOnce({ code: 'P2003' });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates a book', async () => {
    prisma.book.create.mockResolvedValue(book);
    await expect(
      service.create({ title: 'Cosmos', author: 'Carl Sagan', totalCopies: 3, genreId: 3 }),
    ).resolves.toEqual(book);
  });
});
