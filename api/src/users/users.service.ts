import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({ orderBy: { id: 'asc' }, include: { reviews: true } });
  }

  async findOne(id: number) {
    const row = await this.prisma.user.findUnique({ where: { id }, include: { reviews: true } });
    if (!row) throw new NotFoundException(`User with ID ${id} was not found`);
    return row;
  }

  create(data: CreateUserDto) {
    return this.prisma.user.create({ data });
  }

  async update(id: number, data: UpdateUserDto) {
    try {
      return await this.prisma.user.update({ where: { id }, data });
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  async remove(id: number) {
    try {
      const deleted = await this.prisma.user.delete({ where: { id } });
      return { message: 'User deleted successfully', deleted };
    } catch (e) {
      throw this.mapError(e, id);
    }
  }

  private mapError(e: unknown, id: number) {
    if (typeof e === 'object' && e !== null && (e as { code?: string }).code === 'P2025') {
      return new NotFoundException(`User with ID ${id} was not found`);
    }
    return e;
  }
}
