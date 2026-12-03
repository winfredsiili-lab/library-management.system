import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.genre.findMany({ orderBy: { id: 'asc' }, include: { books: true } });
  }

  async findOne(id: number) {
    const row = await this.prisma.genre.findUnique({ where: { id }, include: { books: true } });
    if (!row) throw new NotFoundException(`Genre with ID ${id} was not found`);
    return row;
  }

  create(data: CreateGenreDto) {
    return this.prisma.genre.create({ data });
  }

  async update(id: number, data: UpdateGenreDto) {
    try {
      return await this.prisma.genre.update({ where: { id }, data });
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  async remove(id: number) {
    try {
      const deleted = await this.prisma.genre.delete({ where: { id } });
      return { message: 'Genre deleted successfully', deleted };
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  private mapError(e: unknown, id: number) {
    if (typeof e === 'object' && e !== null && (e as { code?: string }).code === 'P2025') {
      return new NotFoundException(`Genre with ID ${id} was not found`);
    }
    return e;
  }
}
