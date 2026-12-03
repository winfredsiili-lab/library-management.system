import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 50;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, data: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: data.bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.borrowRequest.create({
      data: {
        bookId: data.bookId,
        userId,
      },
      include: { book: true },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { book: true, user: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, data: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    const now = new Date();
    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
    } = { status: data.status };

    if (
      data.status === BorrowStatus.APPROVED ||
      data.status === BorrowStatus.BORROWED
    ) {
      if (
        request.status === BorrowStatus.RETURNED ||
        request.status === BorrowStatus.REJECTED
      ) {
        throw new BadRequestException('This request cannot be reopened');
      }

      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);
      updateData.dueDate = dueDate;
    }

    if (data.status === BorrowStatus.RETURNED) {
      if (!request.dueDate) {
        throw new BadRequestException(
          'The request must be approved or borrowed before it can be returned',
        );
      }

      if (request.status === BorrowStatus.RETURNED) {
        throw new BadRequestException('This book has already been returned');
      }

      updateData.returnedAt = now;
      updateData.fineAmount = calculateFine(
        request.dueDate,
        now,
        FINE_RATE_PER_DAY,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: { book: true, user: true },
    });
  }
}
