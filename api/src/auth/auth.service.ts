import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { JwtPayload } from './jwt.strategy';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('A user with this email already exists');

    const password = await bcrypt.hash(dto.password, SALT_ROUNDS);
    // Self-registration always creates a PATRON; librarians are seeded or promoted by a librarian.
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, password },
    });
    return { user, access_token: await this.sign(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      omit: { password: false },
    });
    // Same message for "no such user" and "wrong password" so emails can't be enumerated.
    const valid = user ? await bcrypt.compare(dto.password, user.password) : false;
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password');

    const { password: _password, ...safeUser } = user;
    return { user: safeUser, access_token: await this.sign(user) };
  }

  private sign(user: { id: number; email: string; role: JwtPayload['role'] }) {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return this.jwt.signAsync(payload);
  }
}
