import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, data: CreateBookingDto) {
    const startTime = new Date(data.startTime);
    const endTime = new Date(data.endTime);
    const date = new Date(`${data.date.slice(0, 10)}T00:00:00.000Z`);

    if (
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime()) ||
      Number.isNaN(date.getTime()) ||
      startTime >= endTime
    ) {
      throw new BadRequestException('Invalid booking date or time range');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: data.spaceId },
    });

    if (!space) {
      throw new NotFoundException('Space not found');
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: data.spaceId,
        date,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked during the selected time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: data.spaceId,
        date,
        startTime,
        endTime,
      },
      include: { space: true },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: { space: true, user: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }
}
