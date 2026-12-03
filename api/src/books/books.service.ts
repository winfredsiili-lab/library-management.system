import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.book.findMany({ orderBy: { id: 'asc' }, include: { genre: true } });
  }

  async findOne(id: number) {
    const row = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!row) throw new NotFoundException(`Book with ID ${id} was not found`);
    return row;
  }

  create(data: CreateBookDto) {
    return this.prisma.book.create({ data });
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

  private mapError(e: unknown, id: number) {
    if (typeof e === 'object' && e !== null && (e as { code?: string }).code === 'P2025') {
      return new NotFoundException(`Book with ID ${id} was not found`);
    }
    return e;
  }
}
