import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { BooksService } from './books.service';

describe('BooksService', () => {
  let service: BooksService;
  const book = { id: 1, title: 'Cosmos', author: 'Carl Sagan', genreId: 3 };
  const prisma = {
    book: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [BooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(BooksService);
  });

  it('lists books with their genre', async () => {
    prisma.book.findMany.mockResolvedValue([book]);
    await expect(service.findAll()).resolves.toEqual([book]);
    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ include: { genre: true } }),
    );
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

  it('creates a book', async () => {
    prisma.book.create.mockResolvedValue(book);
    await expect(
      service.create({ title: 'Cosmos', author: 'Carl Sagan', genreId: 3 }),
    ).resolves.toEqual(book);
  });
});
