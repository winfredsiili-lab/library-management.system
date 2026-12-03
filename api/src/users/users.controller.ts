import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

// Every route needs a valid JWT; admin routes also need the LIBRARIAN role.
// Users are created through POST /auth/register, so there is no POST /users.
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly service: UsersService) {}

  // Stretch: must be declared before ':id' so "profile" isn't parsed as an id.
  @Get('profile')
  profile(@Req() req: AuthenticatedRequest) {
    return this.service.findOne(req.user.id);
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @Roles('LIBRARIAN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles('LIBRARIAN')
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateUserDto) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  @Roles('LIBRARIAN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
