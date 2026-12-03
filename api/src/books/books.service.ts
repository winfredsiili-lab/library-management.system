import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: Partial<QueryBooksDto> = {}) {
    const { genreId, search } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const where: Prisma.BookWhereInput = {};
    if (genreId !== undefined) where.genreId = genreId;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        orderBy: { id: 'asc' },
        include: { genre: true },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number) {
    const row = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!row) throw new NotFoundException(`Book with ID ${id} was not found`);
    return row;
  }

  async create(data: CreateBookDto) {
    try {
      return await this.prisma.book.create({ data });
    } catch (e) {
      throw this.mapError(e);
    }
  }

  async update(id: number, data: UpdateBookDto) {
    try {
      return await this.prisma.book.update({ where: { id }, data });
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  async remove(id: number) {
    try {
      const deleted = await this.prisma.book.delete({ where: { id } });
      return { message: 'Book deleted successfully', deleted };
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  private mapError(e: unknown, id?: number) {
    const code = typeof e === 'object' && e !== null ? (e as { code?: string }).code : undefined;
    if (code === 'P2025') return new NotFoundException(`Book with ID ${id} was not found`);
    if (code === 'P2002') return new ConflictException('A book with this ISBN already exists');
    if (code === 'P2003') return new BadRequestException('The given genreId does not exist');
    return e;
  }
}
