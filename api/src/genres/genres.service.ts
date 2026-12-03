import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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

  async create(data: CreateGenreDto) {
    try {
      return await this.prisma.genre.create({ data });
    } catch (e) {
      throw this.mapError(e);
    }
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

  private mapError(e: unknown, id?: number) {
    const code = typeof e === 'object' && e !== null ? (e as { code?: string }).code : undefined;
    if (code === 'P2025') return new NotFoundException(`Genre with ID ${id} was not found`);
    if (code === 'P2002') return new ConflictException('A genre with this name already exists');
    if (code === 'P2003') {
      return new ConflictException('This genre still has books; move or delete them first');
    }
    return e;
  }
}
