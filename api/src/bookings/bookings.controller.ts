import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingsService } from './bookings.service';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() data: CreateBookingDto,
  ) {
    return this.service.create(req.user.id, data);
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }
}
