import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { BorrowRequestsService } from './borrow-requests.service';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() data: CreateBorrowRequestDto,
  ) {
    return this.service.create(req.user.id, data);
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  @Roles('LIBRARIAN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateBorrowRequestDto,
  ) {
    return this.service.update(id, data);
  }
}
